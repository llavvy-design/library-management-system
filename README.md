# Library Management System

A full-stack Library Management System with a **React** patron-facing
catalogue and a **NestJS** REST API. The backend uses **TypeScript**,
**Prisma ORM 7**, and **PostgreSQL** hosted on **Neon**. The frontend is
built with **Vite**, **Tailwind CSS 4**, **Axios**, and **React Router**.

The current implementation includes book and genre CRUD operations,
case-insensitive catalogue search, genre filtering, pagination, patron
registration and login, JWT authentication, and librarian-only
authorization for book write operations. The React application provides
live catalogue browsing, debounced search, genre selection, paginated
book cards, and dynamic book detail pages.

> **Status:** The catalogue API, authentication, librarian authorization,
> and patron-facing catalogue frontend are implemented and verified.
> Borrowing, returns, and optional catalogue sorting are planned work.

------------------------------------------------------------------------

## Table of Contents

1.  [Project Overview](#1-project-overview)
2.  [Features](#2-features)
3.  [Technology Stack](#3-technology-stack)
4.  [Architecture](#4-architecture)
5.  [Repository Structure](#5-repository-structure)
6.  [Database Design](#6-database-design)
7.  [Getting Started](#7-getting-started)
8.  [Environment Configuration](#8-environment-configuration)
9.  [Database Setup](#9-database-setup)
10. [Running the Applications](#10-running-the-applications)
11. [API Reference](#11-api-reference)
12. [Authentication and
    Authorization](#12-authentication-and-authorization)
13. [Postman Collection](#13-postman-collection)
14. [Validation and Error Handling](#14-validation-and-error-handling)
15. [Testing and Verification](#15-testing-and-verification)
16. [Security Notes](#16-security-notes)
17. [Current Implementation Status](#17-current-implementation-status)
18. [Planned Development](#18-planned-development)
19. [Design Decisions](#19-design-decisions)
20. [Learning Resources](#20-learning-resources)
21. [Author and Repository](#21-author-and-repository)

------------------------------------------------------------------------

## 1. Project Overview

The Library Management System is a full-stack project developed as part
of a Full Stack Software Engineering learning programme.

It provides a patron-facing React application for browsing a library
catalogue, searching by book title or author, filtering by genre, moving
between result pages, and viewing individual book details. The frontend
consumes a NestJS REST API that manages books, genres, user accounts, and
book inventory.

The backend follows NestJS's modular architecture. Controllers expose
HTTP endpoints, services contain application logic, DTOs validate
incoming data, and a shared Prisma service provides database access. The
React frontend uses reusable components and client-side routes, while
Axios handles communication with the API.

### Project information

  Attribute              Details
  ---------------------- ----------------------------------------------
  Project name           Library Management System
  Repository             `library-management-system`
  Application type       Full-stack web application
  Frontend               React with Vite
  Frontend language      JavaScript and JSX
  Frontend styling       Tailwind CSS 4
  Frontend routing       React Router
  HTTP client            Axios
  Backend                NestJS REST API
  Backend language       TypeScript
  ORM                    Prisma ORM 7
  Database               PostgreSQL hosted on Neon
  Development database   `neondb` on the `development` branch
  Authentication         JWT bearer tokens
  Password hashing       bcrypt
  Authorization          Role-based access control
  Default API port       `3000`
  Default client port    `5173`

## 2. Features

### Book catalogue

-   Create, retrieve, update, and delete book records.
-   Retrieve a book by ID.
-   Search books by title or author (case-insensitive).
-   Filter books by genre.
-   Paginate results using `page` and `limit`.
-   Include related genre information in book responses.
-   Track total and available copies.
-   Initialize available copies from total copies when creating a book.
-   Synchronize available copies when `totalCopies` is updated.

### Genre management

-   Create, retrieve, update, and delete genres.
-   Include the number of associated books in genre responses.
-   Prevent deletion of a genre while books still reference it.

### Authentication

-   Register patron accounts.
-   Log in using email and password.
-   Hash passwords using bcrypt before storing them.
-   Issue signed JWT access tokens after successful login.
-   Validate bearer tokens on protected routes.
-   Return safe user information without exposing password hashes.

### Authorization

-   Define `PATRON` and `LIBRARIAN` roles.
-   Restrict book creation, updating, and deletion to authenticated
    librarians.
-   Reject unauthenticated requests to protected book write routes.
-   Reject patrons attempting librarian-only operations.

### Patron-facing frontend

-   Responsive book catalogue rendered with reusable book cards.
-   Live book data fetched from the NestJS `GET /books` endpoint.
-   Debounced search by title or author (400 ms delay).
-   Genre options loaded from `GET /genres` and applied as a filter.
-   API-backed pagination with previous/next controls.
-   Dynamic book detail routes at `/books/:id`.
-   Loading indicators and skeleton placeholders while requests are in progress.
-   Friendly error and empty-result states.
-   Book details include title, author, genre, ISBN, total copies, and available copies.

### Developer support

-   Prisma migrations and database seeding.
-   Environment-based database and JWT configuration.
-   Global request validation and CORS configuration.
-   Separate frontend and backend development servers.
-   Importable Postman collection.

## 3. Technology Stack

  Technology                  Purpose
  --------------------------- -------------------------------------------
  React                       Frontend component library
  JavaScript / JSX            Frontend application development
  Vite                        Frontend development server and build tool
  Tailwind CSS 4              Utility-first frontend styling
  Axios                       HTTP requests from React to NestJS
  React Router                Client-side routing and dynamic URL params
  Node.js                     JavaScript runtime
  TypeScript                  Typed backend application development
  NestJS                      Backend framework
  Express                     HTTP platform used by NestJS
  PostgreSQL                  Relational database
  Neon                        Hosted PostgreSQL
  Prisma ORM 7                Schema modelling and database access
  Prisma Client               Generated type-safe database client
  PrismaNeon adapter          Connects Prisma Client to Neon
  Prisma Migrate              Database migration management
  bcrypt                      Password hashing
  Passport / Passport JWT     Authentication strategy integration
  `@nestjs/jwt`               JWT signing and verification
  `class-validator`           DTO validation
  `class-transformer`         Request transformation
  Postman                     API testing
  Git / GitHub                Version control and source hosting

## 4. Architecture

The system has a React frontend and a modular, layered NestJS backend.
The browser application sends HTTP requests through Axios to the API;
NestJS controllers, guards, and services handle those requests before
Prisma accesses Neon PostgreSQL.

```mermaid
flowchart TD
    Patron[Patron using browser] --> React[React + Vite frontend]
    React --> Components[Pages and reusable components]
    Components --> Axios[Axios HTTP client]
    Axios --> Nest[NestJS REST API]
    Nest --> Controller[Controllers]
    Controller --> Guards[Authentication and role guards]
    Guards --> Service[Feature services]
    Service --> PrismaService[PrismaService]
    PrismaService --> Client[Generated Prisma Client]
    Client --> Adapter[PrismaNeon driver adapter]
    Adapter --> Database[(Neon PostgreSQL)]
```

### Main components

-   **Controllers:** Define HTTP routes, receive request data, and
    return responses.
-   **DTOs:** Define and validate incoming request data.
-   **Services:** Implement application logic and database operations.
-   **Modules:** Group related controllers and providers.
-   **Guards:** Protect routes using authentication and role checks.
-   **PrismaService:** Provides a shared Prisma Client through NestJS
    dependency injection.
-   **PrismaModule:** Registers and exports the database service.
-   **PrismaNeon adapter:** Connects Prisma Client to Neon PostgreSQL.
-   **React pages:** `HomePage` coordinates search and genre filter state;
    `BookDetail` reads a book ID from the URL and retrieves that record.
-   **React components:** `SearchBar`, `BookGrid`, and `BookCard` divide
    the catalogue interface into reusable pieces.
-   **Axios:** Sends catalogue and detail requests to the NestJS API.
-   **React Router:** Maps `/` and `/books/:id` to their corresponding pages.

### Feature modules

  -----------------------------------------------------------------------
  Module                              Responsibility
  ----------------------------------- -----------------------------------
  `PrismaModule`                      Shared database access

  `AuthModule`                        Registration, login, JWT strategy,
                                      and authorization components

  `BooksModule`                       Book catalogue endpoints and
                                      business logic

  `GenresModule`                      Genre management endpoints and
                                      business logic
  -----------------------------------------------------------------------

## 5. Repository Structure

```text
library-management-system/
├── .gitignore
├── README.md
├── docs/
│   └── postman_collection.json
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   │   ├── 20261113105220_init/
│   │   │   │   └── migration.sql
│   │   │   └── 20261120195053_add_user_password_hash/
│   │   │       └── migration.sql
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── auth/
│   │   │   ├── dto/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── jwt-auth.guard.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── roles.decorator.ts
│   │   │   └── roles.guard.ts
│   │   ├── books/
│   │   │   ├── dto/
│   │   │   ├── books.controller.ts
│   │   │   ├── books.module.ts
│   │   │   └── books.service.ts
│   │   ├── genres/
│   │   │   ├── dto/
│   │   │   ├── genres.controller.ts
│   │   │   ├── genres.module.ts
│   │   │   └── genres.service.ts
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── prisma7.config.ts
└── client/
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── components/
        │   ├── BookCard.jsx
        │   ├── BookGrid.jsx
        │   └── SearchBar.jsx
        ├── pages/
        │   ├── BookDetail.jsx
        │   └── HomePage.jsx
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

Prisma Client is generated under `api/src/generated/prisma/`. Generated
output and installed dependencies are not committed. The Vite production
build is generated in `client/dist/` and is also excluded from version
control. Local environment files are not committed.

## 6. Database Design

The current relational database contains three models and one enum:

-   `User`
-   `Genre`
-   `Book`
-   `Role`

### Entity relationship diagram

``` mermaid
erDiagram
    Genre ||--o{ Book : categorizes

    User {
        int id PK
        string name
        string email UK
        string passwordHash
        Role role
        datetime createdAt
        datetime updatedAt
    }

    Genre {
        int id PK
        string name UK
        string slug UK
        datetime createdAt
        datetime updatedAt
    }

    Book {
        int id PK
        string title
        string author
        string isbn UK
        int totalCopies
        int availableCopies
        int genreId FK
        datetime createdAt
        datetime updatedAt
    }
```

### User model

  -----------------------------------------------------------------------
  Field                   Type                    Description
  ----------------------- ----------------------- -----------------------
  `id`                    `Int`                   Auto-incrementing
                                                  primary key

  `name`                  `String`                User's name

  `email`                 `String`                Unique email address

  `passwordHash`          `String?`               Bcrypt password hash;
                                                  nullable in current
                                                  schema

  `role`                  `Role`                  User role; defaults to
                                                  `PATRON`

  `createdAt`             `DateTime`              Creation timestamp

  `updatedAt`             `DateTime`              Last update timestamp
  -----------------------------------------------------------------------

`passwordHash` is nullable to accommodate existing records during the
schema migration. The registration flow stores a hash for newly
registered patrons.

### Genre model

  Field         Type         Description
  ------------- ------------ --------------------------------
  `id`          `Int`        Auto-incrementing primary key
  `name`        `String`     Unique genre name
  `slug`        `String`     Unique URL-friendly identifier
  `books`       `Book[]`     Related books
  `createdAt`   `DateTime`   Creation timestamp
  `updatedAt`   `DateTime`   Last update timestamp

### Book model

  Field               Type         Description
  ------------------- ------------ -------------------------------
  `id`                `Int`        Auto-incrementing primary key
  `title`             `String`     Book title
  `author`            `String`     Author
  `isbn`              `String`     Unique ISBN
  `totalCopies`       `Int`        Total copies owned
  `availableCopies`   `Int`        Copies recorded as available
  `genreId`           `Int`        Foreign key to `Genre`
  `genre`             `Genre`      Related genre
  `createdAt`         `DateTime`   Creation timestamp
  `updatedAt`         `DateTime`   Last update timestamp

### Role enum

``` prisma
enum Role {
  PATRON
  LIBRARIAN
}
```

New users default to `PATRON`. The seed script creates or updates the
configured librarian account with the `LIBRARIAN` role.

### Relationships and constraints

A genre can contain many books, while each book belongs to one required
genre:

``` text
Genre (1) ──────────── (Many) Book
```

`Book.genreId` references `Genre.id`. The `User` model is currently
independent; borrowing records and user-to-book relationships have not
yet been implemented.

  -----------------------------------------------------------------------
  Constraint                          Purpose
  ----------------------------------- -----------------------------------
  Primary keys                        Uniquely identify records

  Unique user email                   Prevents duplicate accounts

  Unique genre name and slug          Prevents duplicate genre
                                      identifiers

  Unique book ISBN                    Prevents duplicate ISBNs

  Book-to-Genre foreign key           Ensures each book references an
                                      existing genre

  `@@index([genreId])`                Supports genre filtering

  `onDelete: Restrict`                Prevents deleting a genre that
                                      still has books

  `onUpdate: Cascade`                 Propagates changes to the
                                      referenced genre identifier

  Default role                        Assigns `PATRON` when no role is
                                      supplied
  -----------------------------------------------------------------------

## 7. Getting Started

### Prerequisites

| Tool | Requirement |
|---|---|
| Node.js | 24.x recommended; developed with v24.22.2 |
| npm | 11.x used during development |
| Git | Required to clone the repository |
| Neon account | Hosted PostgreSQL database for the API |
| Postman | Recommended for API testing |
| Modern browser | For running the React catalogue |

### 1. Clone the repository

```powershell
git clone https://github.com/llavvy-design/library-management-system.git
cd library-management-system
```

### 2. Install backend dependencies

Run from the repository root:

```powershell
cd api
npm.cmd install
```

On Windows PowerShell, use `npm.cmd` and `npx.cmd` if execution policy
blocks the `.ps1` wrappers.

### 3. Configure the backend environment

Run from `api/`:

```powershell
Copy-Item .env.example .env
```

Configure the database URLs, JWT secret, and librarian seed values in
`api/.env`. See [Environment Configuration](#8-environment-configuration).
Never commit this file or share its secret values.

### 4. Set up the database and Prisma Client

Run from `api/`:

```powershell
npx.cmd prisma validate
npx.cmd prisma migrate deploy
npx.cmd prisma generate
npx.cmd prisma db seed
```

Use the intended development database when applying migrations or
seeding. See [Database Setup](#9-database-setup) for details.

### 5. Install frontend dependencies

Open a second terminal and run from the repository root:

```powershell
cd client
npm.cmd install
```

### 6. Configure the frontend environment

Create `client/.env` containing the API base URL:

```dotenv
VITE_API_URL=http://localhost:3000
```

This frontend variable is used by Axios. Vite exposes `VITE_` variables
in client-side code, so put only non-secret configuration here. Never put
database credentials, JWT signing secrets, or librarian passwords in
`client/.env`.

### 7. Start both applications

Start the API in one terminal from `api/`:

```powershell
npm.cmd run start:dev
```

Start the frontend in a second terminal from `client/`:

```powershell
npm.cmd run dev
```

Open the frontend at `http://localhost:5173/`. The API is available at
`http://localhost:3000/`.

## 8. Environment Configuration

The backend and frontend use separate local environment files. Neither
file should be committed.

### Backend: `api/.env`

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Pooled Neon connection used by the running NestJS application |
| `DATABASE_URL_UNPOOLED` | Direct Neon connection used by Prisma CLI operations |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `LIBRARIAN_NAME` | Name for the seeded librarian |
| `LIBRARIAN_EMAIL` | Email for the seeded librarian |
| `LIBRARIAN_PASSWORD` | Initial password for the seeded librarian |

Example structure (replace every placeholder with values from your own
environment):

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
DATABASE_URL_UNPOOLED="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
JWT_SECRET="replace-with-a-long-random-secret"
LIBRARIAN_NAME="Library Administrator"
LIBRARIAN_EMAIL="librarian@example.com"
LIBRARIAN_PASSWORD="replace-with-a-strong-password"
```

These are examples, not working credentials.

### Frontend: `client/.env`

```dotenv
VITE_API_URL=http://localhost:3000
```

`VITE_API_URL` is the base URL used by the React application to call the
NestJS API. Change it to the deployed API's public base URL when deploying
the frontend. Because Vite exposes variables prefixed with `VITE_` to the
browser, this file must contain no secrets.

### Connection strings and librarian account

- `DATABASE_URL` should use the Neon pooled connection endpoint.
- `DATABASE_URL_UNPOOLED` should use the direct connection endpoint.
- The pooled hostname commonly contains `-pooler`.
- The NestJS Prisma service reads the pooled URL.
- Prisma CLI operations use the direct URL configured in `prisma7.config.ts`.
- The seed script normalizes the configured librarian email and hashes the
  configured password with bcrypt before storing it.
- Use the configured librarian credentials to test protected book write
  operations. Never place real credentials in this README, Git commits,
  screenshots, or public messages.

## 9. Database Setup

Prisma configuration is stored in `api/prisma7.config.ts`; the schema is
in `api/prisma/schema.prisma`.

Run these commands from the `api/` directory.

### Validate the schema

``` powershell
npx.cmd prisma validate
```

### Apply committed migrations

``` powershell
npx.cmd prisma migrate deploy
```

This applies the migration files in `api/prisma/migrations/` to the
configured database.

### Generate Prisma Client

``` powershell
npx.cmd prisma generate
```

### Seed the database

``` powershell
npx.cmd prisma db seed
```

The seed script processes five genres, 21 catalogue books, and the
environment-configured librarian account. Genre and book records use
Prisma `upsert()` operations so repeated runs do not create duplicate
seeded records. The librarian record is created or updated from the
configured environment values.

### Check migration status

``` powershell
npx.cmd prisma migrate status
```

### Create a development migration

After changing `prisma/schema.prisma`:

``` powershell
npx.cmd prisma migrate dev --name descriptive_migration_name
```

Commit the generated migration directory with the corresponding schema
changes.

> Run migrations and seed commands only against the database environment
> you intend to modify. Development work uses the configured Neon
> development branch.

## 10. Running the Applications

Run commands from the `api/` directory. Ensure the environment variables
are configured and the database is accessible.

### Development mode

``` powershell
npm.cmd run start:dev
```

The application runs in watch mode. The default local API address is:

``` text
http://localhost:3000
```

### Production build

``` powershell
npm.cmd run build
```

### Production mode

``` powershell
npm.cmd run start:prod
```

### Running the frontend

Open a separate terminal and run commands from `client/`.

Development server:

```powershell
npm.cmd run dev
```

The Vite development server is normally available at
`http://localhost:5173/`. It calls the API URL configured in
`client/.env` through `VITE_API_URL`.

### Frontend production build

Run from `client/`:

```powershell
npm.cmd run build
```

Vite writes the production assets to `client/dist/`. The generated
`dist/` directory is not committed to Git. The frontend build compiles the
React components and Tailwind CSS; it does not deploy the application.

## 11. API Reference

All endpoints are relative to:

``` text
http://localhost:3000
```

### Endpoint summary

  ------------------------------------------------------------------------
  Method            Endpoint           Description       Access
  ----------------- ------------------ ----------------- -----------------
  `POST`            `/auth/register`   Register a patron Public

  `POST`            `/auth/login`      Log in and        Public
                                       receive a JWT     

  `GET`             `/books`           List, search,     Public
                                       filter, and       
                                       paginate books    

  `GET`             `/books/:id`       Retrieve a book   Public

  `POST`            `/books`           Create a book     Librarian

  `PATCH`           `/books/:id`       Update a book     Librarian

  `DELETE`          `/books/:id`       Delete a book     Librarian

  `GET`             `/genres`          List genres       Public

  `GET`             `/genres/:id`      Retrieve a genre  Public

  `POST`            `/genres`          Create a genre    Public in current
                                                         implementation

  `PATCH`           `/genres/:id`      Update a genre    Public in current
                                                         implementation

  `DELETE`          `/genres/:id`      Delete a genre    Public in current
                                                         implementation
  ------------------------------------------------------------------------

**Authorization note:** Book write operations are protected by JWT
authentication and the `LIBRARIAN` role. Genre routes are not currently
protected by these guards. Do not assume genre write operations require
librarian authentication.

### 11.1 Authentication

#### Register a patron

``` http
POST /auth/register
Content-Type: application/json
```

Example request:

``` json
{
  "name": "Alex Patron",
  "email": "alex@example.com",
  "password": "StrongPassword123"
}
```

A successful registration returns `201 Created` with safe user
information and an access token. The password hash is not returned.
Public registration creates a `PATRON` account; it does not allow the
client to select the `LIBRARIAN` role.

#### Log in

``` http
POST /auth/login
Content-Type: application/json
```

Example request:

``` json
{
  "email": "alex@example.com",
  "password": "StrongPassword123"
}
```

A successful login returns `200 OK` and a token response containing
`accessToken`, `tokenType` (`Bearer`), `expiresIn` (one hour), and safe
user information.

### 11.2 Books

#### List books

``` http
GET /books
```

Query parameters:

  Parameter   Description
  ----------- -------------------------------------------------
  `search`    Case-insensitive search across title and author
  `genreId`   Filter by genre ID
  `page`      Page number; at least 1
  `limit`     Page size; between 1 and 100

Examples:

``` http
GET /books
GET /books?page=1&limit=10
GET /books?search=Chinua
GET /books?genreId=1
GET /books?genreId=1&search=Chinua&page=1&limit=5
```

The response includes matching book records and pagination metadata.
Book results include related genre information. Search applies to title
and author, not every property of a book.

#### Retrieve a book

``` http
GET /books/1
```

#### Create a book

Requires a librarian bearer token.

``` http
POST /books
Authorization: Bearer <LIBRARIAN_ACCESS_TOKEN>
Content-Type: application/json
```

Example body:

``` json
{
  "title": "Example Library Book",
  "author": "A. Writer",
  "isbn": "9780000000000",
  "totalCopies": 3,
  "genreId": 1
}
```

On creation, `availableCopies` is initialized to `totalCopies`.

#### Update a book

Requires a librarian bearer token.

``` http
PATCH /books/1
Authorization: Bearer <LIBRARIAN_ACCESS_TOKEN>
Content-Type: application/json
```

Example body:

``` json
{
  "title": "Updated Library Book",
  "totalCopies": 5
}
```

Only supplied fields are updated. When `totalCopies` changes, the
current implementation synchronizes `availableCopies` to the new total.
This is the current catalogue behavior; a future borrowing workflow will
require more careful inventory transaction rules.

#### Delete a book

Requires a librarian bearer token.

``` http
DELETE /books/1
Authorization: Bearer <LIBRARIAN_ACCESS_TOKEN>
```

### 11.3 Genres

#### List genres

``` http
GET /genres
```

Genre responses include the number of associated books.

#### Retrieve a genre

``` http
GET /genres/1
```

#### Create a genre

``` http
POST /genres
Content-Type: application/json
```

Example body:

``` json
{
  "name": "Mystery",
  "slug": "mystery"
}
```

#### Update a genre

``` http
PATCH /genres/1
Content-Type: application/json
```

Example body:

``` json
{
  "name": "Mystery and Crime"
}
```

#### Delete a genre

``` http
DELETE /genres/1
```

A genre cannot be deleted while books still reference it. The API
returns a conflict response in that situation.

## 12. Authentication and Authorization

The API uses JSON Web Tokens (JWT) and role-based access control.

### Registration and password storage

1.  A patron submits a name, email, and password.
2.  The registration DTO validates and normalizes the input.
3.  The password is hashed using bcrypt.
4.  The user is stored with the `PATRON` role.
5.  The response excludes the password hash.

The password validation flow enforces a minimum of 8 characters and a
maximum of 72 characters.

### Login

1.  The user submits an email and password.
2.  The service looks up the normalized email.
3.  bcrypt compares the submitted password with the stored hash.
4.  If valid, the service signs a JWT.
5.  The client sends the token in the `Authorization` header for
    protected routes.

### JWT header

``` http
Authorization: Bearer <ACCESS_TOKEN>
```

The JWT strategy verifies the token using `JWT_SECRET` and makes the
authenticated user's ID, email, and role available to the request.
Tokens expire after one hour in the current implementation; the user
must log in again to obtain a new token after expiry.

### Roles

-   `PATRON`: standard registered library user.
-   `LIBRARIAN`: user permitted to perform protected book write
    operations.

The `@Roles()` decorator declares the required role. `RolesGuard` checks
the authenticated user's role. Book creation, updating, and deletion use
both `JwtAuthGuard` and `RolesGuard`.

### Expected access outcomes

  -----------------------------------------------------------------------
  Request                             Expected result
  ----------------------------------- -----------------------------------
  Unauthenticated request to          `401 Unauthorized`
  protected book write route          

  Patron token on librarian-only book `403 Forbidden`
  write route                         

  Valid librarian token on protected  Authorized
  book write route                    

  Public book or genre read request   No JWT required
  -----------------------------------------------------------------------

## 13. Postman Collection

An importable collection is included at:

``` text
docs/postman_collection.json
```

It contains requests for authentication and the book and genre
endpoints.

### Collection variables

  -----------------------------------------------------------------------
  Variable                            Purpose
  ----------------------------------- -----------------------------------
  `baseUrl`                           API base URL; defaults to
                                      `http://localhost:3000`

  `accessToken`                       JWT saved by the authentication
                                      request scripts

  `currentRole`                       Role associated with the most
                                      recently authenticated user
  -----------------------------------------------------------------------

The login and registration scripts save the returned token for use by
protected book write requests.

### Import instructions

1.  Start the API.
2.  Open Postman and select **Import**.
3.  Select `docs/postman_collection.json`.
4.  Open the **Library Management System API** collection.
5.  Confirm `baseUrl` points to your running API.
6.  Register or log in to obtain a token.
7.  Use the librarian credentials configured in your local environment
    to test protected book write operations.

The collection documents current API behavior. Genre write routes are
public in the current implementation.

## 14. Validation and Error Handling

The application configures a global NestJS `ValidationPipe` with
transformation and whitelisting enabled. Request DTOs validate incoming
data, and properties not declared in the DTO are not accepted as
ordinary validated input.

Validation is applied to book and genre create/update requests,
authentication requests, and book query parameters.

### Common HTTP outcomes

  Condition                                         Typical status
  ------------------------------------------- --------------------
  Successful resource creation                       `201 Created`
  Successful retrieval or update                          `200 OK`
  Invalid DTO input                              `400 Bad Request`
  Missing resource                                 `404 Not Found`
  Invalid login credentials                     `401 Unauthorized`
  Missing or invalid JWT on protected route     `401 Unauthorized`
  Insufficient role                                `403 Forbidden`
  Duplicate unique value                            `409 Conflict`
  Deleting a genre that still has books             `409 Conflict`

The exact response body is generated by the relevant NestJS exception
handling.

## 15. Testing and Verification

The implementation has been built and manually exercised against the
development database and local API.

### Build and dependency audit

Backend build and audit (run from `api/`):

```powershell
npm.cmd run build
npm.cmd audit
```

Frontend production build (run from `client/`):

```powershell
npm.cmd run build
```

The frontend production build was verified successfully with Vite 8.4.0:
86 modules transformed and production CSS/JavaScript assets generated.
The latest recorded backend dependency audit reported **0 vulnerabilities**
at the time it was run. Audit results describe the dependency state at the
time of the check; re-run audits after dependency changes.

### Manually verified API behavior

-   Listing genres and checking book counts.
-   Creating, retrieving, updating, and deleting genres.
-   Handling duplicate genre values.
-   Rejecting deletion of a genre that still contains books.
-   Listing books and checking pagination.
-   Searching by title/author and filtering by genre.
-   Combining search, genre filtering, and pagination.
-   Creating, retrieving, updating, and deleting books.
-   Initializing and synchronizing book copy counts.
-   Rejecting duplicate ISBN values and invalid inventory input.
-   Registering a patron and logging in.
-   Confirming password hashes are not returned.
-   Rejecting book write requests without a token.
-   Rejecting patron access to librarian-only book write routes.
-   Accepting librarian access to protected book write routes.
-   Correcting and verifying the seeded author name `Ngũgĩ wa Thiong'o`
    for *Weep Not, Child*, *The River Between*, and *A Grain of Wheat*.
-   Loading the React catalogue from the live NestJS API and Neon database.
-   Debounced search by author and title, including the three Ngũgĩ books.
-   Filtering the catalogue by genre.
-   Navigating between catalogue pages using API-backed pagination.
-   Opening a dynamic book detail route and retrieving the selected book.
-   Displaying a friendly not-found state for a nonexistent book ID.
-   Building the React frontend for production with `npm.cmd run build`.

### Useful verification commands

``` powershell
npx.cmd prisma validate
npx.cmd prisma migrate status
npm.cmd run build
npm.cmd audit
```

The repository contains NestJS test files. Automated test coverage
should be evaluated separately; the manual API verification above is not
a claim that every automated test suite has been run.

## 16. Security Notes

-   Store database connection strings and JWT secrets in `api/.env`.
-   Never commit `.env` files or expose their values.
-   Use `.env.example` as a template, not for real credentials.
-   Use a strong, private `JWT_SECRET`.
-   Passwords are stored as bcrypt hashes, not plaintext.
-   Public registration creates patrons; it does not provide a public
    way to assign the librarian role.
-   Use the environment-configured librarian account for privileged book
    operations.
-   Keep dependencies updated and review `npm audit` results.
-   Use the intended Neon development database when running development
    migrations and seed commands.
-   Do not expose production credentials in Postman screenshots or
    shared collections.
-   Treat every `VITE_` environment variable as public: Vite embeds
    values used by the frontend into client-side assets. Only the API base
    URL belongs in `client/.env`; never place secrets there.
-   Keep the API's CORS configuration enabled for the frontend origin
    during local development, and restrict allowed origins appropriately
    when deploying.

A temporary npm dependency override for `effect` was added to address a
reported transitive dependency vulnerability in the installed Prisma
dependency tree. Review this override when a compatible upstream
dependency update makes it unnecessary.

## 17. Current Implementation Status

| Area | Status |
|---|---|
| NestJS application foundation | Complete |
| Prisma 7 and Neon integration | Complete |
| Prisma schema and migrations | Complete |
| Genre CRUD API | Complete |
| Book CRUD API | Complete |
| Book search by title and author | Complete |
| Genre filtering in the API | Complete |
| Book pagination in the API | Complete |
| Book and genre DTO validation | Complete |
| Global validation and CORS | Complete |
| Patron registration and login | Complete |
| bcrypt password hashing | Complete |
| JWT strategy and authentication guard | Complete |
| Roles decorator and RolesGuard | Complete |
| Librarian-only book write operations | Complete |
| Environment-based librarian seeding | Complete |
| Postman collection | Complete |
| React application scaffold and Tailwind setup | Complete |
| React Router routes for catalogue and book details | Complete |
| Reusable SearchBar, BookGrid, and BookCard components | Complete |
| Debounced title and author search | Complete and manually verified |
| Genre filter populated by the API | Complete and manually verified |
| API-backed catalogue pagination | Complete and manually verified |
| Dynamic book detail retrieval | Complete and manually verified |
| Loading, skeleton, error, and empty states | Implemented |
| Frontend production build | Passed |
| Backend build verification | Passed in prior verification |
| Latest recorded backend npm audit | 0 vulnerabilities at time of audit |
| Borrowing and returns workflow | Not yet implemented |
| Optional catalogue sorting | Not yet implemented |

### Completed catalogue frontend milestone

The patron-facing React application is implemented in `client/`. Its
home page (`/`) coordinates the search and genre filter state, loads genre
options from `GET /genres`, and passes the current filters to `BookGrid`.
`BookGrid` requests paginated results from `GET /books` and renders each
record through `BookCard`. Search input is debounced for 400 milliseconds
before the parent updates the API query. The catalogue uses a page size
of nine books and exposes previous/next controls when multiple pages are
available.

Selecting **View book details** opens `/books/:id`. `BookDetail` reads the
ID using `useParams()` and fetches the individual record from
`GET /books/:id`. The page displays the book title, author, genre, ISBN,
total copies, and available copies. Loading, skeleton, request error, and
not-found states are provided.

The frontend was manually exercised against the local NestJS API and the
configured Neon development database. The seeded catalogue contained five
genres and 21 books during verification. The title/author search, genre
filter, pagination, valid detail route, and nonexistent-book error state
were checked. The production build completed successfully.

### Assignment scope completed

The completed catalogue and API work includes:

- Genre CRUD.
- Book CRUD.
- Search, filtering, and pagination.
- DTO validation.
- Patron registration and login.
- bcrypt password hashing.
- JWT authentication.
- Librarian role authorization for book create/update/delete.
- Postman collection documenting the API endpoints.
- React catalogue, reusable book cards, debounced search, genre filter,
  pagination, and dynamic book detail pages.

Optional profile and login rate-limiting features are not included in the
current implementation. The frontend's optional sort-by-title/author
control is also not implemented.

## 18. Planned Development

The following are future development items, not completed features.

### Borrowing and returns

- Create borrowing records.
- Associate a borrowing record with a patron and a book.
- Track borrowing dates and due dates.
- Process book returns.
- Update inventory safely when books are borrowed and returned.
- Prevent borrowing when no copies are available.
- Identify overdue loans.

### User features

- User profile endpoint.
- Account management.
- Patron-facing borrowing history and current-loan views after the
  borrowing module exists.
- Additional account and permission workflows.

### Catalogue enhancements

- Optional sort control by book title or author.
- Further accessibility and usability refinements.

### Further engineering improvements

- Add automated integration and end-to-end tests for the API and frontend.
- Add API documentation, such as an OpenAPI/Swagger specification.
- Consider login rate limiting.
- Add structured logging and production monitoring.
- Review inventory update rules when transactional borrowing workflows
  are introduced.
- Configure production deployment for the frontend and backend.

## 19. Design Decisions

### Why use a relational database?

A library catalogue contains structured entities with clear
relationships. PostgreSQL provides primary keys, unique constraints,
foreign keys, and transactions that help preserve data integrity.

### Why separate Genre and Book?

A genre can classify many books. Storing the genre once and referencing
it through `genreId` avoids repeating genre names in every book record.

### Why use a Role enum?

The `Role` enum restricts role values to `PATRON` and `LIBRARIAN`,
giving the application a consistent basis for role checks.

### Why use Prisma?

Prisma provides schema-based data modelling, generated TypeScript types,
migration tooling, and a structured way for NestJS services to access
PostgreSQL.

### Why use a Neon driver adapter?

The PrismaNeon adapter connects Prisma Client to the hosted Neon
PostgreSQL database. The application uses the pooled connection for
runtime database access, while Prisma CLI operations use the direct
connection configured for migrations.

### Why separate controllers and services?

Controllers focus on HTTP concerns, while services contain application
logic and database operations. This separation makes features easier to
maintain and test.

### Why hash passwords?

Passwords should not be stored as plaintext. The authentication service
uses bcrypt to store password hashes and compare submitted passwords
during login.

### Why protect book write operations?

Creating, updating, and deleting catalogue records are librarian
responsibilities in the current authorization model. JWT authentication
establishes the caller's identity, and the RolesGuard checks whether the
caller has the required role.


### Why use a separate React frontend?

The client and API are separate applications with clear responsibilities.
React renders the patron-facing interface, React Router manages browser
navigation, and Axios communicates with the NestJS API. This separation
allows the frontend and backend to be developed and deployed independently.

### Why debounce search?

The search input waits for a 400-millisecond pause before reporting a new
query to the page. This avoids sending a request for every individual
keystroke. The previous timer is cleaned up when the query changes.

### Why keep catalogue state in HomePage?

The search input and book grid both depend on the selected search term.
The genre selector and book grid both depend on the selected genre.
`HomePage` is their shared parent, so it holds the shared state and passes
values and callbacks to the child components. This follows React's
"lifting state up" composition pattern.

### Why use the API for filtering and pagination?

The backend already implements case-insensitive title/author search,
genre filtering, and paginated Prisma queries. The frontend passes those
filters as query parameters and renders the response data and metadata,
keeping one source of truth for catalogue results.

## 20. Learning Resources

-   [NestJS Documentation](https://docs.nestjs.com/)
-   [NestJS Modules](https://docs.nestjs.com/modules)
-   [NestJS Controllers](https://docs.nestjs.com/controllers)
-   [NestJS Providers](https://docs.nestjs.com/providers)
-   [NestJS
    Authentication](https://docs.nestjs.com/security/authentication)
-   [Prisma Documentation](https://www.prisma.io/docs)
-   [Prisma Schema
    Reference](https://www.prisma.io/docs/orm/reference/prisma-schema-reference)
-   [Prisma Migrate](https://www.prisma.io/docs/orm/prisma-migrate)
-   [Prisma
    Seeding](https://www.prisma.io/docs/orm/prisma-migrate/workflows/seeding)
-   [PostgreSQL Documentation](https://www.postgresql.org/docs/)
-   [Neon Documentation](https://neon.com/docs)
-   [Node.js Documentation](https://nodejs.org/docs/)
-   [TypeScript Documentation](https://www.typescriptlang.org/docs/)
-   [Postman Learning Center](https://learning.postman.com/)
-   [React Documentation](https://react.dev/)
-   [Vite Documentation](https://vite.dev/)
-   [Tailwind CSS Documentation](https://tailwindcss.com/docs)
-   [React Router Documentation](https://reactrouter.com/)
-   [Axios Documentation](https://axios-http.com/docs/intro)

## 21. Author and Repository

**Author:** Lavine Lornah

**Repository:**
[library-management-system](https://github.com/llavvy-design/library-management-system)

**Project focus:** Full Stack Software Engineering, backend development,
REST API design, relational database modelling, authentication and
authorization.

**Development approach:** Incremental implementation, modular
architecture, documented design decisions, version-controlled database
migrations, reproducible database seeding, and manual API verification.

------------------------------------------------------------------------