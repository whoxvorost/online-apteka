from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import AdminStatsView, CartItemDetailView, CartItemListView, CartView, OrderViewSet, StaffOrderViewSet

router = DefaultRouter()
router.register('orders', OrderViewSet, basename='order')
router.register('staff/orders', StaffOrderViewSet, basename='staff-order')

urlpatterns = [
    path('cart/', CartView.as_view()),
    path('cart/items/', CartItemListView.as_view()),
    path('cart/items/<int:pk>/', CartItemDetailView.as_view()),
    path('admin/stats/', AdminStatsView.as_view()),
] + router.urls
