from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.core.events import REORDER_REMINDER, event_bus
from apps.notifications.models import RegularMedication


class Command(BaseCommand):
    help = 'Надсилає нагадування про регулярні препарати (запускати раз на день)'

    def handle(self, *args, **options):
        today = timezone.localdate()
        due = RegularMedication.objects.filter(is_active=True, next_reminder_date__lte=today).select_related(
            'user', 'product'
        )
        count = 0
        for medication in due:
            event_bus.publish(REORDER_REMINDER, user=medication.user, product=medication.product)
            medication.next_reminder_date = today + timedelta(days=medication.interval_days)
            medication.save(update_fields=['next_reminder_date'])
            count += 1
        self.stdout.write(self.style.SUCCESS(f'Надіслано нагадувань: {count}'))
