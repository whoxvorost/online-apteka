# Інтернет-аптека

Курсовий проєкт з дисципліни «Документування програмного забезпечення та шаблони проектування».

Стек: Django REST Framework, PostgreSQL, React.

## Запуск

Потрібно: Python 3.12+, Docker.

```bash
cp .env.example .env
docker compose up -d

cd backend
python -m venv .venv
.venv\Scripts\activate        # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Адмінка: http://localhost:8000/admin/
