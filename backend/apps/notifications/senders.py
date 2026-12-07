from abc import ABC, abstractmethod

from django.core.mail import send_mail

from .messages import render
from .models import Notification


class NotificationSender(ABC):
    def __call__(self, event, user, **payload):
        self.send(user, event, payload)

    def send(self, user, event, payload):
        if not self.can_send(user):
            return
        kind, title, message = render(event, payload)
        self.deliver(user, kind, title, self.format_message(user, message))

    def can_send(self, user):
        return True

    def format_message(self, user, message):
        return message

    @abstractmethod
    def deliver(self, user, kind, title, message):
        pass


class InAppNotifier(NotificationSender):
    def deliver(self, user, kind, title, message):
        Notification.objects.create(user=user, kind=kind, title=title, message=message)


class EmailNotifier(NotificationSender):
    def can_send(self, user):
        return bool(user.email)

    def format_message(self, user, message):
        return f'Вітаємо, {user.first_name or user.username}!\n\n{message}\n\nВаша Інтернет-аптека'

    def deliver(self, user, kind, title, message):
        send_mail(title, message, None, [user.email], fail_silently=True)
