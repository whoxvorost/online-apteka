from django.db.models import F

from apps.core.events import BONUS_ACCRUED, event_bus

from .models import BonusTransaction
from .strategies import DiscountStrategyFactory


def accrue_bonuses(event, user, order, **payload):
    if order.status != order.Status.COMPLETED:
        return
    if BonusTransaction.objects.filter(order=order, kind=BonusTransaction.Kind.EARN).exists():
        return
    amount = DiscountStrategyFactory.for_user(user).bonus_for(order.subtotal - order.discount - order.bonus_used)
    if amount <= 0:
        return
    type(user).objects.filter(pk=user.pk).update(bonus_balance=F('bonus_balance') + amount)
    BonusTransaction.objects.create(user=user, order=order, amount=amount, kind=BonusTransaction.Kind.EARN)
    event_bus.publish(BONUS_ACCRUED, user=user, order=order, amount=amount)
