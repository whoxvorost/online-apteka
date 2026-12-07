import django_filters

from .models import Product, Stock


class ProductFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    in_stock = django_filters.BooleanFilter(method='filter_in_stock')

    class Meta:
        model = Product
        fields = ('category', 'manufacturer', 'is_prescription', 'social_eligible')

    def filter_in_stock(self, queryset, name, value):
        if not value:
            return queryset
        stocks = Stock.objects.filter(quantity__gt=0, pharmacy__is_active=True)
        city = self.data.get('city')
        if city:
            stocks = stocks.filter(pharmacy__city=city)
        return queryset.filter(id__in=stocks.values('product_id'))
