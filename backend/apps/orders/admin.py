from django.contrib import admin

from .models import Cart, CartItem, Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product', 'quantity', 'unit_price')
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'pharmacy', 'delivery_type', 'status', 'payment_method', 'is_paid', 'total', 'created_at')
    list_filter = ('status', 'delivery_type', 'payment_method', 'is_paid', 'pharmacy__city')
    search_fields = ('id', 'user__username', 'user__last_name')
    readonly_fields = ('subtotal', 'discount', 'delivery_cost', 'bonus_used', 'total', 'created_at')
    inlines = [OrderItemInline]


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ('user', 'updated_at')
    inlines = [CartItemInline]
