from dataclasses import dataclass, field
from decimal import Decimal

from apps.catalog.pricing import active_promotions, price_with_promo
from apps.loyalty.models import LoyaltySettings
from apps.loyalty.strategies import DiscountStrategyFactory, percent_of

from .delivery import DeliveryStrategyFactory


@dataclass
class Line:
    product: object
    quantity: int
    unit_price: Decimal

    @property
    def total(self):
        return self.unit_price * self.quantity


@dataclass
class OrderDraft:
    user: object
    lines: list
    pharmacy: object
    delivery_type: str
    delivery: object
    address: str
    payment_method: str
    prescription: object
    subtotal: Decimal
    discount: Decimal
    delivery_cost: Decimal
    bonus_used: Decimal
    max_bonus: Decimal
    total: Decimal = field(init=False)

    def __post_init__(self):
        self.total = self.subtotal - self.discount + self.delivery_cost - self.bonus_used

    def summary(self):
        return {
            'subtotal': str(self.subtotal),
            'discount': str(self.discount),
            'delivery_cost': str(self.delivery_cost),
            'bonus_used': str(self.bonus_used),
            'max_bonus': str(self.max_bonus),
            'total': str(self.total),
            'requires_prescription': any(line.product.is_prescription for line in self.lines),
        }


class OrderBuilder:
    def __init__(self, user):
        self.user = user
        self.settings = LoyaltySettings.load()
        self.discount_strategy = DiscountStrategyFactory.for_user(user, self.settings)
        self.lines = []
        self.pharmacy = None
        self.delivery_type = None
        self.address = ''
        self.payment_method = None
        self.prescription = None
        self.bonus_requested = Decimal('0')

    def from_cart(self, cart):
        promotions = active_promotions()
        for item in cart.items.select_related('product'):
            self.lines.append(Line(item.product, item.quantity, price_with_promo(item.product, promotions)))
        return self

    def from_lines(self, lines):
        self.lines = list(lines)
        return self

    def at_pharmacy(self, pharmacy):
        self.pharmacy = pharmacy
        return self

    def with_delivery(self, delivery_type, address=''):
        self.delivery_type = delivery_type
        self.address = address
        return self

    def with_payment(self, payment_method):
        self.payment_method = payment_method
        return self

    def with_prescription(self, prescription):
        self.prescription = prescription
        return self

    def use_bonuses(self, amount):
        self.bonus_requested = Decimal(amount or 0)
        return self

    def build(self):
        subtotal = sum((line.total for line in self.lines), Decimal('0.00'))
        discount = self.discount_strategy.discount_for(self.lines)
        goods_amount = subtotal - discount
        delivery = DeliveryStrategyFactory.create(self.delivery_type, self.settings)
        max_bonus = min(percent_of(goods_amount, self.settings.max_bonus_payment_percent), self.user.bonus_balance)
        max_bonus = max_bonus.quantize(Decimal('0.01'))
        return OrderDraft(
            user=self.user,
            lines=self.lines,
            pharmacy=self.pharmacy,
            delivery_type=self.delivery_type,
            delivery=delivery,
            address=self.address,
            payment_method=self.payment_method,
            prescription=self.prescription,
            subtotal=subtotal,
            discount=discount,
            delivery_cost=delivery.cost(goods_amount, self.discount_strategy),
            bonus_used=self.bonus_requested.quantize(Decimal('0.01')),
            max_bonus=max_bonus,
        )
