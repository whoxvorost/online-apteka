from abc import ABC, abstractmethod
from decimal import Decimal

from apps.loyalty.models import LoyaltySettings

from .models import Order


class DeliveryStrategy(ABC):
    requires_address = False

    def __init__(self, settings):
        self.settings = settings

    @abstractmethod
    def cost(self, amount, discount_strategy):
        pass


class CourierDelivery(DeliveryStrategy):
    requires_address = True

    def cost(self, amount, discount_strategy):
        if discount_strategy.has_free_delivery() or amount >= self.settings.free_delivery_threshold:
            return Decimal('0.00')
        return self.settings.delivery_price


class PickupDelivery(DeliveryStrategy):
    def cost(self, amount, discount_strategy):
        return Decimal('0.00')


class DeliveryStrategyFactory:
    strategies = {
        Order.DeliveryType.COURIER: CourierDelivery,
        Order.DeliveryType.PICKUP: PickupDelivery,
    }

    @classmethod
    def create(cls, delivery_type, settings=None):
        if delivery_type not in cls.strategies:
            raise ValueError(f'Unknown delivery type: {delivery_type}')
        return cls.strategies[delivery_type](settings or LoyaltySettings.load())
