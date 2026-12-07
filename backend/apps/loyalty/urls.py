from django.urls import path

from .views import MyLoyaltyView

urlpatterns = [
    path('loyalty/me/', MyLoyaltyView.as_view()),
]
