# Store Rating Platform — FullStack Intern Coding Challenge

A full-stack web app where users rate stores (1-5), with three roles:
**System Administrator**, **Normal User**, **Store Owner**.

## Tech Stack
- Backend: Express.js + PostgreSQL (Sequelize ORM) + JWT auth
- Frontend: React (Vite) + Tailwind CSS + React Router + Axios

## Project Structure
```
store-rating-app/
├── backend/     # Express API
└── frontend/    # React app
```

## 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:
```
DB_NAME=store_rating_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=127.0.0.1
DB_PORT=5432
JWT_SECRET=some_long_random_string
```

Create the database (run once):
```bash
# in psql, or any PG client
CREATE DATABASE store_rating_db;
```

Start the server (auto-creates tables via `sequelize.sync()`):
```bash
npm run dev
```

Seed a default admin account:
```bash
npm run seed
# email: admin@storerating.com
# password: Admin@1234
```

Backend runs on `http://localhost:5000`. Health check: `GET /api/health`.

## 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Roles & Flow

- **Sign up** (`/signup`) → creates a **Normal User** account automatically.
- **Log in** (`/login`) → redirects based on role:
  - `admin` → `/admin` (dashboard, manage users & stores)
  - `user` → `/stores` (browse/search stores, submit/edit rating)
  - `store_owner` → `/store-owner` (avg rating + list of raters)
- Admin creates `store_owner` users first (via Add User), then creates a
  Store and links it to that owner's user ID (via Add Store → "Owner user ID").

## Validation Rules (enforced both frontend & backend)
- Name: 20-60 characters
- Address: max 400 characters
- Password: 8-16 chars, ≥1 uppercase, ≥1 special character
- Email: standard format

## API Overview

| Method | Route | Role |
|---|---|---|
| POST | /api/auth/signup | Public |
| POST | /api/auth/login | Public |
| PUT | /api/auth/update-password | Any logged-in user |
| GET | /api/admin/dashboard | Admin |
| POST/GET | /api/admin/users | Admin |
| GET | /api/admin/users/:id | Admin |
| POST/GET | /api/admin/stores | Admin |
| GET | /api/user/stores | Normal User |
| POST | /api/user/stores/:storeId/rating | Normal User |
| GET | /api/store-owner/dashboard | Store Owner |

## Notes
- Passwords hashed with bcrypt.
- `sequelize.sync()` is used for simplicity — swap for migrations in real production.
- One rating per user per store (unique constraint), submitting again updates it (upsert).
