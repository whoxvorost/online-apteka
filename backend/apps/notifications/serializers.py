from datetime import timedelta

from django.utils import timezone
from rest_framework import serializers

from .models import Notification, RegularMedication, StockSubscription


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ('id', 'kind', 'title', 'message', 'is_read', 'created_at')


class StockSubscriptionSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    pharmacy_name = serializers.CharField(source='pharmacy.name', default=None, read_only=True)

    class Meta:
        model = StockSubscription
        fields = ('id', 'product', 'product_name', 'pharmacy', 'pharmacy_name', 'is_active', 'created_at')
        read_only_fields = ('is_active',)


class RegularMedicationSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    next_reminder_date = serializers.DateField(required=False)
    interval_days = serializers.IntegerField(min_value=1, max_value=365)

    class Meta:
        model = RegularMedication
        fields = ('id', 'product', 'product_name', 'interval_days', 'next_reminder_date', 'is_active')

    def validate(self, attrs):
        if 'next_reminder_date' not in attrs and not self.instance:
            attrs['next_reminder_date'] = timezone.localdate() + timedelta(days=attrs['interval_days'])
        return attrs
