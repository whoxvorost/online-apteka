from django.apps import AppConfig


class LoyaltyConfig(AppConfig):
    name = 'apps.loyalty'
    verbose_name = 'Лояльність'

    def ready(self):
        from apps.core.events import ORDER_STATUS_CHANGED, event_bus

        from .listeners import accrue_bonuses

        event_bus.subscribe(ORDER_STATUS_CHANGED, accrue_bonuses)
