from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    ActivePromotionsView,
    AdminProductViewSet,
    AdminPromotionViewSet,
    CategoryViewSet,
    ManufacturerViewSet,
    PharmacyViewSet,
    ProductViewSet,
)

router = DefaultRouter()
router.register('categories', CategoryViewSet)
router.register('manufacturers', ManufacturerViewSet)
router.register('pharmacies', PharmacyViewSet)
router.register('products', ProductViewSet, basename='product')
router.register('admin/products', AdminProductViewSet, basename='admin-product')
router.register('admin/promotions', AdminPromotionViewSet, basename='admin-promotion')

urlpatterns = [
    path('promotions/active/', ActivePromotionsView.as_view()),
] + router.urls
