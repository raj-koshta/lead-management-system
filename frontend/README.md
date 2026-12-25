# Frontend — Lead Management System

The frontend is a **React 19** single-page application built with **Vite**. It provides the interface for login, dashboard summaries, lead management, and administrative screens. It communicates with the CodeIgniter 4 backend through REST APIs using Axios.

## Technology

- React 19 with functional components and Hooks.
- Vite for development and production builds.
- React Router for client-side navigation.
- Axios for HTTP requests.
- CSS for responsive styling and the project's glassmorphism visual direction.

## Responsibilities

- Render authentication and application screens.
- Display dashboard metrics and lead information.
- Support lead search, status filtering, and pagination.
- Provide lead creation and editing forms.
- Display lead details and follow-up history.
- Show administrative screens according to the signed-in user's role.
- Send requests to the backend; never connect directly to MySQL.

## Prerequisites

- Node.js version supported by the installed Vite release.
- npm.
- The CodeIgniter backend running locally.

## Installation

From the repository root:

```bash
cd frontend
npm install
```

Create `frontend/.env` and set the API base URL. Example:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

The variable name must match the one used by your API configuration (for example, `src/services/api.js`). Vite exposes `VITE_` variables to browser code, so do not put secrets in them.

## Run in development

```bash
npm run dev
```

Open the URL printed by Vite, commonly `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```

## Suggested source organization

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   ├── dashboard/
│   │   ├── leads/
│   │   └── layout/
│   ├── context/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── package.json
└── README.md
```

Adjust this tree to reflect the actual files in your repository.

## API and authentication

- Use Axios for backend requests.
- Send the JWT access token in the `Authorization: Bearer <token>` header when required.
- The refresh token should be managed by the backend through the agreed secure cookie flow. Frontend JavaScript cannot read an HttpOnly cookie.
- If refresh uses cookies, configure Axios with credentials (for example, `withCredentials: true`) and configure matching credentialed CORS on the backend.
- Handle expired sessions and authentication failures consistently.

Never store JWT signing secrets or database credentials in frontend environment variables. Any `VITE_` variable is bundled into client-side code and is public.

## Available scripts

Check `package.json` for the exact scripts. A standard Vite project commonly includes:

```bash
npm run dev
npm run build
npm run preview
```

## Development notes

- Backend authorization is authoritative. Hiding buttons or protecting React routes does not replace server-side role and ownership checks.
- Validate forms for usability, but always validate submitted data again on the backend.
- Keep API URLs and environment-specific configuration outside hard-coded source values.
