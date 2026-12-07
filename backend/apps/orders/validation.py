from apps.catalog.models import Stock


class CheckoutError(Exception):
    pass


class CheckoutHandler:
    def __init__(self):
        self._next = None

    def set_next(self, handler):
        self._next = handler
        return handler

    def handle(self, draft):
        self.check(draft)
        if self._next:
            self._next.handle(draft)

    def check(self, draft):
        raise NotImplementedError


class CartNotEmpty(CheckoutHandler):
    def check(self, draft):
        if not draft.lines:
            raise CheckoutError('Кошик порожній.')


class StockAvailable(CheckoutHandler):
    def check(self, draft):
        if draft.pharmacy is None:
            raise CheckoutError('Оберіть аптеку.')
        stocks = dict(
            Stock.objects.filter(pharmacy=draft.pharmacy, product__in=[line.product for line in draft.lines])
            .values_list('product_id', 'quantity')
        )
        missing = [
            f'{line.product.name} (є {stocks.get(line.product.id, 0)} шт.)'
            for line in draft.lines
            if stocks.get(line.product.id, 0) < line.quantity
        ]
        if missing:
            raise CheckoutError(f'Недостатньо товару в аптеці {draft.pharmacy.name}: ' + ', '.join(missing))


class PrescriptionValid(CheckoutHandler):
    def check(self, draft):
        required = [line.product for line in draft.lines if line.product.is_prescription]
        if not required:
            return
        prescription = draft.prescription
        if prescription is None:
            names = ', '.join(product.name for product in required)
            raise CheckoutError(f'Для товарів {names} потрібен підтверджений рецепт.')
        if prescription.user_id != draft.user.id or not prescription.is_valid:
            raise CheckoutError('Рецепт не підтверджений фармацевтом або прострочений.')
        covered = set(prescription.products.values_list('id', flat=True))
        uncovered = [product.name for product in required if product.id not in covered]
        if uncovered:
            raise CheckoutError('Рецепт не містить: ' + ', '.join(uncovered))


class DeliveryAddressPresent(CheckoutHandler):
    def check(self, draft):
        if draft.delivery.requires_address and not draft.address.strip():
            raise CheckoutError('Вкажіть адресу доставки.')


class BonusLimit(CheckoutHandler):
    def check(self, draft):
        if draft.bonus_used < 0:
            raise CheckoutError('Некоректна кількість бонусів.')
        if draft.bonus_used > draft.user.bonus_balance:
            raise CheckoutError(f'На рахунку лише {draft.user.bonus_balance} бонусів.')
        if draft.bonus_used > draft.max_bonus:
            raise CheckoutError(f'Бонусами можна оплатити не більше {draft.max_bonus} ₴.')


def build_checkout_chain():
    chain = CartNotEmpty()
    chain.set_next(StockAvailable()).set_next(PrescriptionValid()).set_next(DeliveryAddressPresent()).set_next(
        BonusLimit()
    )
    return chain
