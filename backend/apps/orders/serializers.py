from rest_framework import serializers

from apps.catalog.models import Pharmacy, Product
from apps.catalog.serializers import PharmacySerializer, ProductSerializer
from apps.prescriptions.models import Prescription

from .models import CartItem, Order, OrderItem


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.filter(is_active=True), source='product', write_only=True
    )
    quantity = serializers.IntegerField(min_value=1, max_value=99)

    class Meta:
        model = CartItem
        fields = ('id', 'product', 'product_id', 'quantity')


class CheckoutSerializer(serializers.Serializer):
    pharmacy = serializers.PrimaryKeyRelatedField(queryset=Pharmacy.objects.filter(is_active=True))
    delivery_type = serializers.ChoiceField(choices=Order.DeliveryType.choices)
    address = serializers.CharField(required=False, allow_blank=True, default='')
    payment_method = serializers.ChoiceField(choices=Order.PaymentMethod.choices)
    prescription = serializers.PrimaryKeyRelatedField(
        queryset=Prescription.objects.all(), required=False, allow_null=True
    )
    bonus_to_use = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, default=0)

    def validate_prescription(self, prescription):
        if prescription and prescription.user_id != self.context['request'].user.id:
            raise serializers.ValidationError('Це не ваш рецепт.')
        return prescription


class OrderItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source='product.id')
    product_name = serializers.CharField(source='product.name')
    line_total = serializers.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        model = OrderItem
        fields = ('product_id', 'product_name', 'quantity', 'unit_price', 'line_total')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    pharmacy = PharmacySerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display')
    delivery_type_display = serializers.CharField(source='get_delivery_type_display')
    payment_method_display = serializers.CharField(source='get_payment_method_display')
    prescription_number = serializers.CharField(source='prescription.number', default=None)
    available_actions = serializers.SerializerMethodField()
    customer = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = (
            'id', 'status', 'status_display', 'delivery_type', 'delivery_type_display', 'pharmacy', 'address',
            'payment_method', 'payment_method_display', 'is_paid', 'subtotal', 'discount', 'delivery_cost',
            'bonus_used', 'total', 'prescription_number', 'created_at', 'items', 'available_actions', 'customer',
        )

    def get_available_actions(self, order):
        return order.state.available_actions()

    def get_customer(self, order):
        user = order.user
        return {'name': user.get_full_name() or user.username, 'phone': user.phone, 'email': user.email}
