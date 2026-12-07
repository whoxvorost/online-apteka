from django.db import transaction

from apps.accounts.models import User
from apps.catalog.models import Stock
from apps.core.events import ORDER_CREATED, event_bus
from apps.loyalty.models import BonusTransaction
from apps.payments.gateway import FakeBankAdapter

from .builder import OrderBuilder
from .models import Cart, Order, OrderItem
from .validation import CheckoutError, build_checkout_chain


class CheckoutFacade:
    def __init__(self, payment_gateway=None):
        self.payment_gateway = payment_gateway or FakeBankAdapter()

    def preview(self, user, data):
        draft = self._build_draft(user, data)
        try:
            build_checkout_chain().handle(draft)
            error = None
        except CheckoutError as exc:
            error = str(exc)
        return {**draft.summary(), 'error': error}

    @transaction.atomic
    def place_order(self, user, data):
        user = User.objects.select_for_update().get(pk=user.pk)
        draft = self._build_draft(user, data)
        build_checkout_chain().handle(draft)

        order = Order.objects.create(
            user=user,
            pharmacy=draft.pharmacy,
            delivery_type=draft.delivery_type,
            address=draft.address,
            payment_method=draft.payment_method,
            prescription=draft.prescription,
            subtotal=draft.subtotal,
            discount=draft.discount,
            delivery_cost=draft.delivery_cost,
            bonus_used=draft.bonus_used,
            total=draft.total,
        )
        OrderItem.objects.bulk_create(
            OrderItem(order=order, product=line.product, quantity=line.quantity, unit_price=line.unit_price)
            for line in draft.lines
        )
        self._take_from_stock(draft)
        self._spend_bonuses(user, order)

        if order.payment_method == Order.PaymentMethod.ONLINE:
            result = self.payment_gateway.pay(order)
            if not result.success:
                raise CheckoutError(result.message)
            order.is_paid = True
            order.payment_reference = result.reference
            order.save(update_fields=['is_paid', 'payment_reference'])

        Cart.objects.get(user=user).items.all().delete()
        transaction.on_commit(lambda: event_bus.publish(ORDER_CREATED, user=user, order=order))
        return order

    def _build_draft(self, user, data):
        cart, _ = Cart.objects.get_or_create(user=user)
        return (
            OrderBuilder(user)
            .from_cart(cart)
            .at_pharmacy(data.get('pharmacy'))
            .with_delivery(data['delivery_type'], data.get('address', ''))
            .with_payment(data['payment_method'])
            .with_prescription(data.get('prescription'))
            .use_bonuses(data.get('bonus_to_use', 0))
            .build()
        )

    def _take_from_stock(self, draft):
        stocks = {
            stock.product_id: stock
            for stock in Stock.objects.select_for_update().filter(
                pharmacy=draft.pharmacy, product__in=[line.product for line in draft.lines]
            )
        }
        for line in draft.lines:
            stock = stocks.get(line.product.id)
            if stock is None or stock.quantity < line.quantity:
                raise CheckoutError(f'{line.product.name} щойно закінчився в цій аптеці.')
            stock.quantity -= line.quantity
        Stock.objects.bulk_update(stocks.values(), ['quantity'])

    def _spend_bonuses(self, user, order):
        if not order.bonus_used:
            return
        user.bonus_balance -= order.bonus_used
        user.save(update_fields=['bonus_balance'])
        BonusTransaction.objects.create(user=user, order=order, amount=order.bonus_used, kind=BonusTransaction.Kind.SPEND)


def repeat_order(order):
    cart, _ = Cart.objects.get_or_create(user=order.user)
    for item in order.items.select_related('product'):
        if not item.product.is_active:
            continue
        cart_item, created = cart.items.get_or_create(product=item.product, defaults={'quantity': item.quantity})
        if not created:
            cart_item.quantity += item.quantity
            cart_item.save()
    return cart
