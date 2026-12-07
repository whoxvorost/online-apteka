from django.contrib import admin

from .models import Notification, RegularMedication, StockSubscription


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'kind', 'is_read', 'created_at')
    list_filter = ('kind', 'is_read')
    search_fields = ('title', 'user__username')


@admin.register(StockSubscription)
class StockSubscriptionAdmin(admin.ModelAdmin):
    list_display = ('user', 'product', 'pharmacy', 'is_active', 'created_at')
    list_filter = ('is_active',)


@admin.register(RegularMedication)
class RegularMedicationAdmin(admin.ModelAdmin):
    list_display = ('user', 'product', 'interval_days', 'next_reminder_date', 'is_active')
    list_filter = ('is_active',)
