# Backend — Lead Management System API

The backend is a **CodeIgniter 4** REST API built with PHP. It handles authentication, authorization, validation, lead-management business logic, and communication with the MySQL database.

## Technology

- PHP with CodeIgniter 4.
- MySQL.
- Composer for PHP dependencies.
- JWT access tokens.
- Rotating opaque refresh tokens with server-side revocation.
- CodeIgniter migrations and seeders for database setup.

## Responsibilities

- Authenticate users and issue access/refresh tokens.
- Verify JWT signatures and claims on protected endpoints.
- Rotate refresh tokens and revoke them on refresh/logout.
- Enforce Admin/User role permissions.
- Enforce lead ownership for regular users.
- Validate incoming request data.
- Provide APIs for dashboard data, leads, follow-up history, and administrative functions.
- Access application data through CodeIgniter models and services.

## Prerequisites

- PHP version supported by the installed CodeIgniter 4 release (PHP 8.2+ for current CI4 releases).
- Composer.
- MySQL.
- Required PHP extensions, including `intl` and `mbstring`.

XAMPP is suitable for a local Windows development environment.

## Installation

From the repository root:

```bash
cd backend
composer install
```

If `.env` does not exist, copy the project template:

```bash
copy .env.example .env
```

On macOS/Linux:

```bash
cp .env.example .env
```

## Environment configuration

Update `backend/.env` with your local database settings and replace `JWT_SECRET` with at least 32 random bytes. See `.env.example` for all supported keys.

```ini
CI_ENVIRONMENT = development

database.default.hostname = localhost
database.default.database = lead_management
database.default.username = root
database.default.password =
database.default.DBDriver = MySQLi
database.default.port = 3306

app.baseURL = 'http://localhost:8080/'
appTimezone = 'Asia/Kolkata'

JWT_SECRET = 'replace-with-at-least-32-random-bytes'
JWT_ISSUER = 'http://localhost:8080'
JWT_AUDIENCE = 'lead-management-react'
JWT_ACCESS_TTL = 900
JWT_REFRESH_TTL = 604800
FRONTEND_ORIGIN = 'http://localhost:5173'
```

Use a strong randomly generated JWT secret and keep it private. Confirm that the key names match those read by your application's config/service classes. Never commit `.env`.

## Database setup

1. Start MySQL from XAMPP.
2. Create the database configured in `.env` (for example, `lead_management`).
3. Run migrations:

```bash
php spark migrate
```

4. Seed the starter statuses and local demo accounts:

```bash
php spark db:seed LeadStatusSeeder
php spark db:seed UserSeeder
```

Local login credentials: `admin@example.com` / `Admin@123` and `user@example.com` / `User@123`. Change them before using the system outside local development.

| Table                 | Purpose                                          |
| --------------------- | ------------------------------------------------ |
| `users`               | User accounts and roles                          |
| `lead_statuses`       | Available lead statuses                          |
| `leads`               | Lead records and ownership                       |
| `lead_updates`        | Follow-up notes and status history               |
| `auth_refresh_tokens` | Hashed refresh-token records and lifecycle state |

`auth_refresh_tokens.token_hash` stores the SHA-256 hash of the opaque refresh token. Never store the raw refresh token. JWT access tokens are verified cryptographically and are not stored in this table.

## Run the API

```bash
php spark serve
```

The default development address is usually `http://localhost:8080`. API routes are generally under `/api`; `app/Config/Routes.php` is the definitive source for registered endpoints. The endpoint list and permissions are also in [`docs/api-endpoints.md`](../docs/api-endpoints.md).

## Authentication design

1. The user submits login credentials.
2. The backend verifies the password hash.
3. The backend issues a short-lived JWT access token.
4. The backend generates a cryptographically random opaque refresh token.
5. Only the refresh token's SHA-256 hash is stored in `auth_refresh_tokens`.
6. The refresh token is delivered through a secure HttpOnly cookie.
7. On refresh, the backend validates the presented token, revokes the old token, and issues a replacement.
8. On logout, the refresh token is revoked.

JWT access-token claims should include issuer, audience, subject, issued-at, not-before, expiration, and a unique token identifier. Pin the expected signing algorithm and validate the signature and claims. JWT payloads are signed, not encrypted; do not put secrets in them.

## Security requirements

- Hash passwords using `password_hash()` and verify them using `password_verify()` (or the framework's supported equivalent).
- Validate all request data on the backend.
- Enforce role permissions and record ownership in protected API operations.
- Use CodeIgniter's database layer and parameterized queries.
- Prevent refresh-token reuse and revoke rotated tokens.
- Configure CORS for the exact frontend origin.
- For cookie-based refresh tokens, use HttpOnly, Secure over HTTPS, and an appropriate SameSite policy; implement CSRF protection for cookie-authenticated requests.
- Do not expose stack traces, secrets, or sensitive configuration in production.

## Useful commands

```bash
composer install
php spark migrate
php spark migrate:status
php spark serve
php spark test
```

Use commands supported by your installed CodeIgniter version and project configuration.

## Suggested backend organization

```text
backend/
├── app/
│   ├── Config/
│   ├── Controllers/Api/
│   ├── Database/
│   │   ├── Migrations/
│   │   └── Seeds/
│   ├── Filters/
│   ├── Models/
│   ├── Services/
│   └── Validation/
├── public/
├── tests/
├── writable/
├── .env.example
├── composer.json
└── README.md
```

Adjust this tree to match the actual repository structure.

## API documentation

Document implemented endpoints, request bodies, response formats, authentication requirements, and role restrictions in the root `docs/` directory or alongside the API. `app/Config/Routes.php` is the source of truth for routes currently registered.
