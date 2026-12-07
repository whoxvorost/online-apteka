# Діаграми системи

## 1. Діаграма прецедентів (Use Case)

```mermaid
flowchart LR
    guest(["👤 Гість"])
    client(["👤 Клієнт"])
    pharmacist(["👤 Фармацевт"])
    admin(["👤 Адміністратор"])
    scheduler(["⏱ Планувальник"])

    subgraph system["Інтернет-аптека"]
        uc1(["Переглядати каталог"])
        uc2(["Шукати та фільтрувати товари"])
        uc3(["Переглядати наявність в аптеках"])
        uc4(["Зареєструватися / увійти"])
        uc5(["Керувати кошиком"])
        uc6(["Оформити замовлення"])
        uc7(["Обрати доставку або самовивіз"])
        uc8(["Оплатити онлайн"])
        uc9(["Використати бонуси"])
        uc10(["Завантажити рецепт"])
        uc11(["Переглядати історію замовлень"])
        uc12(["Повторити замовлення"])
        uc13(["Скасувати замовлення"])
        uc14(["Підписатися на наявність"])
        uc15(["Налаштувати нагадування"])
        uc16(["Отримувати сповіщення"])
        uc17(["Перевіряти рецепти"])
        uc18(["Обробляти замовлення"])
        uc19(["Керувати товарами, аптеками, залишками"])
        uc20(["Створювати акції"])
        uc21(["Налаштовувати програму лояльності"])
        uc22(["Переглядати статистику"])
        uc23(["Надсилати нагадування"])
    end

    guest --- uc1 & uc2 & uc3 & uc4
    client --- uc1 & uc5 & uc6 & uc10 & uc11 & uc12 & uc13 & uc14 & uc15 & uc16
    uc6 -. include .-> uc7
    uc6 -. extend .-> uc8
    uc6 -. extend .-> uc9
    pharmacist --- uc17 & uc18
    admin --- uc17 & uc18 & uc19 & uc20 & uc21 & uc22
    scheduler --- uc23
    uc23 -. include .-> uc16
```

**Актори:**

- **Гість** переглядає каталог, шукає товари і бачить наявність в аптеках, але для замовлення має зареєструватися.
- **Клієнт** оформлює замовлення з доставкою або самовивозом, платить онлайн або при отриманні, списує бонуси, завантажує рецепти, підписується на наявність товару і налаштовує нагадування про регулярні препарати.
- **Фармацевт** перевіряє рецепти і веде замовлення по статусах.
- **Адміністратор** має права фармацевта і, крім того, керує довідниками в Django admin, створює акції, налаштовує лояльність і бачить статистику.
- **Планувальник** — команда `send_reminders`, яку запускають раз на день.

## 2. Діаграма класів з GoF-патернами

Кольори позначають патерни:
Singleton — рожевий,
Strategy — блакитний,
Factory Method — коричневий,
Builder — помаранчевий,
Chain of Responsibility — жовтий,
State — фіолетовий,
Observer — зелений,
Template Method — салатовий,
Adapter — сірий,
Facade — червоний.

```mermaid
classDiagram
    direction LR

    class User {
        role
        customer_category
        bonus_balance
    }
    class Product {
        name
        price
        is_prescription
        social_eligible
    }
    class Category
    class Manufacturer
    class Pharmacy {
        city
        address
    }
    class Stock {
        quantity
    }
    class Promotion {
        discount_percent
        starts_at
        ends_at
    }
    class Prescription {
        number
        status
        expires_at
        is_valid()
    }
    class Cart
    class CartItem {
        quantity
    }
    class Order {
        status
        delivery_type
        payment_method
        subtotal
        discount
        delivery_cost
        bonus_used
        total
        state()
    }
    class OrderItem {
        quantity
        unit_price
    }
    class BonusTransaction {
        kind
        amount
    }
    class Notification {
        kind
        title
        is_read
    }
    class StockSubscription
    class RegularMedication {
        interval_days
        next_reminder_date
    }

    class LoyaltySettings {
        <<Singleton>>
        bonus percents
        discount percents
        delivery_price
        load()$
    }
    class EventBus {
        <<Singleton>>
        -_instance$
        subscribe(event, handler)
        publish(event, payload)
    }

    class DiscountStrategy {
        <<abstract>>
        discount_for(lines)
        bonus_percent()
        has_free_delivery()
    }
    class RegularDiscount
    class SocialDiscount
    class PremiumDiscount
    class DiscountStrategyFactory {
        for_user(user)$
    }

    class DeliveryStrategy {
        <<abstract>>
        requires_address
        cost(amount, discount)
    }
    class CourierDelivery
    class PickupDelivery
    class DeliveryStrategyFactory {
        create(delivery_type)$
    }

    class OrderBuilder {
        from_cart(cart)
        at_pharmacy(pharmacy)
        with_delivery(type, address)
        with_payment(method)
        with_prescription(p)
        use_bonuses(amount)
        build() OrderDraft
    }
    class OrderDraft {
        lines
        subtotal
        discount
        total
    }

    class CheckoutHandler {
        <<abstract>>
        set_next(handler)
        handle(draft)
        check(draft)
    }
    class CartNotEmpty
    class StockAvailable
    class PrescriptionValid
    class DeliveryAddressPresent
    class BonusLimit

    class OrderState {
        <<abstract>>
        confirm()
        mark_ready()
        ship()
        complete()
        cancel()
    }
    class NewState
    class ConfirmedState
    class ReadyForPickupState
    class ShippedState
    class CompletedState
    class CancelledState

    class NotificationSender {
        <<abstract>>
        send(user, event, payload)
        format_message()
        deliver()*
    }
    class InAppNotifier
    class EmailNotifier
    class BonusAccrualListener {
        accrue_bonuses(event, order)
    }

    class PaymentGateway {
        <<interface>>
        pay(order) PaymentResult
    }
    class FakeBankAdapter
    class FakeBankClient {
        charge(amount_kopecks, reference) dict
    }

    class CheckoutFacade {
        preview(user, data)
        place_order(user, data) Order
    }

    Product --> Category
    Product --> Manufacturer
    Stock --> Product
    Stock --> Pharmacy
    Promotion --> Category
    Promotion --> Product
    Prescription --> User
    Prescription --> Product
    Cart --> User
    Cart *-- CartItem
    CartItem --> Product
    Order --> User
    Order --> Pharmacy
    Order --> Prescription
    Order *-- OrderItem
    OrderItem --> Product
    BonusTransaction --> Order
    Notification --> User
    StockSubscription --> Product
    RegularMedication --> Product

    DiscountStrategy <|-- RegularDiscount
    DiscountStrategy <|-- SocialDiscount
    DiscountStrategy <|-- PremiumDiscount
    DiscountStrategyFactory ..> DiscountStrategy : creates
    DiscountStrategy --> LoyaltySettings

    DeliveryStrategy <|-- CourierDelivery
    DeliveryStrategy <|-- PickupDelivery
    DeliveryStrategyFactory ..> DeliveryStrategy : creates

    OrderBuilder ..> DiscountStrategyFactory
    OrderBuilder ..> DeliveryStrategyFactory
    OrderBuilder ..> OrderDraft : builds

    CheckoutHandler <|-- CartNotEmpty
    CheckoutHandler <|-- StockAvailable
    CheckoutHandler <|-- PrescriptionValid
    CheckoutHandler <|-- DeliveryAddressPresent
    CheckoutHandler <|-- BonusLimit
    CheckoutHandler --> CheckoutHandler : next

    Order --> OrderState : state
    OrderState <|-- NewState
    OrderState <|-- ConfirmedState
    OrderState <|-- ReadyForPickupState
    OrderState <|-- ShippedState
    OrderState <|-- CompletedState
    OrderState <|-- CancelledState
    OrderState ..> EventBus : publish

    NotificationSender <|-- InAppNotifier
    NotificationSender <|-- EmailNotifier
    EventBus o-- NotificationSender : subscribers
    EventBus o-- BonusAccrualListener : subscribers
    InAppNotifier ..> Notification : creates
    BonusAccrualListener ..> BonusTransaction : creates

    PaymentGateway <|.. FakeBankAdapter
    FakeBankAdapter --> FakeBankClient : adapts

    CheckoutFacade ..> OrderBuilder
    CheckoutFacade ..> CheckoutHandler
    CheckoutFacade ..> PaymentGateway
    CheckoutFacade ..> EventBus
    CheckoutFacade ..> Order : creates

    style LoyaltySettings fill:#f8c8dc
    style EventBus fill:#f8c8dc
    style DiscountStrategy fill:#b6e3f4
    style RegularDiscount fill:#b6e3f4
    style SocialDiscount fill:#b6e3f4
    style PremiumDiscount fill:#b6e3f4
    style DeliveryStrategy fill:#b6e3f4
    style CourierDelivery fill:#b6e3f4
    style PickupDelivery fill:#b6e3f4
    style DiscountStrategyFactory fill:#c9a27e
    style DeliveryStrategyFactory fill:#c9a27e
    style OrderBuilder fill:#ffc078
    style OrderDraft fill:#ffc078
    style CheckoutHandler fill:#fff3a0
    style CartNotEmpty fill:#fff3a0
    style StockAvailable fill:#fff3a0
    style PrescriptionValid fill:#fff3a0
    style DeliveryAddressPresent fill:#fff3a0
    style BonusLimit fill:#fff3a0
    style OrderState fill:#d0bfff
    style NewState fill:#d0bfff
    style ConfirmedState fill:#d0bfff
    style ReadyForPickupState fill:#d0bfff
    style ShippedState fill:#d0bfff
    style CompletedState fill:#d0bfff
    style CancelledState fill:#d0bfff
    style BonusAccrualListener fill:#8ce99a
    style NotificationSender fill:#d8f5a2
    style InAppNotifier fill:#d8f5a2
    style EmailNotifier fill:#d8f5a2
    style PaymentGateway fill:#ced4da
    style FakeBankAdapter fill:#ced4da
    style FakeBankClient fill:#ced4da
    style CheckoutFacade fill:#ffa8a8
```

`NotificationSender` поєднує два патерни. Для `EventBus` це підписник (Observer), а метод `send()` — шаблонний метод (Template Method).

## 3. Діаграма послідовності: оформлення замовлення

```mermaid
sequenceDiagram
    actor Client as Клієнт
    participant View as OrderViewSet.checkout
    participant Facade as CheckoutFacade
    participant Builder as OrderBuilder
    participant Chain as CheckoutHandler (ланцюжок)
    participant Bank as FakeBankAdapter
    participant Bus as EventBus
    participant Senders as InAppNotifier / EmailNotifier

    Client->>View: POST /api/orders/checkout/
    View->>Facade: place_order(user, data)
    Facade->>Builder: from_cart().at_pharmacy().with_delivery()...build()
    Builder->>Builder: DiscountStrategyFactory.for_user()
    Builder->>Builder: DeliveryStrategyFactory.create()
    Builder-->>Facade: OrderDraft
    Facade->>Chain: handle(draft)
    Chain-->>Facade: OK або CheckoutError
    Facade->>Facade: створити Order, списати Stock і бонуси
    Facade->>Bank: pay(order)
    Bank-->>Facade: PaymentResult
    Facade->>Bus: publish(order_created)
    Bus->>Senders: send()
    Facade-->>View: Order (стан NewState)
    View-->>Client: 201 Created
```

## 4. Діаграма станів замовлення

```mermaid
stateDiagram-v2
    [*] --> new
    new --> confirmed : confirm
    new --> cancelled : cancel
    confirmed --> ready_for_pickup : mark_ready (самовивіз)
    confirmed --> shipped : ship (кур'єр)
    confirmed --> cancelled : cancel
    ready_for_pickup --> completed : complete
    ready_for_pickup --> cancelled : cancel
    shipped --> completed : complete
    completed --> [*]
    cancelled --> [*]
```
