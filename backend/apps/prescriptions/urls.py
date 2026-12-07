from rest_framework.routers import DefaultRouter

from .views import PrescriptionViewSet, StaffPrescriptionViewSet

router = DefaultRouter()
router.register('prescriptions', PrescriptionViewSet, basename='prescription')
router.register('staff/prescriptions', StaffPrescriptionViewSet, basename='staff-prescription')

urlpatterns = router.urls
