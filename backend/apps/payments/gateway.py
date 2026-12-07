import uuid
from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class PaymentResult:
    success: bool
    reference: str = ''
    message: str = ''


class PaymentGateway(ABC):
    @abstractmethod
    def pay(self, order):
        pass


class FakeBankClient:
    """Імітація API банку зі своїм форматом: сума в копійках, відповідь — словник."""

    LIMIT_KOPECKS = 5_000_000

    def charge(self, amount_kopecks, reference):
        if amount_kopecks > self.LIMIT_KOPECKS:
            return {'status': 'declined', 'reason': 'limit_exceeded', 'reference': reference}
        return {'status': 'ok', 'transaction_id': uuid.uuid4().hex, 'reference': reference}


class FakeBankAdapter(PaymentGateway):
    def __init__(self, client=None):
        self.client = client or FakeBankClient()

    def pay(self, order):
        response = self.client.charge(int(order.total * 100), f'order-{order.pk}')
        if response['status'] == 'ok':
            return PaymentResult(success=True, reference=response['transaction_id'])
        return PaymentResult(success=False, message='Банк відхилив оплату. Спробуйте оплату при отриманні.')
