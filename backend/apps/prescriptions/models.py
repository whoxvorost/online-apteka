from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.catalog.models import Product


class Prescription(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'На перевірці'
        APPROVED = 'approved', 'Підтверджено'
        REJECTED = 'rejected', 'Відхилено'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='prescriptions', verbose_name='Клієнт'
    )
    number = models.CharField('Номер рецепта', max_length=50)
    doctor_name = models.CharField('Лікар', max_length=150)
    issued_at = models.DateField('Дата видачі')
    expires_at = models.DateField('Дійсний до')
    image = models.ImageField('Фото', upload_to='prescriptions/', blank=True)
    products = models.ManyToManyField(Product, related_name='prescriptions', verbose_name='Препарати')
    status = models.CharField('Статус', max_length=20, choices=Status.choices, default=Status.PENDING)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_prescriptions',
        verbose_name='Перевірив',
    )
    review_comment = models.CharField('Коментар', max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Рецепт'
        verbose_name_plural = 'Рецепти'
        ordering = ['-created_at']

    def __str__(self):
        return f'№{self.number} — {self.user}'

    @property
    def is_valid(self):
        return self.status == self.Status.APPROVED and self.expires_at >= timezone.localdate()
