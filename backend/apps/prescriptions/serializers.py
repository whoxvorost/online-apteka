from rest_framework import serializers

from apps.catalog.models import Product

from .models import Prescription


class PrescriptionSerializer(serializers.ModelSerializer):
    products = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Product.objects.filter(is_prescription=True, is_active=True)
    )
    product_names = serializers.SerializerMethodField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    is_valid = serializers.BooleanField(read_only=True)
    customer = serializers.CharField(source='user.get_full_name', read_only=True)

    class Meta:
        model = Prescription
        fields = (
            'id', 'number', 'doctor_name', 'issued_at', 'expires_at', 'image', 'products', 'product_names',
            'status', 'status_display', 'review_comment', 'is_valid', 'customer', 'created_at',
        )
        read_only_fields = ('status', 'review_comment', 'created_at')

    def get_product_names(self, prescription):
        return [product.name for product in prescription.products.all()]

    def validate(self, attrs):
        if attrs['expires_at'] < attrs['issued_at']:
            raise serializers.ValidationError({'expires_at': 'Дата закінчення раніше дати видачі.'})
        return attrs


class ReviewSerializer(serializers.Serializer):
    comment = serializers.CharField(required=False, allow_blank=True, default='')
