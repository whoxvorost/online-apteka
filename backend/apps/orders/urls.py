from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import CartItemDetailView, CartItemListView, CartView, OrderViewSet

router = DefaultRouter()
router.register('orders', OrderViewSet, basename='order')

urlpatterns = [
    path('cart/', CartView.as_view()),
    path('cart/items/', CartItemListView.as_view()),
    path('cart/items/<int:pk>/', CartItemDetailView.as_view()),
] + router.urls
