# ADNV Enterprises

ADNV Enterprises is a recruitment website with public job search and application
forms, candidate and employer portals, and an admin portal. The project is split
into a React/Vite frontend and an Express/TypeScript API.

## Project layout

- `Frontend/` — public website and candidate, employer, and admin portals.
- `Backend/` — REST API, Prisma schema and migrations, and private file storage.

For backend endpoint details and environment configuration, see
[Backend/README.md](./Backend/README.md).

## Prerequisites

- Node.js 20.19 or newer (Node.js 22 is recommended).
- npm.
- PostgreSQL for backend data. The backend documentation includes Supabase
  connection guidance.

## Local development

### Backend

In PowerShell:

```powershell
Set-Location .\Backend
npm ci
Copy-Item .env.example .env
```

Set the required local values in `Backend/.env`, including `DATABASE_URL` and a
`JWT_SECRET` of at least 32 characters. Keep `.env` private and out of Git.

Start the API:

```powershell
npm run dev
```

The health endpoint is `http://localhost:3000/health`. It checks that the HTTP
server responds, not that the database is available. See the backend README for
database setup and migration guidance.

### Frontend

In a second PowerShell window:

```powershell
Set-Location .\Frontend
npm ci
npm run dev
```

The frontend uses `http://localhost:3000/api/v1` by default during development.
If you need to change the API URL, set `VITE_API_BASE_URL`. Any `VITE_*` value is
included in the browser bundle and must not contain secrets.

## Production notes

- Build the frontend with `VITE_API_BASE_URL` set to the HTTPS API URL, such as
  `https://api.example.com/api/v1`. Production builds fail if this value is
  missing or not HTTPS. `Frontend/.env.example` is a placeholder, not a live URL.
- Configure the backend with `NODE_ENV=production`, an HTTPS `CORS_ORIGIN`, a
  strong `JWT_SECRET`, and a production `DATABASE_URL` with `sslmode=require` or
  stronger. Configure SMTP values together if email notifications are required.
- Set `RESUME_STORAGE_PATH` to private, persistent storage. The default local
  filesystem path is not durable on many hosting platforms.
- Set `TRUST_PROXY_HOPS` to match the trusted reverse-proxy chain. Rate limits
  use in-process memory by default; multi-instance deployments need shared
  gateway or rate-limit storage.
- Configure the frontend host for client-side route fallback and security
  headers. Keep production credentials in the hosting provider's secret store,
  never in source control or frontend variables.
- Review the deployment provider's database, storage, TLS, backups, and access
  control settings before accepting live traffic.
