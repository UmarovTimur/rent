# Project overview

**rent** — a Telegram Mini App for renting camping / tourist gear in Tashkent (public site: rentent.uz).
A customer picks rental dates, browses what is available for them, builds a basket, and places an order from inside Telegram; the bot then walks them through prepayment, and staff manage the order lifecycle from the bot and an admin panel.

> History: the codebase started as a food-ordering app ("ShawaBear"). Some legacy names survive (DB called `rent`, `CLAUDE.md` intro). The live domain is rentals.

Related docs: `README.md` (quick start), `DEPLOYMENT.md` (prod topology, secrets, backups), `CLAUDE.md` (contributor/AI map).

## Components

| Component | Path | Role |
|---|---|---|
| Mini App | `frontend/` | React 19 + TS + Vite + Chakra UI v3 + framer-motion; runs inside Telegram |
| API + admin | `backend/` | FastAPI, SQLAlchemy 2 async, Alembic (57 migrations), SQLAdmin at `/admin`, Celery |
| Bot | `bot/` | Aiogram 3, long polling; registration, receipts, admin callbacks, notifications |
| Landing | `landing/` | Static marketing page (ru/uz) served at `/` |
| Infra | `docker-compose.yml`, `deploy/` | Compose stack, nginx configs, prod compose, DB backup/restore scripts |
| Data | Postgres 15, Redis 7 | Redis is the Celery broker |

## Request topology

```
Telegram ─► host nginx (TLS, rentent.uz, Cloudflare origin cert)
              └► 127.0.0.1:5173  compose `nginx` container
                    /          → landing (static)
                    /app/      → frontend (Vite dev server)
                    /api /media /admin → backend :8000
Bot ⇄ backend over HTTP (BACKEND_HOST); backend → bot via internal token for notifications
```

Standalone landing only: `deploy/nginx.landing.conf` (see its header for the `docker run` line).

## Domain model (`backend/src/clients/database/models/`)

- **User** — Telegram id (BIGINT), language (ru/uz), `is_admin`, `is_banned`, `coins` (bonus balance).
- **Category**, **Product** — catalogue. Add-ons are hidden Products linked to a parent via **ProductAddonLink** (priced `per_day` or `flat`).
- **ProductRental / ProductRentalSlot** — per-product rental settings (stock, slot length, min/max slots, buffers) and reserved slots; drives availability.
- **Basket / BasketItem** — server-side cart with rental start/end per item; add-ons are child items.
- **Order / OrderItem** — placed order. Status: `created → in_progress → taken → returned → completed`, plus `paused` and `canceled`. `created` carries a payment hold.
- **Promo** — banners on the main page. **AdminUser** — credentials for the admin panel / calendar login.

## Key business rules

- **Half-day billing** (`services/rental_pricing.py` ⇄ `frontend/src/utils/rental.ts`, must stay in sync, pinned by tests): billed in half-day steps, minimum one day, fixed Tashkent time (UTC+5), evening pickup from 17:00 is free (billing starts next day), small return leniency. Constants come from `BillingSettings` (`BILLING_*`).
- **Past dates**: backend rejects a rental start older than now − 1h; the Mini App mirrors it (`isRentalStartExpired`) and shows an alert on checkout instead of submitting.
- **Availability**: checked per slot against `ProductRentalSlot`; the main list dims unavailable products for the chosen dates.
- **Payment flow**: order is created → client gets card details in the bot (`DEPOSIT_PERCENT` prepayment) → sends a receipt photo → admin approves/rejects in the admin chat → status changes notify the client. Unpaid orders hold the slot for `payment_hold_minutes` (10); `tasks/payment_holds.py` cancels expired holds only if the slot was taken by someone else.
- **Bonus points**: earned on handover, redeemable on the next order as a discount (capped by balance, computed server-side).
- **Bans**: admins can ban/unban users; banned users are blocked in the app and bot.

## Backend (`backend/src/`)

Layered + dependency-injected (`container.py`): router (`server/routers/v1/*_router.py`) → service (`services/<domain>/{interface,service,schemas}.py`) → ORM.
Also: `admin/` (SQLAdmin views, photo upload, calendar link), `services/telegram_auth.py` + `jwt_service.py` (WebApp init-data → JWT), `admin_auth.py` + `login_ratelimit.py` (session login for `/admin` and `/app/admin`), `bot_notification.py`, `calendar_sync.py`.

**Celery** (`celery_app.py`, beat): payment-hold reconciliation, pickup/return reminders (`tasks/reminders.py`), every 1–5 minutes.

**Google Calendar sync** (optional): confirmed orders (`in_progress`/`taken`) become events on a shared calendar via a service account. Enabled by `GOOGLE_CALENDAR_ID` + service-account JSON; see `DEPLOYMENT.md`. Calls go through a retrying, per-call-`httplib2` wrapper because the client is not thread-safe.

## Bot (`bot/src/`)

`app.py` builds the Dispatcher; routers: `registration` (FSM, first in order), `message_handlers` (menu, receipts, client order status), `admin_callbacks` (confirm/reject/status buttons, `/admin_calendar` WebApp button). `middlewares.py` implements maintenance mode (`APP_STATE=dev` answers "temporarily unavailable"). `i18n.py` holds ru/uz strings.

## Mini App (`frontend/src/`)

- Bottom-nav shell (`App.tsx`, `components/BottomNav.tsx`): tabs **Home / Basket / Profile**; the product page is a full-screen overlay (`mainList/MainList.tsx`); checkout is a page within the basket tab.
- `api/` one service per backend domain; `contexts/` Basket, Order, TripDates, User, Drawer; `i18n/` ru/uz translations; `assets/admin` rental calendar for staff (`AdminApp.tsx`).
- Telegram integration: `hooks/useTelegramSafeArea.ts` and `utils/insets.ts` (safe-area / fullscreen insets), `hooks/useCloseOnBack.ts` (BackButton closes the product overlay), `hooks/useKeyboardOpen.ts` (hides the nav while typing). `?insets=1` shows the `InsetDebug` panel.
- Known limitation: on Telegram Android 9.x a Mini App launched fullscreen shows "Close" rather than a Back arrow; the app calls `exitFullscreen()` at startup, which some launch modes ignore.

## Configuration

All settings come from a root `.env` (see `.env.example`): `DB_*`, `REDIS_*`, `BOT_TOKEN`, `BACKEND_HOST`, `JWT_SECRET`, `ADMIN_*`, `INTERNAL_API_TOKEN`, `PAYMENT_CARD_NUMBER`, `DEPOSIT_PERCENT`, `BILLING_*`, `GOOGLE_CALENDAR_*`, `APP_STATE`, `FRONTEND_URL`, `VITE_API_BASE_URL`. Never commit or paste it: it holds live secrets.

## Running

```bash
docker compose up --build       # frontend, backend, bot, db, redis, adminer, nginx
cd frontend && npm test         # rental billing tests (vitest)
```

Migrations run on backend start (`alembic upgrade head`). CI (`.github/workflows/ci.yml`) does lint/build/syntax checks; deploy builds images to GHCR and SSH-deploys with `deploy/backend/docker-compose.prod.yml`.
