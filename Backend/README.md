# ADNV Backend

This is the separate Express and TypeScript API project. The frontend remains in
`../Frontend`.

## Local setup

1. Install Node.js 20.19 or newer (Node.js 22 is recommended for Prisma 7).
2. From this folder, run `npm install` to install the backend dependencies.
3. Add your Supabase connection string(s) to `.env`. Keep this file local and
    private. Use `DATABASE_URL` for the application; set `DIRECT_URL` for Prisma
    CLI commands when using a separate direct connection. If using a single
    direct connection, `DATABASE_URL` is used for both.
4. Run `npm run dev` to start the API in development mode.
5. Open `http://localhost:3000/health`. A response of `{"status":"ok"}` confirms
   the HTTP server is running; it does not test the database.

## Production security configuration

- Set `NODE_ENV=production`, `CORS_ORIGIN` to the exact HTTPS frontend origin,
  `DATABASE_URL` with `sslmode=require` or stronger, and `RESUME_STORAGE_PATH`
  to a private persistent mount. For verified Supabase TLS, also set
  `DATABASE_CA_CERT_BASE64` to the base64-encoded Supabase CA certificate.
  Production startup rejects missing CORS and resume-storage configuration.
- Set `TRUST_PROXY_HOPS` to the exact number of trusted reverse proxies in front
  of the API (leave at `0` when the API is directly exposed). This setting is
  used for client-IP rate limits; do not trust arbitrary forwarded headers.
- Configure the frontend build with `VITE_API_BASE_URL` pointing to the HTTPS API.
  Production frontend builds fail when the URL is missing or not HTTPS.
- The API applies Helmet security headers, a general API rate limit, stricter
  authentication limits, and public-form submission limits. In a multi-instance
  deployment, also configure shared rate limiting at the gateway or use a shared
  rate-limit store; the in-process limiter is per instance.
- SMTP submission requires TLS. Configure all SMTP settings together and use
  `EMAIL_FROM=adnventerprises@gmail.com` only when that address is authorized for
  the configured SMTP account.

## Available scripts

- `npm run dev` starts the TypeScript server with file watching.
- `npm run build` compiles TypeScript into `dist`.
- `npm start` starts the compiled server.
- `npm run typecheck` runs TypeScript checks without emitting files.
- `npm run db:generate` generates the Prisma client.
- `npm run db:test` runs a safe `SELECT 1` connectivity check without showing the
  connection string.
- `npm run db:migrate` applies a Prisma development migration. Do not run this
  until the schema, database connection, and migration have been reviewed and
  approved.

For Supabase, use the connection string supplied by the Supabase dashboard and
retain its SSL setting (typically `sslmode=require`). To verify the server
certificate, download the CA certificate from **Database Settings → SSL
Configuration**, base64-encode it, and set `DATABASE_CA_CERT_BASE64`. The runtime
uses that CA while verifying the certificate and hostname. A persistent backend
can use a direct or session-pooled connection as appropriate; avoid a
transaction pooler URL for Prisma migration commands.

## Admin job endpoints

The `/api/v1/admin/jobs` endpoints require an admin Bearer token:

- `GET /api/v1/admin/jobs` lists jobs and supports title, keyword, industry,
  status, employment type, location, posted-date, and sort filters.
- `GET /api/v1/admin/jobs/stats` returns job counts by key status.
- `GET /api/v1/admin/jobs/employers` lists active employers for job assignment.
- `POST /api/v1/admin/jobs` creates a draft or submits a job for review.
- `GET /api/v1/admin/jobs/:id` returns job details for editing.
- `PUT /api/v1/admin/jobs/:id` updates job details.
- `PATCH /api/v1/admin/jobs/:id/status` updates a job's status.

The existing `jobs` table stores postings and requires an associated active
`employer_profiles` record. These endpoints use the existing Prisma schema and
initial migration; no additional table is required.

## Employer registration and administration

- `POST /api/v1/public/employers/register` creates an employer account and a
  `PENDING_VERIFICATION` employer profile. The profile must be activated before
  it can be selected when creating a job.
- `GET /api/v1/admin/employers` lists employer profiles and
  `GET /api/v1/admin/employers/stats` returns employer counts. Both endpoints
  require an admin Bearer token.
- `PATCH /api/v1/admin/employers/:id/status` updates an employer profile status
  and also requires an admin Bearer token.

## Candidate registration and administration

- `POST /api/v1/public/candidates/register` creates a candidate account, profile,
  and initial education record with `PENDING_VERIFICATION` status.
- `POST /api/v1/public/auth/candidate/login` authenticates a candidate account
  and returns a one-hour Bearer token.
- `GET /api/v1/candidate/dashboard` requires a candidate Bearer token and returns
  the signed-in candidate's profile status, application/saved-job counts, and
  latest applications.
- `GET` and `PUT /api/v1/candidate/profile` read and update the signed-in
  candidate's profile, education, experience, skills, and private resume.
- `GET` and `PUT /api/v1/candidate/settings` read and persist the candidate's
  notification, job-alert, and privacy preferences.
- `GET /api/v1/candidate/applications` lists applications linked to the signed-in
  candidate and supports newest/oldest sorting.
- `GET /api/v1/admin/candidates` lists candidate profiles and supports name,
  email, skills, qualification, industry, experience, location, status, and sort
  filters.
- `GET /api/v1/admin/candidates/stats` returns totals, active and pending counts,
  and registrations from the last 30 days.
- `GET /api/v1/admin/candidates/:id` returns a candidate profile.
- `PATCH /api/v1/admin/candidates/:id/status` updates a candidate status.

All `/api/v1/admin/candidates` endpoints require an admin Bearer token. Candidate
profiles, education, experience, and settings use the existing Prisma schema and
migration.

## Public job search and applications

- `GET /api/v1/public/jobs` returns only active jobs whose application deadlines have
  not passed. It supports keyword, location, industry, employment type, experience,
  qualification, sorting, and pagination filters.
- `GET /api/v1/public/jobs/:id` returns a currently available job.
- `POST /api/v1/public/jobs/:id/applications` validates the application and consent,
  stores its PDF/DOCX resume privately, and creates a `job_applications` record.
  Applications submitted with a candidate Bearer token are linked to that profile;
  guest applications remain unlinked. After the record is saved, the backend sends
  the application and resume to the job's `applicationEmail` address, falling back
  to the employer account email, a separate admin copy to
  `ADMIN_APPLICATION_NOTIFICATION_EMAIL`, and a confirmation to the candidate email
  entered in the form.
- Application email delivery uses SMTP configured with `SMTP_HOST`, `SMTP_PORT`,
  `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `EMAIL_FROM`. The admin recipient
  defaults to `adnventerprises@gmail.com` and can be overridden with
  `ADMIN_APPLICATION_NOTIFICATION_EMAIL`. Configure SMTP values together in the
  backend environment; do not commit credentials. With no SMTP configuration, the
  application is still saved and the API reports email delivery as `not_configured`.
  If delivery fails, the application remains saved and the API reports the outcome;
  transient SMTP failures are retried up to three times and final failures are logged
  for operational follow-up.
- For the selected Gmail SMTP setup, use `SMTP_HOST=smtp.gmail.com`,
  `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER=adnventerprises@gmail.com`,
  and `EMAIL_FROM=adnventerprises@gmail.com`. `SMTP_PASSWORD` must be a Google
  App Password generated for an account with 2-Step Verification enabled; do not
  use the normal Google account password.
- `GET /api/v1/candidate/saved-jobs` and its `POST /:id` and `DELETE /:id`
  operations require a candidate Bearer token and use the existing `saved_jobs` table.
- Admins can download a submitted resume from
  `GET /api/v1/admin/applications/:id/resume`; this endpoint requires an admin token.

Resume files are stored outside the public web root at `RESUME_STORAGE_PATH`
(default `./storage/resumes`). The directory must be on persistent private storage in
production; the default local filesystem path is intended for local development and
must not be treated as durable storage for a deployed multi-instance service.

## Employer job posting

- Employers register through `POST /api/v1/public/employers/register`; an
  administrator must activate the employer profile before sign-in or job posting.
- `POST /api/v1/public/auth/employer/login` returns an employer Bearer token only
  for an active employer account.
- `GET /api/v1/employer/jobs` lists the authenticated employer's postings.
- `POST /api/v1/employer/jobs` saves a draft or submits a job for review. The
  employer profile is derived from the token; the client cannot post for another
  company. Submitted jobs remain pending until an administrator activates them.

## Employer hiring requirements

- `GET /api/v1/employer/requirements/context` returns the signed-in active
  employer's company details for the requirement form.
- `GET /api/v1/employer/requirements` lists requirements belonging to that
  employer. `POST /api/v1/employer/requirements` submits a requirement for review;
  company identity is taken from the authenticated profile.
- `GET /api/v1/admin/requirements` lists requirements and supports company, job,
  industry, employment type, priority, status, location, and sort filters.
- `GET /api/v1/admin/requirements/stats` returns total, pending, in-progress, and
  completed counts. `GET /:id` returns a requirement, and `PATCH /:id/status`
  updates its recruitment status.
- Employer endpoints require an active employer Bearer token. Admin endpoints
  require an admin Bearer token. These operations use the existing
  `employer_requirements` table; no schema migration is required.
- Employer form drafts are kept in the current browser session; submitted
  requirements are stored in the database with `SUBMITTED` status.
- `POST /api/v1/public/hiring-requests` accepts validated submissions from the
  public For Employers form and stores them in `public_hiring_requests` with
  `SUBMITTED` status. These records are included in the admin requirements list,
  statistics, details, and status updates alongside employer-portal submissions.
  After saving, the backend sends the full requirement to
  `ADMIN_HIRING_NOTIFICATION_EMAIL` and a confirmation to the submitted official
  email address. The admin recipient defaults to `adnventerprises@gmail.com`.
  Both messages use the shared SMTP settings documented above. If SMTP is missing
  or a delivery fails, the saved request remains intact and the API returns each
  email's delivery status.

## Contact enquiries

- `POST /api/v1/public/enquiries` validates and stores a website contact enquiry
  with `NEW` status in the existing `contact_enquiries` table.
- Admins can use `GET /api/v1/admin/enquiries` to list and filter enquiries,
  `GET /stats` for counts, and `GET /:id` for details.
- `PATCH /api/v1/admin/enquiries/:id` updates the enquiry status and/or internal
  notes. All admin enquiry endpoints require an admin Bearer token.
- Response notes are stored for staff reference; sending an email reply requires
  configuring an email provider and is not performed by these endpoints.

## Admin reports and analytics

- `GET /api/v1/admin/reports?dateFrom=YYYY-MM-DD&dateTo=YYYY-MM-DD` returns
  aggregate totals, chart series, and industry/location filter options. Optional
  `industry` and `location` query parameters further filter records where those
  fields exist. The date range is inclusive and interpreted as UTC calendar days.
- The endpoint requires an admin Bearer token and reads the existing candidate,
  employer, job, application, hiring requirement, and contact enquiry tables. It
  returns aggregate data only, not candidate or employer contact details.
- Enquiry totals can be filtered by date only because enquiries do not have
  industry or location fields. This integration uses the existing schema and
  requires no database migration.

## Admin dashboard

- `GET /api/v1/admin/dashboard` returns all-time candidate, employer, application,
  and enquiry totals; active, unexpired job postings; and pending hiring
  requirements. Pending requirements include `SUBMITTED` and `PENDING_REVIEW`
  records from both employer and public hiring forms.
- The endpoint also returns pipeline counts, the eight newest registrations and
  submissions, and backend/database status. Recent activity is based on record
  creation timestamps; status-change audit history is not currently recorded.
- The dashboard endpoint requires an admin Bearer token. Database status is
  reported as connected only after its dashboard queries succeed. Active jobs
  are records with `ACTIVE` status and an application deadline on or after the
  current UTC date. No database migration is required.

## Admin account settings

- `GET /api/v1/admin/settings` loads the signed-in administrator's profile,
  notification preferences, and dashboard preferences. `PUT /api/v1/admin/settings`
  saves notification and dashboard preferences; `PUT /profile` updates the
  administrator's name, mobile, designation, and department.
- `POST /api/v1/admin/settings/password` changes the password after verifying the
  current password. New admin access tokens are bound to the current password
  hash, so changing a password invalidates those tokens and requires sign-in again.
- `GET`, `PUT`, and `DELETE /api/v1/admin/settings/profile/photo` manage the
  private profile photo. Photos are stored under
  `RESUME_STORAGE_PATH/admin-profile-photos`; configure persistent private storage
  for production deployments. No schema migration is required.
- Every settings endpoint requires an admin Bearer token. The profile email is
  read-only until an email-verification provider is configured. Notification
  preferences are saved, but actual in-app, email, and SMS delivery requires a
  notification feed and/or configured delivery providers. Two-factor
  authentication is not enabled.
