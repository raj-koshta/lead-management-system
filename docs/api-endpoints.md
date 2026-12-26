# Lead Management API

Base URL for local development: `http://localhost:8080/api`. JSON responses use `{ "status": true|false, "message": "...", "data": ... }`. Protected endpoints require `Authorization: Bearer <access-token>`. Refresh tokens are held in an HttpOnly cookie and never returned in JSON.

## Authentication

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | Public | Validate credentials and issue an access token plus refresh cookie |
| `POST` | `/auth/refresh` | Refresh cookie | Rotate the refresh token and issue a new access token |
| `GET` | `/auth/me` | Authenticated | Return the current authenticated user |
| `POST` | `/auth/logout` | Authenticated | Revoke the refresh token and clear its cookie |

Login body:

```json
{ "email": "admin@example.com", "password": "Admin@123" }
```

## Leads and dashboard

All lead routes are authenticated. Admins can access every lead. Users can only access leads they created; inaccessible IDs return `404`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/dashboard/summary` | Visible lead total, counts by status, upcoming follow-ups, recent leads |
| `GET` | `/leads` | Search/filter/paginate visible leads |
| `POST` | `/leads` | Create a lead; `created_by` comes from the access token |
| `GET` | `/leads/{id}` | Read a permitted lead |
| `PUT` / `PATCH` | `/leads/{id}` | Update a permitted lead |
| `DELETE` | `/leads/{id}` | Delete a permitted lead and its history |
| `GET` | `/leads/{id}/updates` | Read immutable follow-up history |
| `POST` | `/leads/{id}/updates` | Append a follow-up and update current status |

Lead creation writes an initial, immutable history entry containing its starting status in the same transaction. Changing a lead's status through `PUT`/`PATCH /leads/{id}` also appends a status-change entry atomically with the lead update. If an older lead has no history yet, its first edit records the prior status as a baseline and the new status when changed; if the status is unchanged, it records the current status as the baseline.

Lead-list query parameters: `search`, `status_id`, `page`, and `per_page` (maximum 100). The response includes `pagination.current_page`, `per_page`, `total_records`, and `total_pages`. Search, owner scoping, and status filters are applied before counts and pagination.

Lead body:

```json
{ "name": "Raj Kumar", "country_code": "+91", "phone": "9876543210", "status_id": 1 }
```

Follow-up body:

```json
{ "status_id": 2, "message": "Discussed requirements", "next_interaction_date": "2026-12-31" }
```

## Admin-only routes

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` / `POST` | `/users` | List users / create an account |
| `GET` | `/users/{id}` | Read a user |
| `PUT` / `PATCH` | `/users/{id}` | Update user name, email, role, and optional password |
| `PATCH` | `/users/{id}/activation` | Set `{ "is_active": true }` or `false` |
| `POST` | `/statuses` | Add a status |
| `PUT` / `PATCH` | `/statuses/{id}` | Rename a status |
| `PATCH` | `/statuses/{id}/activation` | Set `{ "active": true }` or `false` |
| `POST` | `/leads/import` | Import CSV with `name,country_code,phone,status` headers; country codes may be `91` or `+91` |
| `GET` | `/leads/export` | Export CSV with `+`-prefixed country codes while respecting `search` and `status_id` filters |

All admin-only actions are protected by a backend role filter. A user cannot gain permissions by modifying frontend state or request fields.
