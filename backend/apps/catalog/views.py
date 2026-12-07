from django.db.models import Q, Sum
from rest_framework import generics, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.core.permissions import IsAdminRole

from .filters import ProductFilter
from .models import HOME_CITY, Category, Manufacturer, Pharmacy, Product, Promotion
from .pricing import active_promotions
from .serializers import (
    AdminProductSerializer,
    CategorySerializer,
    ManufacturerSerializer,
    PharmacySerializer,
    ProductDetailSerializer,
    ProductSerializer,
    PromotionSerializer,
    StockUpdateSerializer,
)
from .services import announce_promotion, update_stock


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    pagination_class = None


class ManufacturerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Manufacturer.objects.all()
    serializer_class = ManufacturerSerializer
    pagination_class = None


class PharmacyViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pharmacy.objects.filter(is_active=True)
    serializer_class = PharmacySerializer
    pagination_class = None
    filterset_fields = ('city',)

    @action(detail=False)
    def cities(self, request):
        cities = set(self.get_queryset().values_list('city', flat=True))
        return Response(sorted(cities, key=lambda city: (city != HOME_CITY, city)))


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    filterset_class = ProductFilter
    search_fields = ('name', 'category__name', 'manufacturer__name')
    ordering_fields = ('price', 'name')

    def get_queryset(self):
        return (
            Product.objects.filter(is_active=True)
            .select_related('category', 'manufacturer')
            .annotate(total_stock=Sum('stocks__quantity', filter=Q(stocks__pharmacy__is_active=True), default=0))
            .order_by('name')
        )

    def get_serializer_class(self):
        return ProductDetailSerializer if self.action == 'retrieve' else ProductSerializer

    def get_serializer_context(self):
        return {**super().get_serializer_context(), 'promotions': active_promotions()}


class ActivePromotionsView(generics.ListAPIView):
    serializer_class = PromotionSerializer
    pagination_class = None

    def get_queryset(self):
        return active_promotions()


class AdminPromotionViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminRole]
    serializer_class = PromotionSerializer
    queryset = Promotion.objects.select_related('category', 'product')
    pagination_class = None
    http_method_names = ['get', 'post', 'delete']

    def perform_create(self, serializer):
        announce_promotion(serializer.save())


class AdminProductViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminRole]
    serializer_class = AdminProductSerializer
    http_method_names = ['get', 'post', 'patch', 'put']
    search_fields = ('name', 'manufacturer__name')
    filterset_fields = ('category', 'is_active')

    def get_queryset(self):
        return (
            Product.objects.select_related('category', 'manufacturer')
            .prefetch_related('stocks')
            .annotate(total_stock=Sum('stocks__quantity', filter=Q(stocks__pharmacy__is_active=True), default=0))
            .order_by('name')
        )

    def get_serializer_context(self):
        return {**super().get_serializer_context(), 'pharmacies': list(Pharmacy.objects.filter(is_active=True))}

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

    @action(detail=True, methods=['put'])
    def stock(self, request, pk=None):
        serializer = StockUpdateSerializer(data=request.data, many=True)
        serializer.is_valid(raise_exception=True)
        update_stock(self.get_object(), serializer.validated_data)
        return Response(self.get_serializer(self.get_object()).data)
