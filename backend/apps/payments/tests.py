from decimal import Decimal
from types import SimpleNamespace

from django.test import SimpleTestCase

from .gateway import FakeBankAdapter


class FakeBankAdapterTests(SimpleTestCase):
    def test_successful_payment(self):
        result = FakeBankAdapter().pay(SimpleNamespace(pk=1, total=Decimal('250.50')))
        self.assertTrue(result.success)
        self.assertTrue(result.reference)

    def test_declined_over_limit(self):
        result = FakeBankAdapter().pay(SimpleNamespace(pk=2, total=Decimal('60000')))
        self.assertFalse(result.success)
        self.assertIn('відхилив', result.message)
