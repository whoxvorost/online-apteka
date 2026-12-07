from abc import ABC, abstractmethod
from decimal import Decimal

from apps.accounts.models import User

from .models import LoyaltySettings

CENT = Decimal('0.01')


def percent_of(amount, percent):
    return (amount * percent / 100).quantize(CENT)


class DiscountStrategy(ABC):
    def __init__(self, settings):
        self.settings = settings

    @abstractmethod
    def discount_for(self, lines):
        pass

    @abstractmethod
    def bonus_percent(self):
        pass

    def has_free_delivery(self):
        return False

    def description(self):
        return 'без знижки'

    def bonus_for(self, amount):
        return percent_of(amount, self.bonus_percent())


class RegularDiscount(DiscountStrategy):
    def discount_for(self, lines):
        return Decimal('0.00')

    def bonus_percent(self):
        return self.settings.regular_bonus_percent


class SocialDiscount(DiscountStrategy):
    def discount_for(self, lines):
        eligible = sum((line.total for line in lines if line.product.social_eligible), Decimal('0'))
        return percent_of(eligible, self.settings.social_discount_percent)

    def bonus_percent(self):
        return self.settings.social_bonus_percent

    def description(self):
        return f'{self.settings.social_discount_percent}% на препарати із соціальною знижкою'


class PremiumDiscount(DiscountStrategy):
    def discount_for(self, lines):
        return percent_of(sum((line.total for line in lines), Decimal('0')), self.settings.premium_discount_percent)

    def bonus_percent(self):
        return self.settings.premium_bonus_percent

    def has_free_delivery(self):
        return True

    def description(self):
        return f'{self.settings.premium_discount_percent}% на всі товари та безкоштовна доставка'


class DiscountStrategyFactory:
    strategies = {
        User.CustomerCategory.REGULAR: RegularDiscount,
        User.CustomerCategory.SOCIAL: SocialDiscount,
        User.CustomerCategory.PREMIUM: PremiumDiscount,
    }

    @classmethod
    def for_user(cls, user, settings=None):
        strategy_class = cls.strategies[user.customer_category]
        return strategy_class(settings or LoyaltySettings.load())
