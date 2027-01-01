# Griffins School Management

A responsive Next.js App Router school management system using TypeScript, Tailwind CSS, Prisma, PostgreSQL, protected server routes, and role-based access.

## Features and implementation status

- Landing page and database-backed email/password sign-in
- Role-specific dashboard shells
- PostgreSQL-backed student API for scoped listing, search, pagination, creation, editing, and deletion
- PostgreSQL-backed staff and class listing/creation
- Prisma schema for attendance, grades, fees, assignments, announcements, and messages
- Protected API routes and role checks

Attendance entry, grades/report cards, fee and payment workflows, assignments/submissions, announcements, and messaging are not yet implemented end to end. Some dashboard activity and announcement panels are still static examples.

## Local setup

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `AUTH_SECRET`, and `SEED_DEMO_PASSWORD` to local values. The seed password must be at least 12 characters.
3. Run:

```bash
npm install
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

Open `http://localhost:5500`.
Run the app with `npm run dev`; the VS Code Live Server extension serves static files and is not the Next.js application.

The seed creates local demo accounts (`admin@example.test`, `teacher@example.test`, `student@example.test`, and `parent@example.test`) with the password in `SEED_DEMO_PASSWORD`. The seed refuses to run in production. Do not use demo accounts or demo data for a live school.

The student API limits teachers to students in their form-teacher classes, parents to linked students, and students to their own record. Administrators can manage all student records.

## Scripts

- `npm run dev` – development server
- `npm run build` – production build
- `npm test` – focused Vitest tests
- `npm run db:migrate` – create/apply a development migration
- `npm run db:deploy` – apply migrations in deployment
- `npm run db:seed` – seed PostgreSQL

## Database

Prisma models cover users, roles, students, parents, staff, relationships, grade levels, classes, classrooms, enrollments, timetable entries, attendance, subjects, assessments, grades, assignments, submissions, fees, invoices, payments, announcements, and messages.

Use an Azure PostgreSQL Flexible Server connection string with the `?sslmode=require` parameter when deploying. Never commit `.env`.

## Azure deployment

The repository includes `Dockerfile`, `azure.yaml`, and `infra/main.bicep`.

The deployment uses Azure Container Apps HTTPS ingress to distribute requests across 1–3 replicas, a private VNet connection to Azure Database for PostgreSQL, and PostgreSQL's managed PgBouncer on port 6432. The database uses the General Purpose tier because managed PgBouncer is not supported on Burstable. Container Apps scales on HTTP concurrency; no separate HTTP load balancer is required.

Set these values in the active `azd` environment before provisioning:

- `AZURE_POSTGRES_PASSWORD` – a strong PostgreSQL administrator password (at least 12 characters).
- `AZURE_AUTH_SECRET` – a random secret of at least 32 characters, shared by every replica.

The Bicep parameter file reads these values and injects them as Container Apps secrets. `.azure/` is ignored by Git because it can contain local environment values. The app's `DATABASE_URL` is generated for private DNS, TLS, and PgBouncer; do not set it to the direct PostgreSQL port.

```bash
azd auth login
azd env new dev
azd env set AZURE_POSTGRES_PASSWORD "<strong-password>"
azd env set AZURE_AUTH_SECRET "<random-32-character-or-longer-secret>"
azd provision --preview
azd up
```

`azd up` builds the Docker image and deploys it to the Container App. The first provisioning step creates the Azure resources; preview it and review the General Purpose database and Container Apps networking costs before applying. For production authentication, replace the demo cookie in `src/lib/auth.ts` and `/api/auth/login` with Microsoft Entra External ID or NextAuth-compatible OIDC.

The Azure template is not yet production-ready: the app connects as the PostgreSQL administrator, and deployment does not run Prisma migrations. Apply migrations from a runner inside the private network and use a least-privilege app database role before storing real school records. No free-hosting configuration is included; the Azure resources described above are billable.

The Docker image uses Next.js standalone output and exposes port 3000. Container Apps probes `/api/health` and routes HTTPS traffic to that port.
