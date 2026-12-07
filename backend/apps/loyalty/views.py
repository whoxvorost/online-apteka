from rest_framework import serializers
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import BonusTransaction
from .strategies import DiscountStrategyFactory


class BonusTransactionSerializer(serializers.ModelSerializer):
    kind_display = serializers.CharField(source='get_kind_display')

    class Meta:
        model = BonusTransaction
        fields = ('id', 'kind', 'kind_display', 'amount', 'order', 'created_at')


class MyLoyaltyView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        strategy = DiscountStrategyFactory.for_user(user)
        settings = strategy.settings
        transactions = user.bonus_transactions.all()[:20]
        return Response({
            'category': user.customer_category,
            'category_display': user.get_customer_category_display(),
            'bonus_balance': str(user.bonus_balance),
            'bonus_percent': str(strategy.bonus_percent()),
            'discount': strategy.description(),
            'free_delivery': strategy.has_free_delivery(),
            'free_delivery_threshold': str(settings.free_delivery_threshold),
            'delivery_price': str(settings.delivery_price),
            'max_bonus_payment_percent': str(settings.max_bonus_payment_percent),
            'transactions': BonusTransactionSerializer(transactions, many=True).data,
        })
