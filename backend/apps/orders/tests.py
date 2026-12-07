from datetime import timedelta
from decimal import Decimal

from django.test import TestCase
from django.utils import timezone

from apps.accounts.models import User
from apps.catalog.models import Stock
from apps.core.testing import create_catalog, create_client
from apps.loyalty.models import BonusTransaction
from apps.notifications.models import Notification
from apps.payments.gateway import PaymentResult
from apps.prescriptions.models import Prescription

from .models import Cart, Order
from .services import CheckoutFacade
from .states import InvalidTransition
from .validation import CheckoutError


class DeclinedGateway:
    def pay(self, order):
        return PaymentResult(success=False, message='Відмова')


class CheckoutTests(TestCase):
    def setUp(self):
        self.pharmacy, self.products = create_catalog()
        self.user = create_client(bonus=100)
        self.cart = Cart.objects.create(user=self.user)

    def add(self, key, quantity=1):
        self.cart.items.create(product=self.products[key], quantity=quantity)

    def data(self, **extra):
        return {
            'pharmacy': self.pharmacy,
            'delivery_type': Order.DeliveryType.PICKUP,
            'payment_method': Order.PaymentMethod.ONLINE,
            **extra,
        }

    def place(self, facade=None, **extra):
        with self.captureOnCommitCallbacks(execute=True):
            return (facade or CheckoutFacade()).place_order(self.user, self.data(**extra))

    def assert_error(self, text, **extra):
        with self.assertRaisesMessage(CheckoutError, text):
            self.place(**extra)

    def test_empty_cart(self):
        self.assert_error('Кошик порожній')

    def test_not_enough_stock(self):
        self.add('plain', 11)
        self.assert_error('Недостатньо товару')

    def test_prescription_required(self):
        self.add('rx')
        self.assert_error('потрібен підтверджений рецепт')

    def test_prescription_must_be_approved(self):
        self.add('rx')
        prescription = self.make_prescription(status=Prescription.Status.PENDING)
        self.assert_error('не підтверджений', prescription=prescription)

    def test_address_required_for_courier(self):
        self.add('plain')
        self.assert_error('адресу доставки', delivery_type=Order.DeliveryType.COURIER)

    def test_bonus_limit(self):
        self.add('plain')
        self.assert_error('не більше 50.00', bonus_to_use=Decimal('60'))

    def test_declined_payment_rolls_back(self):
        self.add('plain', 2)
        with self.assertRaisesMessage(CheckoutError, 'Відмова'):
            self.place(facade=CheckoutFacade(payment_gateway=DeclinedGateway()))
        self.assertFalse(Order.objects.exists())
        self.assertEqual(Stock.objects.get(product=self.products['plain']).quantity, 10)

    def test_successful_order(self):
        self.add('plain', 2)
        self.add('rx')
        prescription = self.make_prescription()
        order = self.place(prescription=prescription, bonus_to_use=Decimal('30'))

        self.assertEqual(order.subtotal, Decimal('400.00'))
        self.assertEqual(order.total, Decimal('370.00'))
        self.assertTrue(order.is_paid)
        self.assertEqual(Stock.objects.get(product=self.products['plain']).quantity, 8)
        self.user.refresh_from_db()
        self.assertEqual(self.user.bonus_balance, Decimal('70.00'))
        self.assertFalse(self.cart.items.exists())
        self.assertTrue(Notification.objects.filter(user=self.user, title__contains='прийняте').exists())

    def make_prescription(self, status=Prescription.Status.APPROVED):
        today = timezone.localdate()
        prescription = Prescription.objects.create(
            user=self.user,
            number='1',
            doctor_name='Лікар',
            issued_at=today,
            expires_at=today + timedelta(days=30),
            status=status,
        )
        prescription.products.add(self.products['rx'])
        return prescription


class OrderStateTests(TestCase):
    def setUp(self):
        pharmacy, products = create_catalog()
        self.user = create_client(category=User.CustomerCategory.PREMIUM, bonus=50)
        Cart.objects.create(user=self.user).items.create(product=products['plain'], quantity=2)
        with self.captureOnCommitCallbacks(execute=True):
            self.order = CheckoutFacade().place_order(
                self.user,
                {
                    'pharmacy': pharmacy,
                    'delivery_type': Order.DeliveryType.COURIER,
                    'address': 'вул. Тестова, 2',
                    'payment_method': Order.PaymentMethod.CASH,
                    'bonus_to_use': Decimal('20'),
                },
            )
        self.stock = Stock.objects.get(pharmacy=pharmacy, product=products['plain'])

    def run_actions(self, *actions):
        for action in actions:
            with self.captureOnCommitCallbacks(execute=True):
                getattr(self.order.state, action)()
            self.order.refresh_from_db()

    def test_courier_flow_and_bonus_accrual(self):
        self.assertEqual(self.order.state.available_actions(), ['confirm', 'cancel'])
        self.run_actions('confirm')
        self.assertEqual(self.order.state.available_actions(), ['ship', 'cancel'])
        self.run_actions('ship', 'complete')

        self.assertEqual(self.order.status, Order.Status.COMPLETED)
        self.assertTrue(self.order.is_paid)
        earned = BonusTransaction.objects.get(order=self.order, kind=BonusTransaction.Kind.EARN)
        self.assertEqual(earned.amount, Decimal('8.50'))
        self.user.refresh_from_db()
        self.assertEqual(self.user.bonus_balance, Decimal('38.50'))

    def test_wrong_transitions_are_denied(self):
        with self.assertRaises(InvalidTransition):
            self.order.state.complete()
        self.run_actions('confirm')
        with self.assertRaises(InvalidTransition):
            self.order.state.mark_ready()

    def test_cancel_returns_stock_and_bonuses(self):
        self.assertEqual(self.stock.quantity, 8)
        self.run_actions('cancel')
        self.stock.refresh_from_db()
        self.user.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.CANCELLED)
        self.assertEqual(self.stock.quantity, 10)
        self.assertEqual(self.user.bonus_balance, Decimal('50.00'))
        with self.assertRaises(InvalidTransition):
            self.order.state.confirm()
