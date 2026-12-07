from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Case, Value, When

HOME_CITY = 'Львів'


class Category(models.Model):
    name = models.CharField('Назва', max_length=100)
    description = models.TextField('Опис', blank=True)

    class Meta:
        verbose_name = 'Категорія'
        verbose_name_plural = 'Категорії'
        ordering = ['name']

    def __str__(self):
        return self.name


class Manufacturer(models.Model):
    name = models.CharField('Назва', max_length=150)
    country = models.CharField('Країна', max_length=100, blank=True)

    class Meta:
        verbose_name = 'Виробник'
        verbose_name_plural = 'Виробники'
        ordering = ['name']

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField('Назва', max_length=200)
    description = models.TextField('Опис', blank=True)
    image = models.ImageField('Фото', upload_to='products/', blank=True)
    price = models.DecimalField('Ціна', max_digits=10, decimal_places=2)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products', verbose_name='Категорія')
    manufacturer = models.ForeignKey(
        Manufacturer, on_delete=models.PROTECT, related_name='products', verbose_name='Виробник'
    )
    is_prescription = models.BooleanField('Рецептурний', default=False)
    social_eligible = models.BooleanField('Соціальна знижка', default=False)
    is_active = models.BooleanField('Активний', default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Товар'
        verbose_name_plural = 'Товари'
        ordering = ['name']

    def __str__(self):
        return self.name


class Pharmacy(models.Model):
    name = models.CharField('Назва', max_length=150)
    city = models.CharField('Місто', max_length=100)
    address = models.CharField('Адреса', max_length=255)
    phone = models.CharField('Телефон', max_length=20, blank=True)
    working_hours = models.CharField('Години роботи', max_length=100, blank=True)
    is_active = models.BooleanField('Працює', default=True)

    class Meta:
        verbose_name = 'Аптека'
        verbose_name_plural = 'Аптеки'
        ordering = [Case(When(city=HOME_CITY, then=Value(0)), default=Value(1)), 'city', 'name']

    def __str__(self):
        return f'{self.name} ({self.city}, {self.address})'


class Stock(models.Model):
    pharmacy = models.ForeignKey(Pharmacy, on_delete=models.CASCADE, related_name='stocks', verbose_name='Аптека')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='stocks', verbose_name='Товар')
    quantity = models.PositiveIntegerField('Кількість', default=0)

    class Meta:
        verbose_name = 'Залишок'
        verbose_name_plural = 'Залишки'
        constraints = [models.UniqueConstraint(fields=['pharmacy', 'product'], name='unique_stock')]

    def __str__(self):
        return f'{self.product} — {self.pharmacy.name}: {self.quantity}'


class Promotion(models.Model):
    title = models.CharField('Назва', max_length=200)
    description = models.TextField('Опис', blank=True)
    discount_percent = models.PositiveSmallIntegerField(
        'Знижка, %', validators=[MinValueValidator(1), MaxValueValidator(90)]
    )
    category = models.ForeignKey(
        Category, on_delete=models.CASCADE, null=True, blank=True, related_name='promotions', verbose_name='Категорія'
    )
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, null=True, blank=True, related_name='promotions', verbose_name='Товар'
    )
    starts_at = models.DateField('Початок')
    ends_at = models.DateField('Кінець')
    is_seasonal = models.BooleanField('Сезонна', default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Акція'
        verbose_name_plural = 'Акції'
        ordering = ['-starts_at']

    def __str__(self):
        return self.title
