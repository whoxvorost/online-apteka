from django.db.models import Q
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver

from apps.catalog.models import Stock
from apps.core.events import STOCK_AVAILABLE, event_bus

from .models import StockSubscription


@receiver(pre_save, sender=Stock)
def remember_old_quantity(sender, instance, **kwargs):
    old = Stock.objects.filter(pk=instance.pk).values_list('quantity', flat=True).first() if instance.pk else 0
    instance._old_quantity = old or 0


@receiver(post_save, sender=Stock)
def notify_back_in_stock(sender, instance, **kwargs):
    if instance._old_quantity > 0 or instance.quantity == 0:
        return
    subscriptions = StockSubscription.objects.filter(
        Q(pharmacy=instance.pharmacy) | Q(pharmacy__isnull=True), product=instance.product, is_active=True
    ).select_related('user')
    for subscription in subscriptions:
        event_bus.publish(STOCK_AVAILABLE, user=subscription.user, product=instance.product, pharmacy=instance.pharmacy)
    subscriptions.update(is_active=False)
