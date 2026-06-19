# Eventure Backend (Express + MongoDB)

Roles: **admin**, **coordinator**, **student**.

- Admin has overall authority.
- Each **branch** has a **coordinator** who manages events and volunteers.
- **Payments** for an event are deposited into the coordinator's balance (mocked).
- **Coordinator** can add **results** and generate an **e-certificate (URL)** for winners.
- **Students** self-signup with email, can register for events (single or group), and view their registrations.
- **Admin & Coordinator** use static emails/passwords (seeded from `.env`).

## Quick Start

1. Copy `.env.example` to `.env` and edit values.
2. Install deps:

```bash
npm install
```

3. Seed admin/coordinators:

```bash
npm run seed
```

4. Run server:

```bash
npm run dev
```

## API Overview

### Auth
- `POST /api/auth/register` — student signup `{ name, email, password, branch }`
- `POST /api/auth/login` — login for all roles `{ email, password }` → `{ token }`

### Users (Admin)
- `POST /api/users/create-coordinator` — create coordinator `{ name, email, password, branch }` (admin only)
- `GET /api/users/me` — get my profile/balance

### Events
- `POST /api/events` — create event (admin or coordinator). Body: `{ title, description, branch, date, fee, maxTeamSize, coordinatorId? }`
- `GET /api/events` — list all events
- `GET /api/events/mine` — coordinator's events

### Registrations (Student)
- `POST /api/registrations/:eventId` — register (supports groups via `{ teamName, members: [string] }` and validates `maxTeamSize`)
- `GET /api/registrations/mine` — my registrations

### Payments (Mock)
- `POST /api/payments/pay/:registrationId` — marks registration paid, creates Payment, increments coordinator balance

### Results & Certificates
- `POST /api/results` — coordinator/admin add result `{ eventId, winnerUserId, position? }` (generates `certificateUrl`)
- `GET /api/results/event/:eventId` — list event results

## Notes

- JWT in `Authorization: Bearer <token>` header.
- Replace `certificateUrl` generation with real PDF later.
- Ready to deploy (Railway/Render) and connect to MongoDB (Atlas/local).
