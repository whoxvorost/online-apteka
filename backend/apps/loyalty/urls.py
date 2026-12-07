from django.urls import path

from .views import AdminLoyaltySettingsView, MyLoyaltyView

urlpatterns = [
    path('loyalty/me/', MyLoyaltyView.as_view()),
    path('admin/loyalty/', AdminLoyaltySettingsView.as_view()),
]
