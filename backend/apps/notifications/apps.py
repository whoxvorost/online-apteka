from django.apps import AppConfig


class NotificationsConfig(AppConfig):
    name = 'apps.notifications'
    verbose_name = 'Сповіщення'

    def ready(self):
        from apps.core.events import ALL_EVENTS, event_bus

        from . import signals  # noqa: F401
        from .senders import EmailNotifier, InAppNotifier

        senders = [InAppNotifier(), EmailNotifier()]
        for event in ALL_EVENTS:
            for sender in senders:
                event_bus.subscribe(event, sender)
