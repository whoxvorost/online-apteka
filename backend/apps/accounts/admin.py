from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'first_name', 'last_name', 'role', 'customer_category', 'bonus_balance')
    list_filter = ('role', 'customer_category', 'is_active')
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Аптека', {'fields': ('role', 'customer_category', 'phone', 'city', 'address', 'bonus_balance')}),
    )
