from datetime import timedelta
from io import StringIO

from django.core import mail
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone

from apps.catalog.models import Stock
from apps.core.testing import create_catalog, create_client

from .models import Notification, RegularMedication, StockSubscription


class StockSubscriptionTests(TestCase):
    def test_subscriber_notified_when_back_in_stock(self):
        pharmacy, products = create_catalog()
        user = create_client()
        stock = Stock.objects.get(pharmacy=pharmacy, product=products['plain'])
        stock.quantity = 0
        stock.save()
        subscription = StockSubscription.objects.create(user=user, product=products['plain'])

        stock.quantity = 3
        stock.save()

        subscription.refresh_from_db()
        self.assertFalse(subscription.is_active)
        self.assertTrue(Notification.objects.filter(user=user, kind=Notification.Kind.STOCK).exists())
        self.assertEqual(len(mail.outbox), 1)


class ReminderCommandTests(TestCase):
    def test_due_reminders_are_sent_and_rescheduled(self):
        _, products = create_catalog()
        user = create_client()
        today = timezone.localdate()
        due = RegularMedication.objects.create(user=user, product=products['social'], interval_days=30, next_reminder_date=today)
        RegularMedication.objects.create(
            user=user, product=products['plain'], interval_days=30, next_reminder_date=today + timedelta(days=5)
        )

        call_command('send_reminders', stdout=StringIO())

        due.refresh_from_db()
        self.assertEqual(due.next_reminder_date, today + timedelta(days=30))
        self.assertEqual(Notification.objects.filter(user=user, kind=Notification.Kind.REMINDER).count(), 1)
