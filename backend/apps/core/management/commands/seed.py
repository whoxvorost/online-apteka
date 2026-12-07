import random
from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import User
from apps.catalog.models import Category, Manufacturer, Pharmacy, Product, Promotion, Stock
from apps.loyalty.models import LoyaltySettings

USERS = [
    ('admin', 'admin12345', User.Role.ADMIN, User.CustomerCategory.REGULAR, 'Олена', 'Коваль'),
    ('pharmacist', 'pharm12345', User.Role.PHARMACIST, User.CustomerCategory.REGULAR, 'Ігор', 'Мельник'),
    ('client', 'client12345', User.Role.CLIENT, User.CustomerCategory.REGULAR, 'Андрій', 'Шевченко'),
    ('social', 'client12345', User.Role.CLIENT, User.CustomerCategory.SOCIAL, 'Марія', 'Бондаренко'),
    ('premium', 'client12345', User.Role.CLIENT, User.CustomerCategory.PREMIUM, 'Тарас', 'Ткаченко'),
]

CATEGORIES = {
    'pain': 'Знеболювальні та жарознижувальні',
    'cold': 'Застуда та грип',
    'antibiotic': 'Антибіотики',
    'heart': 'Серцево-судинні',
    'stomach': 'Шлунково-кишкові',
    'allergy': 'Протиалергічні',
    'vitamins': 'Вітаміни та добавки',
    'devices': 'Медичні вироби',
}

MANUFACTURERS = [
    ('Дарниця', 'Україна'),
    ('Фармак', 'Україна'),
    ('Артеріум', 'Україна'),
    ('Здоров\'я', 'Україна'),
    ('Київський вітамінний завод', 'Україна'),
    ('Bayer', 'Німеччина'),
    ('Sanofi', 'Франція'),
    ('KRKA', 'Словенія'),
    ('Reckitt', 'Велика Британія'),
    ('Microlife', 'Швейцарія'),
]

# name, category, manufacturer, price, is_prescription, social_eligible, description
PRODUCTS = [
    ('Парацетамол 500 мг №10', 'pain', 'Дарниця', '18.50', False, True, 'Знеболювальний і жарознижувальний засіб.'),
    ('Ібупрофен 200 мг №50', 'pain', 'Дарниця', '64.00', False, True, 'Нестероїдний протизапальний засіб.'),
    ('Нурофен Форте 400 мг №12', 'pain', 'Reckitt', '142.00', False, False, 'Ібупрофен для швидкого зняття болю.'),
    ('Цитрамон-Дарниця №10', 'pain', 'Дарниця', '22.30', False, False, 'Комбінований засіб від головного болю.'),
    ('Аспірин Кардіо 100 мг №28', 'heart', 'Bayer', '118.00', False, True, 'Ацетилсаліцилова кислота для профілактики тромбозів.'),
    ('Но-шпа 40 мг №24', 'stomach', 'Sanofi', '135.00', False, False, 'Спазмолітичний засіб.'),
    ('Колдрекс Хотрем лимон №10', 'cold', 'Reckitt', '196.00', False, False, 'Порошок для приготування гарячого напою при застуді.'),
    ('Стрепсілс з медом і лимоном №24', 'cold', 'Reckitt', '172.00', False, False, 'Льодяники від болю в горлі.'),
    ('Аквамарис спрей назальний 30 мл', 'cold', 'Фармак', '210.00', False, False, 'Сольовий розчин для промивання носа.'),
    ('Називін 0,05% спрей 10 мл', 'cold', 'Bayer', '158.00', False, False, 'Судинозвужувальний засіб.'),
    ('Амізон 0,25 г №20', 'cold', 'Фармак', '245.00', False, False, 'Противірусний засіб.'),
    ('Амоксицилін 500 мг №20', 'antibiotic', 'Артеріум', '98.00', True, False, 'Антибіотик пеніцилінового ряду.'),
    ('Азитроміцин 500 мг №3', 'antibiotic', 'KRKA', '187.00', True, False, 'Макролідний антибіотик.'),
    ('Цефтріаксон 1 г флакон', 'antibiotic', 'Дарниця', '42.00', True, False, 'Цефалоспориновий антибіотик для ін\'єкцій.'),
    ('Ципрофлоксацин 500 мг №10', 'antibiotic', 'Фармак', '76.00', True, False, 'Антибіотик групи фторхінолонів.'),
    ('Еналаприл 10 мг №20', 'heart', 'Здоров\'я', '35.00', True, True, 'Засіб для лікування гіпертензії.'),
    ('Бісопролол 5 мг №30', 'heart', 'KRKA', '89.00', True, True, 'Бета-блокатор.'),
    ('Аторвастатин 20 мг №30', 'heart', 'Артеріум', '154.00', True, True, 'Знижує рівень холестерину.'),
    ('Лізиноприл 10 мг №30', 'heart', 'Дарниця', '61.00', True, True, 'Інгібітор АПФ.'),
    ('Метформін 850 мг №60', 'heart', 'Фармак', '112.00', True, True, 'Засіб для лікування цукрового діабету 2 типу.'),
    ('Корвалол краплі 25 мл', 'heart', 'Фармак', '39.00', False, True, 'Заспокійливий і спазмолітичний засіб.'),
    ('Валідол 60 мг №10', 'heart', 'Здоров\'я', '17.00', False, True, 'Засіб при неприємних відчуттях у ділянці серця.'),
    ('Смекта порошок №10', 'stomach', 'Sanofi', '189.00', False, False, 'Засіб при діареї.'),
    ('Лінекс №16', 'stomach', 'Sanofi', '268.00', False, False, 'Пробіотик для відновлення мікрофлори.'),
    ('Мезим Форте №20', 'stomach', 'Bayer', '96.00', False, False, 'Ферментний засіб для травлення.'),
    ('Активоване вугілля 250 мг №10', 'stomach', 'Київський вітамінний завод', '9.80', False, True, 'Ентеросорбент.'),
    ('Омепразол 20 мг №30', 'stomach', 'Фармак', '58.00', False, True, 'Знижує кислотність шлунку.'),
    ('Лоратадин 10 мг №10', 'allergy', 'Фармак', '45.00', False, True, 'Антигістамінний засіб.'),
    ('Цетиризин 10 мг №10', 'allergy', 'KRKA', '67.00', False, False, 'Засіб від алергії.'),
    ('Еріус 5 мг №10', 'allergy', 'Bayer', '298.00', False, False, 'Дезлоратадин, засіб від алергії.'),
    ('Вітамін C 500 мг №30', 'vitamins', 'Київський вітамінний завод', '72.00', False, False, 'Аскорбінова кислота.'),
    ('Вітамін D3 2000 МО №60', 'vitamins', 'Фармак', '186.00', False, False, 'Холекальциферол.'),
    ('Аквадетрим краплі 10 мл', 'vitamins', 'Фармак', '164.00', False, False, 'Вітамін D3 у краплях.'),
    ('Магне B6 №50', 'vitamins', 'Sanofi', '312.00', False, False, 'Магній з вітаміном B6.'),
    ('Омега-3 1000 мг №30', 'vitamins', 'Київський вітамінний завод', '228.00', False, False, 'Риб\'ячий жир.'),
    ('Компливіт №60', 'vitamins', 'Київський вітамінний завод', '205.00', False, False, 'Вітамінно-мінеральний комплекс.'),
    ('Тонометр Microlife BP A2', 'devices', 'Microlife', '1650.00', False, False, 'Автоматичний тонометр на плече.'),
    ('Термометр електронний', 'devices', 'Microlife', '185.00', False, False, 'Цифровий термометр.'),
    ('Маска медична №50', 'devices', 'Дарниця', '95.00', False, False, 'Тришарові захисні маски.'),
    ('Бинт стерильний 7 м х 14 см', 'devices', 'Здоров\'я', '24.00', False, False, 'Марлевий стерильний бинт.'),
    ('Пластир бактерицидний №20', 'devices', 'Дарниця', '38.00', False, False, 'Набір пластирів.'),
    ('Шприц 5 мл №10', 'devices', 'Артеріум', '27.00', False, False, 'Одноразові шприци.'),
]

PHARMACIES = [
    ('Аптека №1', 'Львів', 'вул. Городоцька, 15', '+380322000001', '08:00–21:00'),
    ('Аптека №2', 'Львів', 'просп. Свободи, 40', '+380322000002', 'цілодобово'),
    ('Аптека №3', 'Київ', 'вул. Хрещатик, 22', '+380442000003', '08:00–22:00'),
    ('Аптека №4', 'Київ', 'просп. Перемоги, 67', '+380442000004', '09:00–21:00'),
    ('Аптека №5', 'Одеса', 'вул. Дерибасівська, 10', '+380482000005', '08:00–20:00'),
]


class Command(BaseCommand):
    help = 'Заповнює базу демонстраційними даними'

    @transaction.atomic
    def handle(self, *args, **options):
        rnd = random.Random(42)
        LoyaltySettings.load()

        for username, password, role, category, first_name, last_name in USERS:
            user, _ = User.objects.get_or_create(username=username)
            user.set_password(password)
            user.role = role
            user.customer_category = category
            user.first_name = first_name
            user.last_name = last_name
            user.email = f'{username}@apteka.local'
            user.city = 'Львів'
            user.is_staff = user.is_superuser = role == User.Role.ADMIN
            user.save()

        categories = {
            key: Category.objects.get_or_create(name=name)[0] for key, name in CATEGORIES.items()
        }
        manufacturers = {
            name: Manufacturer.objects.get_or_create(name=name, defaults={'country': country})[0]
            for name, country in MANUFACTURERS
        }
        products = []
        for name, cat, manufacturer, price, is_rx, social, description in PRODUCTS:
            product, _ = Product.objects.update_or_create(
                name=name,
                defaults={
                    'category': categories[cat],
                    'manufacturer': manufacturers[manufacturer],
                    'price': Decimal(price),
                    'is_prescription': is_rx,
                    'social_eligible': social,
                    'description': description,
                },
            )
            products.append(product)

        pharmacies = [
            Pharmacy.objects.update_or_create(
                name=name, defaults={'city': city, 'address': address, 'phone': phone, 'working_hours': hours}
            )[0]
            for name, city, address, phone, hours in PHARMACIES
        ]
        for pharmacy in pharmacies:
            for product in products:
                quantity = 0 if rnd.random() < 0.2 else rnd.randint(1, 40)
                Stock.objects.update_or_create(pharmacy=pharmacy, product=product, defaults={'quantity': quantity})

        today = timezone.localdate()
        Promotion.objects.update_or_create(
            title='Зимовий імунітет',
            defaults={
                'description': 'Знижка 15% на всі вітаміни та добавки.',
                'discount_percent': 15,
                'category': categories['vitamins'],
                'starts_at': today - timedelta(days=5),
                'ends_at': today + timedelta(days=60),
                'is_seasonal': True,
            },
        )
        Promotion.objects.update_or_create(
            title='Нурофен дешевше',
            defaults={
                'description': 'Мінус 10% на Нурофен Форте.',
                'discount_percent': 10,
                'product': Product.objects.get(name='Нурофен Форте 400 мг №12'),
                'starts_at': today,
                'ends_at': today + timedelta(days=30),
            },
        )

        self.stdout.write(self.style.SUCCESS(
            f'Користувачів: {len(USERS)}, товарів: {len(products)}, аптек: {len(pharmacies)}'
        ))
