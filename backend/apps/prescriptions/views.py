from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from apps.core.events import PRESCRIPTION_REVIEWED, event_bus
from apps.core.permissions import IsClient, IsStaffRole

from .models import Prescription
from .serializers import PrescriptionSerializer, ReviewSerializer


class PrescriptionViewSet(mixins.CreateModelMixin, viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsClient]
    serializer_class = PrescriptionSerializer
    pagination_class = None

    def get_queryset(self):
        return Prescription.objects.filter(user=self.request.user).prefetch_related('products')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class StaffPrescriptionViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsStaffRole]
    serializer_class = PrescriptionSerializer
    filterset_fields = ('status',)

    def get_queryset(self):
        return Prescription.objects.select_related('user').prefetch_related('products')

    def review(self, request, status):
        prescription = self.get_object()
        if prescription.status != Prescription.Status.PENDING:
            raise ValidationError({'detail': 'Рецепт уже перевірено.'})
        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        prescription.status = status
        prescription.review_comment = serializer.validated_data['comment']
        prescription.reviewed_by = request.user
        prescription.save()
        event_bus.publish(PRESCRIPTION_REVIEWED, user=prescription.user, prescription=prescription)
        return Response(PrescriptionSerializer(prescription, context={'request': request}).data)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        return self.review(request, Prescription.Status.APPROVED)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        return self.review(request, Prescription.Status.REJECTED)
