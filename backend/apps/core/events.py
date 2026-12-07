from collections import defaultdict

ORDER_CREATED = 'order_created'
ORDER_STATUS_CHANGED = 'order_status_changed'
BONUS_ACCRUED = 'bonus_accrued'
STOCK_AVAILABLE = 'stock_available'
PROMOTION_CREATED = 'promotion_created'
REORDER_REMINDER = 'reorder_reminder'
PRESCRIPTION_REVIEWED = 'prescription_reviewed'

ALL_EVENTS = (
    ORDER_CREATED,
    ORDER_STATUS_CHANGED,
    BONUS_ACCRUED,
    STOCK_AVAILABLE,
    PROMOTION_CREATED,
    REORDER_REMINDER,
    PRESCRIPTION_REVIEWED,
)


class EventBus:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._handlers = defaultdict(list)
        return cls._instance

    def subscribe(self, event, handler):
        if handler not in self._handlers[event]:
            self._handlers[event].append(handler)

    def publish(self, event, **payload):
        for handler in self._handlers[event]:
            handler(event, **payload)


event_bus = EventBus()
