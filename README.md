# Lead Management System

A full-stack Lead Management System built with **React 19**, **CodeIgniter 4**, and **MySQL**. The application helps teams manage leads, track follow-ups, and review lead activity with role-based access for Admin and User accounts.

## Project overview

The project contains two independent applications:

- **Frontend:** React 19 + Vite. Provides the user interface and consumes backend REST APIs.
- **Backend:** CodeIgniter 4. Handles authentication, authorization, validation, business logic, and database access.
- **Database:** MySQL. Stores users, leads, statuses, lead updates, and refresh-token records.

The browser communicates with the backend; it never connects directly to MySQL.

## Main features

- JWT access-token authentication with rotating refresh tokens.
- Admin and User roles.
- Lead creation, listing, viewing, updating, and deletion.
- Lead ownership enforcement for regular users.
- Lead statuses and follow-up/activity history.
- Dashboard summaries, search, filtering, and pagination.
- Administrative user management and lead import/export, where implemented.

## Technology stack

| Layer             | Technology                                |
| ----------------- | ----------------------------------------- |
| Frontend          | React 19, Vite, JavaScript                |
| Routing           | React Router                              |
| API client        | Axios                                     |
| Backend           | PHP, CodeIgniter 4                        |
| Authentication    | JWT access tokens + opaque refresh tokens |
| Database          | MySQL                                     |
| Local environment | XAMPP                                     |
| Version control   | Git                                       |

## Repository structure

```text
lead-management-system/
├── frontend/       # React 19 application
├── backend/        # CodeIgniter 4 REST API
├── database/       # SQL export/scripts, if included
├── docs/           # API/project documentation, if included
└── README.md
```

## Prerequisites

- PHP version supported by the installed CodeIgniter 4 release (PHP 8.2+ for current CI4 releases).
- Composer.
- Node.js and npm.
- MySQL (XAMPP can provide MySQL and phpMyAdmin).
- Git.

Enable required PHP extensions, including `intl` and `mbstring`.

## Database setup

1. Start MySQL from XAMPP.
2. Open `http://localhost/phpmyadmin`.
3. Create a database, for example `lead_management`.
4. Copy `backend/.env.example` to `backend/.env`, configure the database, and set a random `JWT_SECRET` of at least 32 bytes. Keep `.env` private.
5. From the `backend` directory, run:

```bash
php spark migrate
```

Seed the initial statuses and sample accounts:

```bash
php spark db:seed LeadStatusSeeder
php spark db:seed UserSeeder
```

Alternatively, after creating `lead_management`, import `database/01_schema.sql` and then `database/02_seed_data.sql` from phpMyAdmin or MySQL CLI. The SQL seed is re-runnable and includes the migration history used by the application.

The sample accounts are `admin@example.com` / `Admin@123` and `user@example.com` / `User@123`. Replace these credentials before using the application outside local development.

The schema includes `users`, `lead_statuses`, `leads`, `lead_updates`, and `auth_refresh_tokens`. The authentication table stores only SHA-256 hashes of refresh tokens, not raw tokens or JWT access tokens.

## Run locally

### Backend

```bash
cd backend
composer install
php spark serve
```

The default local API address is usually `http://localhost:8080`.

### Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite usually serves the frontend at `http://localhost:5173`. Use the URL printed in the terminal if it differs.

Configure the frontend API base URL in `frontend/.env` using the variable name read by your API service. Example:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

The backend allows the frontend origin configured by `FRONTEND_ORIGIN` in `backend/.env` (default `http://localhost:5173`). If Vite uses another port, update that value.

## Environment and security

- Keep `.env` files out of Git; commit safe `.env.example` templates instead.
- Never expose the JWT signing secret in frontend code.
- Use HTTPS and secure HttpOnly cookies for refresh tokens in production.
- Configure CORS and CSRF protection correctly when refresh tokens are cookie-based.
- Enforce roles and lead ownership in the backend; frontend route guards are not security controls.

See [API endpoints](./docs/api-endpoints.md) for the implemented routes and access rules.

## More information

- [Frontend README](frontend/README.md)
- [Backend README](backend/README.md)