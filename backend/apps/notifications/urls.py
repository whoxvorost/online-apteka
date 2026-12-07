from rest_framework.routers import DefaultRouter

from .views import NotificationViewSet, RegularMedicationViewSet, StockSubscriptionViewSet

router = DefaultRouter()
router.register('notifications', NotificationViewSet, basename='notification')
router.register('stock-subscriptions', StockSubscriptionViewSet, basename='stock-subscription')
router.register('regular-medications', RegularMedicationViewSet, basename='regular-medication')

urlpatterns = router.urls
