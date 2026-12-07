from django.conf import settings
from django.db import models

from apps.catalog.models import Pharmacy, Product
from apps.prescriptions.models import Prescription


class Cart(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cart')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Кошик'
        verbose_name_plural = 'Кошики'

    def __str__(self):
        return f'Кошик {self.user}'


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name='Товар')
    quantity = models.PositiveIntegerField('Кількість', default=1)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['cart', 'product'], name='unique_cart_product')]


class Order(models.Model):
    class Status(models.TextChoices):
        NEW = 'new', 'Нове'
        CONFIRMED = 'confirmed', 'Підтверджене'
        READY_FOR_PICKUP = 'ready_for_pickup', 'Готове до видачі'
        SHIPPED = 'shipped', 'Передане кур\'єру'
        COMPLETED = 'completed', 'Виконане'
        CANCELLED = 'cancelled', 'Скасоване'

    class DeliveryType(models.TextChoices):
        COURIER = 'courier', 'Кур\'єр'
        PICKUP = 'pickup', 'Самовивіз'

    class PaymentMethod(models.TextChoices):
        ONLINE = 'online', 'Онлайн'
        CASH = 'cash', 'При отриманні'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='orders', verbose_name='Клієнт'
    )
    pharmacy = models.ForeignKey(Pharmacy, on_delete=models.PROTECT, related_name='orders', verbose_name='Аптека')
    delivery_type = models.CharField('Доставка', max_length=20, choices=DeliveryType.choices)
    address = models.CharField('Адреса доставки', max_length=255, blank=True)
    status = models.CharField('Статус', max_length=20, choices=Status.choices, default=Status.NEW)
    payment_method = models.CharField('Оплата', max_length=20, choices=PaymentMethod.choices)
    is_paid = models.BooleanField('Оплачено', default=False)
    payment_reference = models.CharField('Номер транзакції', max_length=64, blank=True)
    subtotal = models.DecimalField('Сума товарів', max_digits=10, decimal_places=2, default=0)
    discount = models.DecimalField('Знижка', max_digits=10, decimal_places=2, default=0)
    delivery_cost = models.DecimalField('Доставка', max_digits=10, decimal_places=2, default=0)
    bonus_used = models.DecimalField('Оплачено бонусами', max_digits=10, decimal_places=2, default=0)
    total = models.DecimalField('До сплати', max_digits=10, decimal_places=2, default=0)
    prescription = models.ForeignKey(
        Prescription, on_delete=models.SET_NULL, null=True, blank=True, related_name='orders', verbose_name='Рецепт'
    )
    created_at = models.DateTimeField('Створено', auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Замовлення'
        verbose_name_plural = 'Замовлення'
        ordering = ['-created_at']

    def __str__(self):
        return f'Замовлення #{self.pk}'

    @property
    def state(self):
        from .states import state_for

        return state_for(self)


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, verbose_name='Товар')
    quantity = models.PositiveIntegerField('Кількість')
    unit_price = models.DecimalField('Ціна', max_digits=10, decimal_places=2)

    @property
    def line_total(self):
        return self.unit_price * self.quantity
