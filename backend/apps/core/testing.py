from decimal import Decimal

from apps.accounts.models import User
from apps.catalog.models import Category, Manufacturer, Pharmacy, Product, Stock


def create_catalog():
    category = Category.objects.create(name='Ліки')
    manufacturer = Manufacturer.objects.create(name='Фармак')
    pharmacy = Pharmacy.objects.create(name='Аптека', city='Львів', address='вул. Тестова, 1')

    def product(name, price, **extra):
        return Product.objects.create(
            name=name, price=Decimal(price), category=category, manufacturer=manufacturer, **extra
        )

    products = {
        'plain': product('Вітамін C', '100.00'),
        'social': product('Еналаприл', '50.00', social_eligible=True),
        'rx': product('Амоксицилін', '200.00', is_prescription=True),
    }
    for item in products.values():
        Stock.objects.create(pharmacy=pharmacy, product=item, quantity=10)
    return pharmacy, products


def create_client(username='client', category=User.CustomerCategory.REGULAR, bonus=0):
    return User.objects.create_user(
        username, f'{username}@test.ua', 'pass', customer_category=category, bonus_balance=Decimal(bonus)
    )
