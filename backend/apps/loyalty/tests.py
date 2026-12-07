from decimal import Decimal

from django.test import TestCase

from apps.accounts.models import User
from apps.core.testing import create_catalog, create_client
from apps.orders.builder import Line
from apps.orders.delivery import DeliveryStrategyFactory

from .models import LoyaltySettings
from .strategies import DiscountStrategyFactory, PremiumDiscount, RegularDiscount, SocialDiscount


class LoyaltySettingsTests(TestCase):
    def test_only_one_settings_row(self):
        LoyaltySettings.load()
        LoyaltySettings(delivery_price=99).save()
        self.assertEqual(LoyaltySettings.objects.count(), 1)
        self.assertEqual(LoyaltySettings.load().delivery_price, 99)


class DiscountStrategyTests(TestCase):
    def setUp(self):
        _, products = create_catalog()
        self.lines = [
            Line(products['plain'], 2, Decimal('100.00')),
            Line(products['social'], 2, Decimal('50.00')),
        ]

    def strategy(self, category):
        return DiscountStrategyFactory.for_user(create_client(category, category))

    def test_factory_picks_strategy_by_category(self):
        self.assertIsInstance(self.strategy(User.CustomerCategory.REGULAR), RegularDiscount)
        self.assertIsInstance(self.strategy(User.CustomerCategory.SOCIAL), SocialDiscount)
        self.assertIsInstance(self.strategy(User.CustomerCategory.PREMIUM), PremiumDiscount)

    def test_regular_has_no_discount(self):
        strategy = self.strategy(User.CustomerCategory.REGULAR)
        self.assertEqual(strategy.discount_for(self.lines), Decimal('0'))
        self.assertEqual(strategy.bonus_for(Decimal('300')), Decimal('9.00'))

    def test_social_discount_only_for_eligible_products(self):
        strategy = self.strategy(User.CustomerCategory.SOCIAL)
        self.assertEqual(strategy.discount_for(self.lines), Decimal('10.00'))

    def test_premium_discount_and_free_delivery(self):
        strategy = self.strategy(User.CustomerCategory.PREMIUM)
        self.assertEqual(strategy.discount_for(self.lines), Decimal('15.00'))
        self.assertEqual(strategy.bonus_for(Decimal('100')), Decimal('5.00'))
        courier = DeliveryStrategyFactory.create('courier')
        self.assertEqual(courier.cost(Decimal('100'), strategy), 0)


class DeliveryStrategyTests(TestCase):
    def test_courier_cost_and_free_threshold(self):
        strategy = DiscountStrategyFactory.for_user(create_client())
        courier = DeliveryStrategyFactory.create('courier')
        self.assertEqual(courier.cost(Decimal('500'), strategy), Decimal('80'))
        self.assertEqual(courier.cost(Decimal('1000'), strategy), 0)
        self.assertTrue(courier.requires_address)

    def test_pickup_is_free(self):
        strategy = DiscountStrategyFactory.for_user(create_client())
        self.assertEqual(DeliveryStrategyFactory.create('pickup').cost(Decimal('10'), strategy), 0)

    def test_unknown_delivery_type(self):
        with self.assertRaises(ValueError):
            DeliveryStrategyFactory.create('drone')
