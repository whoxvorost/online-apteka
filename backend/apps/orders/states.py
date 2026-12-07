from django.db import transaction
from django.db.models import F

from apps.catalog.models import Stock
from apps.core.events import ORDER_STATUS_CHANGED, event_bus
from apps.loyalty.models import BonusTransaction

from .models import Order


class InvalidTransition(Exception):
    pass


class OrderState:
    status = None
    actions = ()

    def __init__(self, order):
        self.order = order

    def available_actions(self):
        return list(self.actions)

    def confirm(self):
        self._deny()

    def mark_ready(self):
        self._deny()

    def ship(self):
        self._deny()

    def complete(self):
        self._deny()

    def cancel(self):
        self._deny()

    def _deny(self):
        raise InvalidTransition(f'Дія недоступна для замовлення зі статусом «{self.order.get_status_display()}».')

    def _move_to(self, status, **changes):
        self.order.status = status
        for name, value in changes.items():
            setattr(self.order, name, value)
        self.order.save()
        transaction.on_commit(
            lambda: event_bus.publish(ORDER_STATUS_CHANGED, user=self.order.user, order=self.order)
        )

    @transaction.atomic
    def _cancel(self):
        for item in self.order.items.all():
            stock, _ = Stock.objects.get_or_create(pharmacy=self.order.pharmacy, product=item.product)
            stock.quantity += item.quantity
            stock.save()
        if self.order.bonus_used:
            user = self.order.user
            type(user).objects.filter(pk=user.pk).update(bonus_balance=F('bonus_balance') + self.order.bonus_used)
            BonusTransaction.objects.create(
                user=user, order=self.order, amount=self.order.bonus_used, kind=BonusTransaction.Kind.REFUND
            )
        self._move_to(Order.Status.CANCELLED)


class NewState(OrderState):
    status = Order.Status.NEW
    actions = ('confirm', 'cancel')

    def confirm(self):
        self._move_to(Order.Status.CONFIRMED)

    def cancel(self):
        self._cancel()


class ConfirmedState(OrderState):
    status = Order.Status.CONFIRMED

    def available_actions(self):
        next_step = 'mark_ready' if self.order.delivery_type == Order.DeliveryType.PICKUP else 'ship'
        return [next_step, 'cancel']

    def mark_ready(self):
        if self.order.delivery_type != Order.DeliveryType.PICKUP:
            self._deny()
        self._move_to(Order.Status.READY_FOR_PICKUP)

    def ship(self):
        if self.order.delivery_type != Order.DeliveryType.COURIER:
            self._deny()
        self._move_to(Order.Status.SHIPPED)

    def cancel(self):
        self._cancel()


class ReadyForPickupState(OrderState):
    status = Order.Status.READY_FOR_PICKUP
    actions = ('complete', 'cancel')

    def complete(self):
        self._move_to(Order.Status.COMPLETED, is_paid=True)

    def cancel(self):
        self._cancel()


class ShippedState(OrderState):
    status = Order.Status.SHIPPED
    actions = ('complete',)

    def complete(self):
        self._move_to(Order.Status.COMPLETED, is_paid=True)


class CompletedState(OrderState):
    status = Order.Status.COMPLETED


class CancelledState(OrderState):
    status = Order.Status.CANCELLED


STATES = {
    state.status: state
    for state in (NewState, ConfirmedState, ReadyForPickupState, ShippedState, CompletedState, CancelledState)
}


def state_for(order):
    return STATES[order.status](order)
