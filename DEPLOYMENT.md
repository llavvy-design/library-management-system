# Deployment Guide

## 1. Project overview

The Reading Room is deployed as a separate frontend and backend.

| Component | Hosting provider | Project/service | Live URL |
|---|---|---|---|
| Frontend | Vercel | `the-reading-room` | https://the-reading-room-pi.vercel.app |
| Backend API | Render | `reading-room-api` | https://reading-room-api-u23p.onrender.com |
| Database | Neon | PostgreSQL | Managed through the Neon project |

GitHub repository: https://github.com/llavvy-design/library-management-system

Both hosting projects are connected to the repository's `main` branch.

## 2. Deployment architecture

- The React application is built with Vite and hosted by Vercel.
- The NestJS REST API is hosted by Render.
- PostgreSQL is hosted by Neon.
- Prisma ORM manages database access and schema migrations.
- The frontend communicates with the backend through `VITE_API_URL`.

The frontend and backend are deployed independently, although they are maintained in the same GitHub repository.

## 3. Backend deployment on Render

### 3.1 Service configuration

| Setting | Value |
|---|---|
| Service name | `reading-room-api` |
| Repository | `llavvy-design/library-management-system` |
| Branch | `main` |
| Root directory | `api` |
| Region | Frankfurt (EU Central) |
| Plan | Free |
| Runtime | Node.js |

### 3.2 Build command

The Render build command is:

```bash
npm ci && npx prisma generate --config prisma7.config.ts && npx prisma migrate deploy --config prisma7.config.ts && npm run build
```

This installs dependencies, generates Prisma Client, applies pending committed migrations, and builds the NestJS application.

The project uses `api/prisma7.config.ts` for Prisma configuration. The command must reference that exact filename.

### 3.3 Start command

```bash
npm run start:prod
```

This starts the compiled NestJS application.

### 3.4 Backend environment variables

The following variables are configured in the Render service dashboard:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon pooled PostgreSQL connection string used by the running application |
| `DATABASE_URL_UNPOOLED` | Neon unpooled connection string used by Prisma CLI operations, including migrations |
| `JWT_SECRET` | Secret used to sign and verify authentication tokens |

Actual values are stored in Render and must not be committed to GitHub or copied into this document.

Render supplies the `PORT` environment variable. The application listens on `process.env.PORT` and falls back to port `3000` when no port is supplied.

The librarian seed variables in `.env.example` are intended for the seed process. Do not assume that a production librarian account was created through seeding unless that operation has separately been completed and verified.

### 3.5 Database migrations

The Render build command runs:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

This applies migrations already created and committed to the repository; it does not create a new migration.

For future schema changes:

1. Make the schema change in the development environment.
2. Create and review the corresponding Prisma migration.
3. Test the migration against the intended development database.
4. Commit the schema and migration files.
5. Push the changes to `main`.
6. Confirm that the Render build completes and the migration step succeeds.

Do not use `prisma migrate reset` or destructive database commands against production. Do not substitute `prisma db push` for the committed migration workflow.

### 3.6 Backend deployment verification

The deployed API was checked at:

- Root endpoint: https://reading-room-api-u23p.onrender.com
- Books endpoint: https://reading-room-api-u23p.onrender.com/books

The root endpoint returned `Hello World!`.

The books endpoint returned JSON containing a `data` collection and pagination metadata. The verified response reported 21 books in total, page 1, a page limit of 10, and 3 total pages.

These checks confirmed that the API was running and could retrieve book data from the configured database.

## 4. Frontend deployment on Vercel

### 4.1 Project configuration

The frontend was deployed by importing the GitHub repository into Vercel and configuring the project to build the `client` directory.

| Setting | Value |
|---|---|
| Project name | `the-reading-room` |
| Repository | `llavvy-design/library-management-system` |
| Branch | `main` |
| Framework preset | Vite |
| Root directory | `client` |
| Build command | `npm run build` |
| Output directory | `dist` |

Live frontend: https://the-reading-room-pi.vercel.app

### 4.2 Frontend environment variable

The following variable is configured in Vercel for the Production environment:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://reading-room-api-u23p.onrender.com` |

Vite exposes variables prefixed with `VITE_` to the frontend build. Configure this value in Vercel and create a new deployment after changing it.

Do not put database connection strings, JWT signing secrets, or other backend-only secrets in `VITE_` variables. Frontend environment variables are included in the browser build and are not secret storage.

## 5. Production verification

After deployment, the following checks were performed:

- The Vercel frontend loaded successfully.
- The home page and book catalogue were accessible.
- The Learning Resources page loaded and its external resource links were checked.
- A librarian login displayed the librarian-specific navigation.
- The Booking Calendar and librarian dashboard navigation were visible for the librarian role.
- Patron and librarian calendar views had also been manually checked during feature development.

These checks confirm that the deployed application was accessible and that the tested pages and role-specific interface elements worked. They should not be interpreted as a complete production end-to-end test of every borrowing, booking, or administrative workflow.

## 6. Deployment issues and configuration notes

### 6.1 Prisma configuration filename

The project uses `prisma7.config.ts`. The Render build command must reference this exact filename through `--config prisma7.config.ts`.

### 6.2 Build and migration sequence

The migration command is included in the Render build command so that pending committed migrations are applied during deployment. This configuration was used with the Render Free service.

Check the Render deployment logs, particularly the Prisma generation, migration, and NestJS build steps.

### 6.3 Separate frontend and backend configuration

- Render uses the `api` directory.
- Vercel uses the `client` directory.
- Vercel's `VITE_API_URL` points to the deployed Render API.

If the API's public URL changes, update `VITE_API_URL` in Vercel and redeploy the frontend.

### 6.4 Free-tier availability

The backend is hosted on Render's Free plan. Free services may spin down after inactivity. The first request after inactivity can take longer while the service starts.

A slow first response does not necessarily mean that the deployment has failed. Check the Render service status and logs if the API does not recover.

## 7. Updating the live application

Both hosting projects are connected to the GitHub repository's `main` branch. For normal code changes:

1. Make and test the changes locally.
2. Review the changed files and Git status.
3. Commit the intended changes.
4. Push the commit to `main`.
5. Check the relevant hosting dashboard for the automatic deployment.
6. Verify the changed feature on the live site.

Changes under `api/` are relevant to Render. Changes under `client/` are relevant to Vercel. Because both projects are connected to the same repository, check both deployment dashboards after a push rather than assuming only one provider was triggered.

Database schema changes require a migration workflow. A Git push does not replace the need to create, review, and commit the migration. Render applies committed pending migrations when its configured build command runs.

## 8. Security and operational notes

- Production secrets are stored in hosting-provider environment settings, not source files.
- Never commit `.env` files or include secret values in documentation, screenshots, issue reports, or public repositories.
- Keep `api/.env.example` limited to placeholder values.
- Use a strong, unique production `JWT_SECRET`.
- Treat database connection strings as credentials.
- Review hosting logs for failed builds, failed migrations, and runtime errors.
- Before changing the production database schema, review the migration and ensure that it is appropriate for existing data.

## 9. Live deployment links

- **Frontend:** https://the-reading-room-pi.vercel.app
- **Backend API:** https://reading-room-api-u23p.onrender.com
- **GitHub repository:** https://github.com/llavvy-design/library-management-system

---