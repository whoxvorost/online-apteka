from django.contrib import admin

from .models import Category, Manufacturer, Pharmacy, Product, Promotion, Stock


class StockInline(admin.TabularInline):
    model = Stock
    extra = 0


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Manufacturer)
class ManufacturerAdmin(admin.ModelAdmin):
    list_display = ('name', 'country')
    search_fields = ('name',)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'manufacturer', 'price', 'is_prescription', 'social_eligible', 'is_active')
    list_filter = ('category', 'manufacturer', 'is_prescription', 'social_eligible', 'is_active')
    list_editable = ('price', 'is_active')
    search_fields = ('name', 'description')
    prepopulated_fields = {'slug': ('name',)}
    inlines = [StockInline]


@admin.register(Pharmacy)
class PharmacyAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'address', 'phone', 'is_active')
    list_filter = ('city', 'is_active')
    search_fields = ('name', 'address')
    inlines = [StockInline]


@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):
    list_display = ('product', 'pharmacy', 'quantity')
    list_filter = ('pharmacy__city', 'pharmacy')
    list_editable = ('quantity',)
    search_fields = ('product__name',)


@admin.register(Promotion)
class PromotionAdmin(admin.ModelAdmin):
    list_display = ('title', 'discount_percent', 'category', 'product', 'starts_at', 'ends_at', 'is_seasonal')
    list_filter = ('is_seasonal',)
