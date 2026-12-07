from rest_framework import serializers

from .models import Category, Manufacturer, Pharmacy, Product, Promotion
from .pricing import price_with_promo, promo_percent


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'description')


class ManufacturerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Manufacturer
        fields = ('id', 'name', 'country')


class PharmacySerializer(serializers.ModelSerializer):
    class Meta:
        model = Pharmacy
        fields = ('id', 'name', 'city', 'address', 'phone', 'working_hours')


class PromotionSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', default=None, read_only=True)
    product_name = serializers.CharField(source='product.name', default=None, read_only=True)

    class Meta:
        model = Promotion
        fields = (
            'id', 'title', 'description', 'discount_percent', 'category', 'category_name',
            'product', 'product_name', 'starts_at', 'ends_at', 'is_seasonal',
        )

    def validate(self, attrs):
        if attrs['ends_at'] < attrs['starts_at']:
            raise serializers.ValidationError({'ends_at': 'Дата завершення раніше дати початку.'})
        if not attrs.get('category') and not attrs.get('product'):
            raise serializers.ValidationError({'category': 'Оберіть категорію або товар.'})
        return attrs


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    manufacturer_name = serializers.CharField(source='manufacturer.name', read_only=True)
    final_price = serializers.SerializerMethodField()
    promo_percent = serializers.SerializerMethodField()
    total_stock = serializers.IntegerField(read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'image', 'price', 'final_price', 'promo_percent', 'category', 'category_name',
            'manufacturer', 'manufacturer_name', 'is_prescription', 'social_eligible', 'total_stock',
        )

    def get_final_price(self, product):
        return str(price_with_promo(product, self.context['promotions']))

    def get_promo_percent(self, product):
        return promo_percent(product, self.context['promotions'])


class ProductDetailSerializer(ProductSerializer):
    availability = serializers.SerializerMethodField()

    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ('description', 'availability')

    def get_availability(self, product):
        stocks = product.stocks.filter(pharmacy__is_active=True).select_related('pharmacy')
        city = self.context['request'].query_params.get('city')
        if city:
            stocks = stocks.filter(pharmacy__city=city)
        return [
            {'pharmacy': PharmacySerializer(stock.pharmacy).data, 'quantity': stock.quantity}
            for stock in stocks
        ]


class AdminProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    manufacturer_name = serializers.CharField(source='manufacturer.name', read_only=True)
    total_stock = serializers.IntegerField(read_only=True)
    stocks = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'description', 'image', 'price', 'category', 'category_name', 'manufacturer',
            'manufacturer_name', 'is_prescription', 'social_eligible', 'is_active', 'total_stock', 'stocks',
        )
        extra_kwargs = {'price': {'min_value': 0}}

    def get_stocks(self, product):
        quantities = {stock.pharmacy_id: stock.quantity for stock in product.stocks.all()}
        return [
            {'pharmacy': pharmacy.id, 'pharmacy_name': f'{pharmacy.name}, {pharmacy.city}', 'quantity': quantities.get(pharmacy.id, 0)}
            for pharmacy in self.context['pharmacies']
        ]


class StockUpdateSerializer(serializers.Serializer):
    pharmacy = serializers.PrimaryKeyRelatedField(queryset=Pharmacy.objects.all())
    quantity = serializers.IntegerField(min_value=0)
