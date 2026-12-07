from apps.core import events

from .models import Notification

STATUS_TEXT = {
    'confirmed': 'Замовлення підтверджене і збирається в аптеці.',
    'ready_for_pickup': 'Замовлення готове, його можна забрати в аптеці.',
    'shipped': 'Замовлення передане кур\'єру.',
    'completed': 'Замовлення виконане. Дякуємо, що обрали нас!',
    'cancelled': 'Замовлення скасоване.',
}


def render(event, payload):
    if event == events.ORDER_CREATED:
        order = payload['order']
        return (
            Notification.Kind.ORDER,
            f'Замовлення #{order.pk} прийняте',
            f'Сума до сплати {order.total} ₴. Ми повідомимо про зміну статусу.',
        )
    if event == events.ORDER_STATUS_CHANGED:
        order = payload['order']
        return (
            Notification.Kind.ORDER,
            f'Замовлення #{order.pk}: {order.get_status_display().lower()}',
            STATUS_TEXT.get(order.status, ''),
        )
    if event == events.BONUS_ACCRUED:
        return (
            Notification.Kind.BONUS,
            f'Нараховано {payload["amount"]} бонусів',
            f'Бонуси за замовлення #{payload["order"].pk} вже на вашому рахунку.',
        )
    if event == events.STOCK_AVAILABLE:
        pharmacy = payload['pharmacy']
        return (
            Notification.Kind.STOCK,
            f'{payload["product"].name} знову в наявності',
            f'Товар з\'явився в аптеці {pharmacy.name} ({pharmacy.city}, {pharmacy.address}).',
        )
    if event == events.PROMOTION_CREATED:
        promotion = payload['promotion']
        return (
            Notification.Kind.PROMOTION,
            f'Акція: {promotion.title} −{promotion.discount_percent}%',
            f'{promotion.description} Діє з {promotion.starts_at:%d.%m} до {promotion.ends_at:%d.%m.%Y}.',
        )
    if event == events.REORDER_REMINDER:
        return (
            Notification.Kind.REMINDER,
            'Час поповнити запас',
            f'Нагадуємо замовити {payload["product"].name}.',
        )
    if event == events.PRESCRIPTION_REVIEWED:
        prescription = payload['prescription']
        text = f'Рецепт №{prescription.number}: {prescription.get_status_display().lower()}.'
        if prescription.review_comment:
            text += f' Коментар: {prescription.review_comment}'
        return Notification.Kind.PRESCRIPTION, 'Рецепт перевірено', text
    raise ValueError(f'Unknown event: {event}')
