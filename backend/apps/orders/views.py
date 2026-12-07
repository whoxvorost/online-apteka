from datetime import timedelta

from django.db.models import Count, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.pricing import active_promotions, price_with_promo
from apps.accounts.models import User
from apps.core.permissions import IsAdminRole, IsClient, IsStaffRole

from .models import Cart, Order, OrderItem
from .serializers import CartItemSerializer, CheckoutSerializer, OrderSerializer
from .services import CheckoutFacade, repeat_order
from .states import InvalidTransition
from .validation import CheckoutError

CLIENT_CANCELLABLE = (Order.Status.NEW, Order.Status.CONFIRMED)


def cart_response(cart):
    promotions = active_promotions()
    items = cart.items.select_related('product__category', 'product__manufacturer').order_by('id')
    data = CartItemSerializer(items, many=True, context={'promotions': promotions}).data
    total = sum(price_with_promo(item.product, promotions) * item.quantity for item in items)
    return Response({'items': data, 'total': str(total), 'count': sum(item.quantity for item in items)})


class CartView(APIView):
    permission_classes = [IsClient]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        return cart_response(cart)

    def delete(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart.items.all().delete()
        return cart_response(cart)


class CartItemListView(generics.CreateAPIView):
    permission_classes = [IsClient]
    serializer_class = CartItemSerializer

    def create(self, request, *args, **kwargs):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.validated_data['product']
        item, created = cart.items.get_or_create(product=product, defaults={'quantity': 0})
        item.quantity = min(item.quantity + serializer.validated_data['quantity'], 99)
        item.save()
        return cart_response(cart)


class CartItemDetailView(APIView):
    permission_classes = [IsClient]

    def get_item(self, request, pk):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        return cart, generics.get_object_or_404(cart.items, pk=pk)

    def patch(self, request, pk):
        cart, item = self.get_item(request, pk)
        serializer = CartItemSerializer(item, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return cart_response(cart)

    def delete(self, request, pk):
        cart, item = self.get_item(request, pk)
        item.delete()
        return cart_response(cart)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsClient]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .select_related('pharmacy', 'prescription', 'user')
            .prefetch_related('items__product')
        )

    @action(detail=False, methods=['post'])
    def checkout(self, request):
        serializer = CheckoutSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        facade = CheckoutFacade()
        if request.query_params.get('preview'):
            return Response(facade.preview(request.user, serializer.validated_data))
        try:
            order = facade.place_order(request.user, serializer.validated_data)
        except CheckoutError as exc:
            raise ValidationError({'detail': str(exc)})
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def repeat(self, request, pk=None):
        return cart_response(repeat_order(self.get_object()))

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        order = self.get_object()
        if order.status not in CLIENT_CANCELLABLE:
            raise ValidationError({'detail': 'Це замовлення вже не можна скасувати.'})
        try:
            order.state.cancel()
        except InvalidTransition as exc:
            raise ValidationError({'detail': str(exc)})
        return Response(OrderSerializer(order).data)


class StaffOrderViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsStaffRole]
    serializer_class = OrderSerializer
    filterset_fields = ('status', 'delivery_type', 'pharmacy')

    def get_queryset(self):
        return Order.objects.select_related('pharmacy', 'prescription', 'user').prefetch_related('items__product')

    @action(detail=True, methods=['post'])
    def transition(self, request, pk=None):
        order = self.get_object()
        name = request.data.get('action')
        state = order.state
        if name not in state.available_actions():
            raise ValidationError({'detail': 'Ця дія недоступна для поточного статусу.'})
        try:
            getattr(state, name)()
        except InvalidTransition as exc:
            raise ValidationError({'detail': str(exc)})
        return Response(OrderSerializer(order).data)


class AdminStatsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        since = timezone.now() - timedelta(days=30)
        orders = Order.objects.filter(created_at__gte=since).exclude(status=Order.Status.CANCELLED)
        by_day = (
            orders.annotate(day=TruncDate('created_at'))
            .values('day')
            .annotate(orders=Count('id'), revenue=Sum('total'))
            .order_by('day')
        )
        top_products = (
            OrderItem.objects.filter(order__in=orders)
            .values('product__name')
            .annotate(quantity=Sum('quantity'))
            .order_by('-quantity')[:5]
        )
        totals = orders.aggregate(orders=Count('id'), revenue=Sum('total', default=0))
        return Response({
            'orders_30_days': totals['orders'],
            'revenue_30_days': str(totals['revenue']),
            'by_day': [
                {'day': row['day'], 'orders': row['orders'], 'revenue': str(row['revenue'])} for row in by_day
            ],
            'top_products': [
                {'name': row['product__name'], 'quantity': row['quantity']} for row in top_products
            ],
            'by_status': list(Order.objects.values('status').annotate(count=Count('id')).order_by('status')),
            'clients_by_category': list(
                User.objects.filter(role=User.Role.CLIENT)
                .values('customer_category')
                .annotate(count=Count('id'))
                .order_by('customer_category')
            ),
        })
