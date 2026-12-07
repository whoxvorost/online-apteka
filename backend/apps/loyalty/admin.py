from django.contrib import admin

from .models import BonusTransaction, LoyaltySettings


@admin.register(LoyaltySettings)
class LoyaltySettingsAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not LoyaltySettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(BonusTransaction)
class BonusTransactionAdmin(admin.ModelAdmin):
    list_display = ('user', 'kind', 'amount', 'order', 'created_at')
    list_filter = ('kind',)
    search_fields = ('user__username',)
