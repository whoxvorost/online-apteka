from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        CLIENT = 'client', 'Клієнт'
        PHARMACIST = 'pharmacist', 'Фармацевт'
        ADMIN = 'admin', 'Адміністратор'

    class CustomerCategory(models.TextChoices):
        REGULAR = 'regular', 'Звичайний'
        SOCIAL = 'social', 'Соціальний'
        PREMIUM = 'premium', 'Преміум'

    role = models.CharField('Роль', max_length=20, choices=Role.choices, default=Role.CLIENT)
    customer_category = models.CharField(
        'Категорія клієнта', max_length=20, choices=CustomerCategory.choices, default=CustomerCategory.REGULAR
    )
    phone = models.CharField('Телефон', max_length=20, blank=True)
    city = models.CharField('Місто', max_length=100, blank=True)
    address = models.CharField('Адреса', max_length=255, blank=True)
    bonus_balance = models.DecimalField('Бонусний баланс', max_digits=10, decimal_places=2, default=0)

    @property
    def is_client(self):
        return self.role == self.Role.CLIENT

    @property
    def is_staff_role(self):
        return self.role in (self.Role.PHARMACIST, self.Role.ADMIN)

    def __str__(self):
        return self.get_full_name() or self.username
