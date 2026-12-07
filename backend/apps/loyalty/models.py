from django.conf import settings
from django.db import models


class LoyaltySettings(models.Model):
    regular_bonus_percent = models.DecimalField('Бонуси (звичайний), %', max_digits=5, decimal_places=2, default=3)
    social_bonus_percent = models.DecimalField('Бонуси (соціальний), %', max_digits=5, decimal_places=2, default=3)
    premium_bonus_percent = models.DecimalField('Бонуси (преміум), %', max_digits=5, decimal_places=2, default=5)
    social_discount_percent = models.DecimalField(
        'Знижка соціальна, %', max_digits=5, decimal_places=2, default=10
    )
    premium_discount_percent = models.DecimalField('Знижка преміум, %', max_digits=5, decimal_places=2, default=5)
    delivery_price = models.DecimalField('Вартість доставки', max_digits=8, decimal_places=2, default=80)
    free_delivery_threshold = models.DecimalField(
        'Безкоштовна доставка від', max_digits=10, decimal_places=2, default=1000
    )
    max_bonus_payment_percent = models.DecimalField(
        'Макс. оплата бонусами, %', max_digits=5, decimal_places=2, default=50
    )

    class Meta:
        verbose_name = 'Налаштування лояльності'
        verbose_name_plural = 'Налаштування лояльності'

    def __str__(self):
        return 'Налаштування лояльності'

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class BonusTransaction(models.Model):
    class Kind(models.TextChoices):
        EARN = 'earn', 'Нараховано'
        SPEND = 'spend', 'Списано'
        REFUND = 'refund', 'Повернено'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bonus_transactions', verbose_name='Клієнт'
    )
    order = models.ForeignKey(
        'orders.Order', on_delete=models.SET_NULL, null=True, blank=True, related_name='bonus_transactions'
    )
    amount = models.DecimalField('Сума', max_digits=10, decimal_places=2)
    kind = models.CharField('Тип', max_length=10, choices=Kind.choices)
    created_at = models.DateTimeField('Дата', auto_now_add=True)

    class Meta:
        verbose_name = 'Бонусна операція'
        verbose_name_plural = 'Бонусні операції'
        ordering = ['-created_at']
