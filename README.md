# Учёт внутренних заявок

Небольшое fullstack-приложение для учёта внутренних заявок: FastAPI + React (TypeScript) + SQLite.

## Возможности

- Создание заявок и просмотр списка.
- Фильтрация по статусу и приоритету.
- Поиск по названию и описанию.
- Сортировка по дате создания и приоритету.
- Изменение статуса прямо из списка.
- Удаление заявки (только администратором).
- Пагинация.

Поиск, фильтрация, сортировка и пагинация выполняются на стороне backend.

### Бизнес-правила

- Администратор входит по дефолтным кредам `admin:admin` и нужен только для удаления заявок.
- Заявку в статусе `done` нельзя изменить или удалить.
- Перевести заявку из `done` в другой статус нельзя.
- При нарушении правила API возвращает осмысленный HTTP-код и понятное сообщение.

## Структура

```
backend/   FastAPI, SQLAlchemy, SQLite
frontend/  React + TypeScript (Vite)
```

## Запуск backend

```bash
cd backend
python -m venv .venv
source .venv/Scripts/activate      # Windows (Git Bash); на Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API поднимется на `http://localhost:8000`, документация — на `http://localhost:8000/docs`.

Настройки можно переопределить переменными окружения (префикс `APP_`), например `APP_ADMIN_PASSWORD`, `APP_SECRET_KEY`, `APP_DATABASE_URL`.

## Запуск frontend

```bash
cd frontend
npm install
npm run dev
```

Приложение откроется на `http://localhost:5173`. Адрес API задаётся переменной `VITE_API_URL` (см. `.env.example`), по умолчанию `http://localhost:8000`.

## API

| Метод  | Путь              | Назначение                                  |
| ------ | ----------------- | ------------------------------------------- |
| GET    | `/tickets`        | список с поиском, фильтрами, сортировкой, пагинацией |
| POST   | `/tickets`        | создание заявки                             |
| PATCH  | `/tickets/{id}`   | изменение статуса                           |
| DELETE | `/tickets/{id}`   | удаление (требует токен администратора)     |
| POST   | `/auth/login`     | вход администратора, выдаёт JWT             |

Параметры `GET /tickets`: `search`, `status`, `priority`, `sort` (`created_at` \| `priority`), `order` (`asc` \| `desc`), `page`, `page_size`.
