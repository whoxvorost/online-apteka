from django.conf import settings
from django.db import models

from apps.catalog.models import Pharmacy, Product


class Notification(models.Model):
    class Kind(models.TextChoices):
        ORDER = 'order', 'Замовлення'
        BONUS = 'bonus', 'Бонуси'
        STOCK = 'stock', 'Наявність'
        PROMOTION = 'promotion', 'Акція'
        REMINDER = 'reminder', 'Нагадування'
        PRESCRIPTION = 'prescription', 'Рецепт'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications', verbose_name='Клієнт'
    )
    kind = models.CharField('Тип', max_length=20, choices=Kind.choices)
    title = models.CharField('Заголовок', max_length=200)
    message = models.TextField('Текст')
    is_read = models.BooleanField('Прочитано', default=False)
    created_at = models.DateTimeField('Дата', auto_now_add=True)

    class Meta:
        verbose_name = 'Сповіщення'
        verbose_name_plural = 'Сповіщення'
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class StockSubscription(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='stock_subscriptions', verbose_name='Клієнт'
    )
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name='Товар')
    pharmacy = models.ForeignKey(Pharmacy, on_delete=models.CASCADE, null=True, blank=True, verbose_name='Аптека')
    is_active = models.BooleanField('Активна', default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Підписка на наявність'
        verbose_name_plural = 'Підписки на наявність'


class RegularMedication(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='regular_medications', verbose_name='Клієнт'
    )
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name='Препарат')
    interval_days = models.PositiveSmallIntegerField('Інтервал, днів', default=30)
    next_reminder_date = models.DateField('Наступне нагадування')
    is_active = models.BooleanField('Активне', default=True)

    class Meta:
        verbose_name = 'Регулярний препарат'
        verbose_name_plural = 'Регулярні препарати'
        ordering = ['next_reminder_date']
