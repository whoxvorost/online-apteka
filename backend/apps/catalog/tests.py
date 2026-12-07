from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.core.testing import create_catalog, create_client
from apps.loyalty.models import LoyaltySettings
from apps.notifications.models import Notification, StockSubscription

from .models import Product, Stock


class AdminCatalogTests(APITestCase):
    def setUp(self):
        self.pharmacy, self.products = create_catalog()
        self.admin = User.objects.create_user('admin', 'admin@test.ua', 'pass', role=User.Role.ADMIN)
        self.client.force_authenticate(self.admin)

    def test_client_has_no_access(self):
        self.client.force_authenticate(create_client())
        self.assertEqual(self.client.get('/api/admin/products/').status_code, 403)
        self.assertEqual(self.client.get('/api/admin/loyalty/').status_code, 403)

    def test_admin_creates_product(self):
        product = self.products['plain']
        response = self.client.post('/api/admin/products/', {
            'name': 'Новий', 'price': '30.00', 'category': product.category_id, 'manufacturer': product.manufacturer_id,
        })
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['stocks'], [{'pharmacy': self.pharmacy.id, 'pharmacy_name': 'Аптека, Львів', 'quantity': 0}])
        self.assertTrue(Product.objects.filter(name='Новий').exists())

    def test_stock_update_notifies_subscriber(self):
        product = self.products['plain']
        Stock.objects.filter(product=product).update(quantity=0)
        user = create_client()
        subscription = StockSubscription.objects.create(user=user, product=product, pharmacy=self.pharmacy)

        response = self.client.put(f'/api/admin/products/{product.id}/stock/', [{'pharmacy': self.pharmacy.id, 'quantity': 5}], format='json')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['total_stock'], 5)
        subscription.refresh_from_db()
        self.assertFalse(subscription.is_active)
        self.assertTrue(Notification.objects.filter(user=user, kind=Notification.Kind.STOCK).exists())

    def test_loyalty_settings_update(self):
        data = self.client.get('/api/admin/loyalty/').data
        data['delivery_price'] = '60.00'
        self.assertEqual(self.client.put('/api/admin/loyalty/', data).status_code, 200)
        self.assertEqual(str(LoyaltySettings.load().delivery_price), '60.00')

        data['regular_bonus_percent'] = 150
        self.assertEqual(self.client.put('/api/admin/loyalty/', data).status_code, 400)
