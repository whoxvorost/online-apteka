from django.db import transaction

from apps.accounts.models import User
from apps.core.events import PROMOTION_CREATED, event_bus

from .models import Stock


def announce_promotion(promotion):
    def publish():
        for user in User.objects.filter(role=User.Role.CLIENT, is_active=True):
            event_bus.publish(PROMOTION_CREATED, user=user, promotion=promotion)

    transaction.on_commit(publish)


@transaction.atomic
def update_stock(product, rows):
    for row in rows:
        stock, _ = Stock.objects.get_or_create(product=product, pharmacy=row['pharmacy'])
        if stock.quantity != row['quantity']:
            stock.quantity = row['quantity']
            stock.save()
