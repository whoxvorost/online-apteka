from decimal import Decimal

from django.utils import timezone

from .models import Promotion


def active_promotions():
    today = timezone.localdate()
    return list(Promotion.objects.filter(starts_at__lte=today, ends_at__gte=today))


def promo_percent(product, promotions):
    return max(
        (p.discount_percent for p in promotions if p.product_id == product.id or p.category_id == product.category_id),
        default=0,
    )


def price_with_promo(product, promotions):
    percent = promo_percent(product, promotions)
    return (product.price * (100 - percent) / 100).quantize(Decimal('0.01'))
