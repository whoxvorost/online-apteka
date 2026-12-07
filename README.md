# Волошка — інтернет-аптека

Курсовий проєкт з дисципліни «Документування програмного забезпечення та шаблони проектування».
Варіант 5 «Інтернет-аптека». «Волошка» — веб-застосунок, що імітує роботу мережі інтернет-аптек: каталог медикаментів, кошик, замовлення з доставкою або самовивозом, рецепти, програма лояльності та сповіщення.

Автор: Волошин Назарій, група ІР-42.

## Стек

| Частина | Технології |
|---|---|
| Бекенд | Python 3.12+, Django 6, Django REST Framework, Simple JWT, django-filter |
| База даних | PostgreSQL 16 (Docker) |
| Фронтенд | React 19, Vite, React Router, Axios, Tailwind CSS 4, shadcn/ui (Radix), Motion, Lucide |
| Адмін-частина | Django admin + сторінки фармацевта й адміністратора у React |

## Можливості

**Гість:** каталог, пошук за назвою, категорією або виробником, фільтри (ціна, рецептурність, наявність, місто), наявність товару по аптеках.

**Клієнт:**
- кошик і оформлення замовлення: доставка кур'єром або самовивіз з обраної аптеки;
- оплата онлайн (імітація банку) або при отриманні;
- знижки за категорією клієнта (звичайний, соціальний, преміум) та акції;
- бонусна картка: нарахування відсотка від покупки, оплата частини замовлення бонусами;
- кабінет: історія замовлень, повторне замовлення, скасування, збережені рецепти, регулярні препарати з нагадуваннями, підписки «повідомити про наявність»;
- сповіщення в застосунку та на email: статус замовлення, бонуси, наявність, акції, нагадування, перевірка рецепта.

**Фармацевт:** перевірка рецептів (підтвердити або відхилити), обробка замовлень по статусах.

**Адміністратор:** усе, що може фармацевт, а також керування товарами й залишками по аптеках, налаштування програми лояльності, створення акцій з розсилкою клієнтам і статистика. Категорії, виробники, аптеки та користувачі — у Django admin.

## Архітектура

Бекенд побудований шарами: **views/serializers** (REST API) → **services** і класи патернів (бізнес-логіка) → **models** (ORM). Views лише приймають запит і віддають відповідь, уся логіка живе в сервісах.

```
backend/
  config/                 налаштування та головні маршрути
  apps/
    core/                 EventBus, права доступу, пагінація, команда seed
    accounts/             користувач, реєстрація, JWT
    catalog/              товари, аптеки, залишки, акції, ціни з акціями
    prescriptions/        рецепти та їх перевірка
    orders/               кошик, оформлення, стани замовлення, доставка
    loyalty/              налаштування лояльності, стратегії знижок, бонуси
    notifications/        сповіщення, підписки, нагадування
    payments/             платіжний шлюз та адаптер банку
frontend/
  src/
    api/                  axios-клієнт з JWT
    context/              авторизація, лічильники кошика й сповіщень
    components/           спільні компоненти, ui/ — базові компоненти shadcn/ui
    lib/                  утиліта cn для класів Tailwind
    pages/                сторінки клієнта, фармацевта, адміністратора
docs/
  diagrams.md             Use Case, діаграма класів, послідовності, станів
```

## GoF-патерни

| Патерн | Де | Призначення |
|---|---|---|
| Singleton | `loyalty/models.py` `LoyaltySettings.load()`, `core/events.py` `EventBus` | один запис налаштувань лояльності на систему, одна шина подій |
| Strategy | `loyalty/strategies.py` (`RegularDiscount`, `SocialDiscount`, `PremiumDiscount`), `orders/delivery.py` (`CourierDelivery`, `PickupDelivery`) | правила знижок, бонусів і вартості доставки залежно від категорії клієнта та способу отримання |
| Factory Method | `DiscountStrategyFactory.for_user()`, `DeliveryStrategyFactory.create()` | створення потрібної стратегії в одному місці |
| Builder | `orders/builder.py` `OrderBuilder` | покрокове складання замовлення з розрахунком сум |
| Chain of Responsibility | `orders/validation.py` (`CartNotEmpty` → `StockAvailable` → `PrescriptionValid` → `DeliveryAddressPresent` → `BonusLimit`) | перевірки перед оформленням, кожна в окремому класі |
| State | `orders/states.py` (`NewState`, `ConfirmedState`, `ReadyForPickupState`, `ShippedState`, `CompletedState`, `CancelledState`) | дозволені переходи статусів замовлення; скасування повертає товар і бонуси |
| Observer | `core/events.py` `EventBus`, підписники `InAppNotifier`, `EmailNotifier`, `loyalty/listeners.py` | події системи розходяться по сповіщеннях і нарахуванню бонусів без жорстких залежностей |
| Template Method | `notifications/senders.py` `NotificationSender.send()` | спільний алгоритм відправки, канали реалізують лише `deliver()` |
| Adapter | `payments/gateway.py` `FakeBankAdapter` | приводить API «банку» (сума в копійках, відповідь-словник) до інтерфейсу `PaymentGateway` |
| Facade | `orders/services.py` `CheckoutFacade` | один виклик для оформлення: перевірки, білдер, склад, бонуси, оплата, події |

Як вони працюють разом під час оформлення замовлення:
`CheckoutFacade` → `OrderBuilder` бере стратегії з фабрик і налаштування з `LoyaltySettings` → ланцюжок перевірок → списання залишків і бонусів → оплата через `FakeBankAdapter` → замовлення в стані `NewState` → `EventBus` публікує подію → `InAppNotifier` і `EmailNotifier` надсилають сповіщення. Коли замовлення переходить у `CompletedState`, слухач лояльності нараховує бонуси і публікує нову подію.

Також застосовано принципи SOLID (окремий клас на кожну перевірку, нова категорія клієнта = новий клас стратегії, сервіси залежать від абстракції `PaymentGateway`) і GRASP (Controller — views, Information Expert — моделі та стратегії, Low Coupling — EventBus, Polymorphism — стратегії й стани).

Діаграми: [docs/diagrams.md](docs/diagrams.md) — прецедентів, класів з GoF-патернами, послідовності, станів, архітектури та ER-діаграма бази даних.

## Запуск

Потрібно: Python 3.12+, Node.js 20+, Docker.

1. База даних:

```bash
cp .env.example .env
docker compose up -d
```

2. Бекенд:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed
python manage.py runserver
```

API: http://localhost:8000/api/, Django admin: http://localhost:8000/admin/

3. Фронтенд (в іншому терміналі):

```bash
cd frontend
npm install
npm run dev
```

Застосунок: http://localhost:5173/

4. Нагадування про регулярні препарати (у реальному розгортанні — через cron раз на день):

```bash
python manage.py send_reminders
```

5. Тести:

```bash
python manage.py test apps
```

### Демо-акаунти (створює `seed`)

| Логін | Пароль | Роль |
|---|---|---|
| admin | admin12345 | адміністратор (також Django admin) |
| pharmacist | pharm12345 | фармацевт |
| client | client12345 | клієнт, звичайна категорія |
| social | client12345 | клієнт, соціальна категорія |
| premium | client12345 | клієнт, преміум |

Email-сповіщення за замовчуванням виводяться в консоль сервера. Щоб надсилати справжні листи, у `.env` вкажіть `EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend` і параметри SMTP.

## Основні ендпоінти API

```
POST /api/auth/register/              реєстрація
POST /api/auth/token/                 вхід (JWT)
GET  /api/auth/me/                    профіль
GET  /api/products/                   каталог з фільтрами та пошуком
GET  /api/products/{id}/?city=        товар з наявністю по аптеках
GET  /api/pharmacies/                 аптеки
GET  /api/promotions/active/          активні акції
GET  /api/cart/                       кошик
POST /api/cart/items/                 додати в кошик
POST /api/orders/checkout/?preview=1  розрахунок замовлення
POST /api/orders/checkout/            оформлення
POST /api/orders/{id}/repeat/         повторити замовлення
POST /api/orders/{id}/cancel/         скасувати
GET  /api/prescriptions/              мої рецепти
GET  /api/notifications/              сповіщення
GET  /api/loyalty/me/                 бонусна картка
GET  /api/staff/orders/               замовлення (фармацевт)
POST /api/staff/orders/{id}/transition/
POST /api/staff/prescriptions/{id}/approve/
GET  /api/admin/products/             товари (зокрема неактивні) із залишками
PUT  /api/admin/products/{id}/stock/   оновити залишки по аптеках
PUT  /api/admin/loyalty/              налаштування лояльності
POST /api/admin/promotions/           нова акція з розсилкою
GET  /api/admin/stats/                статистика
```

## Інтерфейс

Логотип — квітка волошки з аптечним хрестиком у центрі (`frontend/src/components/Logo.jsx`, `frontend/public/favicon.svg`).
Палітра: `#D9E7E8` (світлий), `#528A9A` (основний бірюзовий), `#25252B` (темний). Кольори задані CSS-змінними в `frontend/src/index.css`.
Зображення товарів малюються як SVG-упаковки (`ProductArt`) з кольором за категорією. Якщо на сторінці «Товари» завантажити фото, показується воно.
