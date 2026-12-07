from django.contrib import admin

from .models import Prescription


@admin.register(Prescription)
class PrescriptionAdmin(admin.ModelAdmin):
    list_display = ('number', 'user', 'doctor_name', 'expires_at', 'status', 'reviewed_by')
    list_filter = ('status',)
    search_fields = ('number', 'user__username', 'doctor_name')
    filter_horizontal = ('products',)
