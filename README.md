# The Reading Room

**An Inclusive Digital Library and Learning Resource Management Platform**

The Reading Room is a full-stack digital library and learning resource platform built with **React, NestJS, Prisma and PostgreSQL**. It brings together book discovery, borrowing and return workflows, overdue-fine tracking, curated learning resources, and study-space reservations in one role-aware application. The project aligns with **United Nations Sustainable Development Goal 4 (Quality Education)** by supporting access to learning materials, digital learning resources and shared study facilities.

The system supports two primary roles: **Patrons** and **Librarians**. Patrons can explore the catalogue, request books, monitor borrowing activity, save books to a reading list, access curated learning resources and reserve library spaces. Librarians can manage books, oversee borrowing requests, process returns, manage library spaces, monitor reservations and view operational insights.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Objectives](#2-objectives)
3. [Features](#3-features)
4. [User Roles and Permissions](#4-user-roles-and-permissions)
5. [Technology Stack](#5-technology-stack)
6. [System Architecture](#6-system-architecture)
7. [Project Structure](#7-project-structure)
8. [Database Design](#8-database-design)
9. [Prerequisites](#9-prerequisites)
10. [Installation and Setup](#10-installation-and-setup)
11. [Environment Configuration](#11-environment-configuration)
12. [Database Setup and Migrations](#12-database-setup-and-migrations)
13. [Database Seeding](#13-database-seeding)
14. [Running the Application](#14-running-the-application)
15. [API Documentation](#15-api-documentation)
16. [Authentication and Authorization](#16-authentication-and-authorization)
17. [Book Borrowing Workflow](#17-book-borrowing-workflow)
18. [Fine Calculation](#18-fine-calculation)
19. [Study Space Booking Workflow](#19-study-space-booking-workflow)
20. [Testing and Quality Assurance](#20-testing-and-quality-assurance)
21. [Security Considerations](#21-security-considerations)
22. [Current Implementation Status](#22-current-implementation-status)
23. [Known Limitations and Future Improvements](#23-known-limitations-and-future-improvements)
24. [Design Approach](#24-design-approach)
25. [Live Deployment](#25-live-deployment)
26. [SDG Alignment](#26-sdg-alignment)
27. [Screenshots](#27-screenshots)
28. [Author and Repository](#28-author-and-repository)

---

## 1. Project Overview

The Library Management System is a web-based application designed to simplify and digitize essential library operations.

Traditional library processes can involve manual catalogue searches, paper-based borrowing records, physical reservation registers and time-consuming administrative work. This application provides an integrated digital solution for these activities.

The platform brings together:

- Library catalogue management.
- User registration and authentication.
- Role-based access.
- Book borrowing and return management.
- Book availability tracking.
- Overdue loan monitoring and fine calculation.
- Study-space reservations.
- Librarian administration.

The application follows a client-server architecture. The React frontend communicates with a NestJS REST API, which manages application logic and interacts with a PostgreSQL database through Prisma ORM.

## 2. Objectives

The main objectives of the project are to:

1. Digitize library catalogue management and make book information accessible to users.
2. Provide a secure registration and authentication system.
3. Implement role-based functionality for patrons and librarians.
4. Automate book borrowing requests, approvals, issuing and returns.
5. Maintain accurate book inventory and availability records.
6. Calculate overdue fines based on borrowing deadlines.
7. Provide a system for reserving library study spaces.
8. Give librarians centralized tools for managing library operations.
9. Improve the accessibility, organization and efficiency of library services.

## 3. Features

### 3.1 Library Catalogue

- Browse available books.
- View individual book details.
- Search books using catalogue search functionality.
- Filter books by genre.
- Navigate catalogue results using pagination.
- View book availability and copy information.

### 3.2 User Accounts and Authentication

- User registration.
- User login.
- Password hashing.
- JWT-based authentication.
- Patron and librarian roles.
- Protected application routes.

### 3.3 Book Management

Librarians can:

- Add books to the catalogue.
- Update book information.
- Delete books.
- Assign books to genres.
- Manage total copy quantities.

### 3.4 Borrowing Management

Patrons can:

- Submit book borrowing requests.
- View their borrowing history.
- Monitor request and loan statuses.
- View borrowing and due dates.
- View recorded fines.

Librarians can:

- View all borrowing requests.
- Approve borrowing requests.
- Reject requests through cancellation.
- Mark approved books as borrowed.
- Process book returns.
- Monitor overdue loans.

### 3.5 Fine Management

- Automatic overdue detection during relevant borrowing queries.
- Fine calculation based on the overdue duration.
- Default fine rate of KES 10 per overdue day.
- Fine amounts recorded against borrowing requests.

### 3.6 Learning Resources Hub

- Browse curated learning materials from trusted educational providers.
- Explore resources across subject areas.
- Search and filter the resource collection.
- Save resources locally for later reference.
- Follow links to official documentation, tutorials and open learning materials.

### 3.7 Visual Weekly Study-Space Booking Calendar

- View bookings in a Monday-to-Sunday weekly calendar.
- Navigate between weeks and return to the current week.
- Display booking blocks against a 24-hour time grid.
- Show personal bookings to patrons and all bookings to librarians.
- Allow librarians to filter bookings by study space and review patron details.
- Support patron cancellation and librarian booking-status actions.
- Display booking status visually and use Nairobi/East Africa time for the calendar.

### 3.8 Librarian Dashboard and Insights

- Summarize catalogue inventory and copy availability.
- Show borrowing-request and study-space booking distributions.
- Present most-requested book information and recorded fine totals.
- Retain the librarian borrowing-management workflow alongside the overview.

### 3.9 Study Space Booking

Patrons can:

- Browse available library spaces.
- View space information and capacity.
- Reserve a study space.
- View their reservations.
- Cancel their reservations.

Librarians can:

- Create study spaces.
- View and manage registered spaces.
- Update space information.
- Activate or deactivate spaces.
- View reservations.
- Update reservation statuses.

---

## 4. User Roles and Permissions

The system has two primary roles.

### Patron

A patron is a registered library user who accesses library services.

Main capabilities:

- Browse books and genres.
- View book details.
- Submit borrowing requests.
- View personal borrowing records.
- Monitor borrowing statuses and fines.
- Browse study spaces.
- Create and cancel personal bookings.
- View personal reservations in the weekly booking calendar.

### Librarian

A librarian is responsible for administering library operations.

Main capabilities:

- Manage books.
- Manage borrowing requests.
- Approve and cancel requests.
- Issue books.
- Process returns.
- Monitor overdue loans.
- Manage study spaces.
- View and manage bookings.
- Use the weekly calendar to inspect reservations and booking status.
- Review operational summaries in the librarian dashboard.

Role-based authorization is implemented in the backend using JWT authentication and NestJS guards for protected librarian operations.

---

## 5. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface development |
| Vite 8 | Development server and build tooling |
| React Router 7 | Client-side routing |
| Axios | HTTP communication with the backend |
| Tailwind CSS 4 | Styling and responsive layouts |
| ESLint | Frontend code quality |

### Backend

| Technology | Purpose |
|---|---|
| NestJS 12 | Backend framework |
| TypeScript 6 | Application development language |
| Prisma ORM 7 | Database access and management |
| PostgreSQL | Relational database |
| Neon | Hosted PostgreSQL infrastructure |
| Passport | Authentication integration |
| JWT | Token-based authentication |
| bcrypt | Password hashing |
| class-validator | Request validation |
| class-transformer | Input transformation |
| Vitest | Backend automated testing |
| Supertest | HTTP testing support |
| Oxlint | Backend linting |

---

## 6. System Architecture

The application uses a three-layer client-server architecture.

### Frontend Layer

The React application provides the interface through which patrons and librarians interact with the system.

Responsibilities include:

- Displaying catalogue information.
- Managing user interactions.
- Handling navigation.
- Managing authentication state.
- Sending API requests.
- Displaying application responses and errors.

### Backend Layer

The NestJS application exposes REST API endpoints and handles application business logic.

Responsibilities include:

- Authentication and authorization.
- Request validation.
- Catalogue management.
- Borrowing workflows.
- Inventory updates.
- Fine calculations.
- Study-space booking operations.
- Database communication.

### Database Layer

PostgreSQL stores the application's persistent data.

Prisma ORM provides type-safe access to database records and supports database migrations.

### General Data Flow

1. A user interacts with the React frontend.
2. The frontend sends an HTTP request to the NestJS API.
3. NestJS validates the request and checks authorization where required.
4. The relevant service performs the business operation.
5. Prisma communicates with PostgreSQL.
6. The backend returns a response.
7. The frontend updates the interface.

---

## 7. Project Structure

The repository is organized into separate frontend and backend applications.

```text
library-management-system/
│
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   │
│   ├── src/
│   │   ├── auth/
│   │   │   ├── dto/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── jwt-auth.guard.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── roles.decorator.ts
│   │   │   └── roles.guard.ts
│   │   │
│   │   ├── books/
│   │   │   ├── dto/
│   │   │   ├── books.controller.ts
│   │   │   └── books.service.ts
│   │   │
│   │   ├── genres/
│   │   │   ├── dto/
│   │   │   ├── genres.controller.ts
│   │   │   └── genres.service.ts
│   │   │
│   │   ├── borrow-requests/
│   │   │   ├── dto/
│   │   │   ├── borrow-requests.controller.ts
│   │   │   ├── admin-borrow-requests.controller.ts
│   │   │   ├── borrow-requests.service.ts
│   │   │   └── fine-calculator.ts
│   │   │
│   │   ├── bookings/
│   │   │   ├── dto/
│   │   │   ├── spaces/
│   │   │   ├── admin-bookings/
│   │   │   ├── admin-spaces/
│   │   │   ├── bookings.controller.ts
│   │   │   └── bookings.service.ts
│   │   │
│   │   ├── prisma/
│   │   ├── app.module.ts
│   │   └── main.ts
│   │
│   ├── test/
│   ├── prisma7.config.ts
│   ├── package.json
│   └── .env.example
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── .env
│
└── CONTRIBUTIONS.md
└── DEPLOYMENT.md
└── README.md
```

The generated Prisma client is maintained under `api/src/generated/prisma` and should be regenerated from the schema when required.

---

## 8. Database Design

The system uses PostgreSQL as its relational database.

The Prisma schema defines six primary models and three enumerations.

### 8.1 User

Stores information about registered users.

Main fields:

- `id`
- `name`
- `email`
- `passwordHash`
- `role`
- `createdAt`
- `updatedAt`

Relationships:

- A user can have multiple borrowing requests.
- A user can have multiple study-space bookings.

Email addresses are unique.

### 8.2 Genre

Stores book categories.

Main fields:

- `id`
- `name`
- `slug`
- `createdAt`
- `updatedAt`

Relationships:

- A genre can contain multiple books.

Both genre names and slugs are unique.

### 8.3 Book

Stores library catalogue records.

Main fields:

- `id`
- `title`
- `author`
- `isbn`
- `totalCopies`
- `availableCopies`
- `genreId`
- `createdAt`
- `updatedAt`

Relationships:

- Each book belongs to one genre.
- A book can have multiple borrowing requests.

ISBN is unique.

### 8.4 BorrowRequest

Stores borrowing requests and their lifecycle information.

Main fields:

- `id`
- `userId`
- `bookId`
- `bookTitle`
- `bookAuthor`
- `status`
- `requestDate`
- `borrowedAt`
- `dueDate`
- `returnDate`
- `fineAmount`
- `createdAt`
- `updatedAt`

The title and author are stored as snapshots when a request is created.

This preserves the historical book information associated with a borrowing request.

Relationships:

- Each borrowing request belongs to one user.
- Each borrowing request references one book.

### 8.5 Space

Stores library study-space information.

Main fields:

- `id`
- `name`
- `description`
- `capacity`
- `isActive`
- `createdAt`
- `updatedAt`

Relationships:

- A space can have multiple bookings.

Space names are unique.

### 8.6 Booking

Stores study-space reservations.

Main fields:

- `id`
- `userId`
- `spaceId`
- `date`
- `startTime`
- `endTime`
- `status`
- `createdAt`
- `updatedAt`

Relationships:

- Each booking belongs to one user.
- Each booking references one space.

### 8.7 Enumerations

**Role**

```text
PATRON
LIBRARIAN
```

**BorrowStatus**

```text
REQUESTED
APPROVED
BORROWED
RETURNED
OVERDUE
CANCELLED
```

**BookingStatus**

```text
CONFIRMED
CANCELLED
COMPLETED
```

### 8.8 Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ BORROW_REQUEST : submits
    BOOK ||--o{ BORROW_REQUEST : requested_in
    GENRE ||--o{ BOOK : categorizes
    USER ||--o{ BOOKING : makes
    SPACE ||--o{ BOOKING : receives

    USER {
        int id PK
        string name
        string email UK
        string passwordHash
        enum role
    }

    GENRE {
        int id PK
        string name UK
        string slug UK
    }

    BOOK {
        int id PK
        string title
        string author
        string isbn UK
        int totalCopies
        int availableCopies
        int genreId FK
    }

    BORROW_REQUEST {
        int id PK
        int userId FK
        int bookId FK
        string bookTitle
        string bookAuthor
        enum status
        datetime requestDate
        datetime borrowedAt
        datetime dueDate
        datetime returnDate
        decimal fineAmount
    }

    SPACE {
        int id PK
        string name UK
        string description
        int capacity
        boolean isActive
    }

    BOOKING {
        int id PK
        int userId FK
        int spaceId FK
        date date
        time startTime
        time endTime
        enum status
    }
```

### 8.9 Database Constraints and Indexes

The database enforces uniqueness for:

- User email.
- Genre name.
- Genre slug.
- Book ISBN.
- Space name.

Important indexes include:

- `Book.genreId`
- `BorrowRequest.userId, status`
- `BorrowRequest.bookId, status`
- `BorrowRequest.status, requestDate`
- `Booking.userId, date`
- `Booking.spaceId, date, status`

Foreign-key relationships use restrictive deletion behaviour where referenced borrowing and booking records must be preserved.

---

## 9. Prerequisites

Before installing the project, ensure the following are available:

- Node.js.
- npm.
- Git.
- PostgreSQL database access through Neon or another compatible PostgreSQL provider.
- A code editor such as Visual Studio Code.
- Postman or another API testing tool (optional).

The backend and frontend are separate Node.js applications, each with its own dependencies.

---

## 10. Installation and Setup

### 10.1 Clone the Repository

```bash
git clone https://github.com/llavvy-design/library-management-system.git
```

Navigate into the project:

```bash
cd library-management-system
```

### 10.2 Install Backend Dependencies

```bash
cd api
npm install
```

### 10.3 Install Frontend Dependencies

Open another terminal at the repository root:

```bash
cd client
npm install
```

### 10.4 Configure Environment Variables

Create the backend `.env` file using `.env.example` as a starting point.

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Configure the required variables as described in the next section.

---

## 11. Environment Configuration

### 11.1 Backend Environment Variables

The backend uses environment variables for database connectivity and initial librarian configuration.

Add the following to `api/.env`:

```env
DATABASE_URL="your-neon-pooled-connection-string"
DATABASE_URL_UNPOOLED="your-neon-unpooled-connection-string"

LIBRARIAN_NAME="Library Administrator"
LIBRARIAN_EMAIL="librarian@example.com"
LIBRARIAN_PASSWORD="your-secure-password"
```

Variable descriptions:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Application and seed database connection |
| `DATABASE_URL_UNPOOLED` | Direct database connection used for Prisma migrations |
| `LIBRARIAN_NAME` | Name of the initial librarian |
| `LIBRARIAN_EMAIL` | Email address of the initial librarian |
| `LIBRARIAN_PASSWORD` | Initial librarian password |

The seed script requires all three librarian variables.

The librarian password must contain between 8 and 72 UTF-8 bytes.

**Security:** Do not commit `.env` files or expose database credentials, passwords or authentication secrets in source control.

### 11.2 Frontend Environment Variables

Create or update `client/.env`:

```env
VITE_API_URL=http://localhost:3000
```

This tells the frontend where to find the backend API during local development.

---

## 12. Database Setup and Migrations

The project uses Prisma 7 with a dedicated configuration file named `prisma7.config.ts`.

Run Prisma commands from the `api` directory.

### 12.1 Generate Prisma Client

```bash
npx prisma generate --config prisma7.config.ts
```

### 12.2 Apply Existing Migrations

For an existing database that needs the committed migrations applied:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

For development when creating a new migration after changing the schema:

```bash
npx prisma migrate dev --config prisma7.config.ts
```

### 12.3 Migration History

The project currently contains three migrations:

| Migration | Description |
|---|---|
| `20261113105220_init` | Initial users, genres, books and role enum |
| `20261120195053_add_user_password_hash` | Added user password-hash storage |
| `20261203144804_add_borrowing_and_bookings` | Added borrowing requests, study spaces, bookings and their status enums |

Migrations are stored in:

```text
api/prisma/migrations/
```

Avoid manually modifying an already-applied migration. Create a new migration when the database schema changes.

---

## 13. Database Seeding

The project provides a seed script at:

```text
api/prisma/seed.ts
```

The seed script creates or updates:

- One librarian account.
- Five book genres.
- Twenty-one sample books.

The librarian account is configured through environment variables.

The script hashes the librarian password with bcrypt before saving it.

### Run the Seed Script

From the `api` directory:

```bash
npx prisma db seed --config prisma7.config.ts
```

The Prisma configuration defines the seed command as:

```text
tsx prisma/seed.ts
```

### Seeded Genres

1. African Literature
2. Contemporary Fiction
3. Fantasy
4. Science Fiction
5. Historical Fiction

### Seeded Books

The initial catalogue contains 21 sample books across the five genres.

### Important Seeding Behaviour

The script uses Prisma `upsert` operations.

This means it creates records that do not exist and updates matching records based on:

- Librarian email.
- Genre slug.
- Book ISBN.

The librarian's name, password hash and role are updated when the seed runs.

The seed script does not create patron accounts or study spaces.

---

## 14. Running the Application

The frontend and backend must run simultaneously in separate terminals.

### 14.1 Start the Backend

Open a terminal:

```bash
cd api
npm run start:dev
```

The NestJS application runs locally at:

```text
http://localhost:3000
```

### 14.2 Start the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Vite provides the local frontend URL:

```text
http://localhost:5173
```

Open that address in a browser.

### 14.3 Production Build

Backend:

```bash
cd api
npm run build
```

Frontend:

```bash
cd client
npm run build
```

The frontend production build is generated in:

```text
client/dist/
```

---

## 15. API Documentation

The backend exposes REST API endpoints through NestJS controllers.

The default local API base URL is:

```text
http://localhost:3000
```

### 15.1 Authentication Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a patron |
| POST | `/auth/login` | Public | Authenticate a user |

#### Register

```http
POST /auth/register
Content-Type: application/json
```

Example request:

```json
{
  "name": "Test Patron",
  "email": "patron@example.com",
  "password": "SecurePassword123"
}
```

Validation:

- Name: 2–80 characters.
- Email: valid email, maximum 254 characters.
- Password: 8–72 characters.

Email addresses are normalized to lowercase.

#### Login

```http
POST /auth/login
Content-Type: application/json
```

Example request:

```json
{
  "email": "patron@example.com",
  "password": "SecurePassword123"
}
```

Successful authentication provides the authentication information used by protected endpoints.

### 15.2 Book Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/books` | Public | Retrieve books |
| GET | `/books/:id` | Public | Retrieve one book |
| POST | `/books` | Librarian | Create a book |
| PATCH | `/books/:id` | Librarian | Update a book |
| DELETE | `/books/:id` | Librarian | Delete a book |

#### Retrieve Books

```http
GET /books
```

Optional query parameters:

| Parameter | Description |
|---|---|
| `search` | Search catalogue records |
| `genreId` | Filter by genre |
| `page` | Page number; defaults to 1 |
| `limit` | Results per page; defaults to 10 and has a maximum of 100 |

Example:

```http
GET /books?search=Americanah&genreId=2&page=1&limit=10
```

#### Create a Book

```http
POST /books
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

Example request:

```json
{
  "title": "New Library Book",
  "author": "Example Author",
  "isbn": "9781234567890",
  "totalCopies": 5,
  "genreId": 1
}
```

#### Update a Book

```http
PATCH /books/1
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

Example request:

```json
{
  "totalCopies": 8
}
```

#### Delete a Book

```http
DELETE /books/1
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### 15.3 Genre Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/genres` | Retrieve genres |
| GET | `/genres/:id` | Retrieve one genre |
| POST | `/genres` | Create a genre |
| PATCH | `/genres/:id` | Update a genre |
| DELETE | `/genres/:id` | Delete a genre |

Example creation request:

```json
{
  "name": "Mystery",
  "slug": "mystery"
}
```

**Current implementation note:** The genre controller does not currently apply JWT or librarian role guards. This should be addressed as part of the security improvements described later in this document.

### 15.4 Borrowing Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/borrow-requests` | Authenticated | Submit a borrowing request |
| GET | `/borrow-requests/mine` | Authenticated | Retrieve personal requests |
| GET | `/admin/borrow-requests` | Librarian | Retrieve all requests |
| PATCH | `/admin/borrow-requests/:id` | Librarian | Update request status |

#### Create Borrowing Request

```http
POST /borrow-requests
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

Example:

```json
{
  "bookId": 6
}
```

#### Retrieve Personal Borrowing Requests

```http
GET /borrow-requests/mine
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### Retrieve All Borrowing Requests

```http
GET /admin/borrow-requests
Authorization: Bearer LIBRARIAN_ACCESS_TOKEN
```

#### Update Borrowing Status

```http
PATCH /admin/borrow-requests/1
Authorization: Bearer LIBRARIAN_ACCESS_TOKEN
Content-Type: application/json
```

Example:

```json
{
  "status": "APPROVED"
}
```

Valid statuses:

```text
REQUESTED
APPROVED
BORROWED
RETURNED
OVERDUE
CANCELLED
```

The service enforces valid lifecycle transitions.

### 15.5 Study Space Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/bookings/spaces` | Public | Retrieve public spaces |
| GET | `/bookings/spaces/:id` | Public | Retrieve a space |
| POST | `/bookings` | Authenticated | Create a booking |
| GET | `/bookings/mine` | Authenticated | Retrieve personal bookings |
| PATCH | `/bookings/:id/cancel` | Authenticated | Cancel a personal booking |

#### Create a Booking

```http
POST /bookings
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

Example:

```json
{
  "spaceId": 1,
  "date": "2026-12-10",
  "startTime": "09:00",
  "endTime": "11:00"
}
```

Validation:

- Space ID must be a positive integer.
- Date must use `YYYY-MM-DD`.
- Start and end times must use 24-hour `HH:mm` format.

#### Retrieve Personal Bookings

```http
GET /bookings/mine
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### Cancel a Booking

```http
PATCH /bookings/1/cancel
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### 15.6 Librarian Booking and Space Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/admin/bookings` | Librarian | Retrieve all bookings |
| PATCH | `/admin/bookings/:id/status` | Librarian | Update booking status |
| POST | `/admin/spaces` | Librarian | Create a space |
| GET | `/admin/spaces` | Librarian | Retrieve all spaces |
| GET | `/admin/spaces/:id` | Librarian | Retrieve one space |
| PATCH | `/admin/spaces/:id` | Librarian | Update a space |

#### Create a Space

```http
POST /admin/spaces
Authorization: Bearer LIBRARIAN_ACCESS_TOKEN
Content-Type: application/json
```

Example:

```json
{
  "name": "Main Study Room",
  "description": "A shared study room for library patrons.",
  "capacity": 30,
  "isActive": true
}
```

#### Update a Space

```http
PATCH /admin/spaces/1
Authorization: Bearer LIBRARIAN_ACCESS_TOKEN
Content-Type: application/json
```

Example:

```json
{
  "capacity": 35,
  "isActive": true
}
```

#### Update Booking Status

```http
PATCH /admin/bookings/1/status
Authorization: Bearer LIBRARIAN_ACCESS_TOKEN
Content-Type: application/json
```

Example:

```json
{
  "status": "COMPLETED"
}
```

Valid booking statuses:

```text
CONFIRMED
CANCELLED
COMPLETED
```

---

## 16. Authentication and Authorization

The backend uses JWT-based authentication integrated through Passport.

### Registration

A new patron can register through the registration endpoint.

Passwords are hashed with bcrypt before being stored.

### Login

A user provides their email and password. The backend verifies the credentials and issues authentication information.

### Protected Requests

Protected endpoints require an access token.

The frontend sends the token using the HTTP Authorization header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### Role-Based Authorization

The backend uses:

- `JwtAuthGuard` to authenticate users.
- `RolesGuard` to enforce role requirements.
- `Roles` decorator to specify permitted roles.

Librarian operations require the `LIBRARIAN` role where those guards are applied.

---

## 17. Book Borrowing Workflow

The borrowing module manages the lifecycle of a book request.

### Borrowing Status Lifecycle

```text
REQUESTED
    |
    v
APPROVED
    |
    v
BORROWED
    |
    v
RETURNED
```

Additional transitions include:

- `REQUESTED` → `CANCELLED`
- `APPROVED` → `CANCELLED`
- `BORROWED` → `OVERDUE`
- `OVERDUE` → `RETURNED`

`RETURNED` and `CANCELLED` are terminal statuses.

### Workflow Explanation

**Step 1: Request**

A patron selects a book and submits a borrowing request.

The request is recorded with the initial status `REQUESTED`.

The request also stores a snapshot of the book title and author.

**Step 2: Approval**

A librarian reviews the request.

If approved, the system checks book availability and updates inventory.

**Step 3: Issuing**

The librarian changes the status to `BORROWED`.

The system records the borrowing date and calculates the due date.

The default borrowing period is 14 days.

**Step 4: Returning**

The librarian processes the return by changing the status to `RETURNED`.

The system records the return date, calculates any applicable fine and restores the available book copy.

**Step 5: Overdue Monitoring**

The system refreshes overdue statuses during relevant borrowing retrieval operations.

Transactions and conditional inventory updates help protect stock consistency during borrowing transitions.

---

## 18. Fine Calculation

The borrowing module includes a fine calculator.

The default rate is:

```text
KES 10 per overdue day
```

The default borrowing period is:

```text
14 days
```

The fine is calculated using the overdue duration, with partial overdue days rounded up to a full day.

Formula:

```text
Fine = Overdue Days × Daily Fine Rate
```

Example:

| Overdue duration | Fine |
|---|---:|
| Not overdue | KES 0 |
| 1 day | KES 10 |
| 3 days | KES 30 |
| 7 days | KES 70 |

A loan returned on its due date does not incur a fine.

The fine calculator also supports a configurable daily rate.

Fine amounts are stored in the `BorrowRequest.fineAmount` field.

---

## 19. Study Space Booking Workflow

The booking module allows patrons to reserve library study spaces.

### Patron Workflow

1. Browse available spaces.
2. Select a study space.
3. Choose a reservation date.
4. Select a start time and end time.
5. Submit the reservation.
6. View personal bookings.
7. Cancel a reservation when needed.

### Librarian Workflow

1. Create library spaces.
2. Define capacity and descriptions.
3. Activate or deactivate spaces.
4. View all bookings.
5. Update booking statuses.

### Booking Statuses

| Status | Meaning |
|---|---|
| CONFIRMED | Booking is confirmed |
| CANCELLED | Booking has been cancelled |
| COMPLETED | Booking has been completed |

Space availability and reservation operations are managed by the backend booking service.

---

## 20. Testing and Quality Assurance

The project uses automated backend tests and frontend quality checks.

### 20.1 Backend Tests

Run the backend test suite:

```bash
cd api
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Generate test coverage:

```bash
npm run test:cov
```

Run end-to-end tests:

```bash
npm run test:e2e
```

### 20.2 Backend Linting

```bash
cd api
npm run lint
```

### 20.3 Frontend Linting

```bash
cd client
npm run lint
```

### 20.4 Production Builds

Backend:

```bash
cd api
npm run build
```

Frontend:

```bash
cd client
npm run build
```

### 20.5 Verified Project Checks

At the time of the latest documented development checks:

- Backend unit tests: 45 tests passed across 10 test files in the recorded development run.
- Backend e2e test: the configured e2e suite passed its root-route HTTP check; this is a limited health/HTTP check, not full end-to-end coverage of borrowing and booking workflows.
- Backend production build: passed.
- Frontend linting: passed.
- Frontend production build: passed.

These results describe the checks performed during development and should be rerun after subsequent code changes.

### 20.6 Manual Verification

The following workflows have been manually exercised during development:

- User authentication.
- Book catalogue access.
- Borrowing request creation.
- Librarian approval.
- Book issuing.
- Book return and inventory restoration.
- Fine calculation scenarios.
- Study-space browsing.
- Booking creation and cancellation.
- Frontend integration with backend APIs.

---

## 21. Security Considerations

The project incorporates several security-related measures.

### Implemented Measures

- Password hashing with bcrypt.
- JWT-based authentication.
- Role-based authorization on protected librarian routes.
- Request validation through class-validator.
- Input transformation through class-transformer.
- Global NestJS ValidationPipe with whitelist and transformation.
- Environment-based database configuration.
- Database constraints and foreign keys.
- Transactional inventory updates in borrowing workflows.

### Security Improvements to Address

The following items should be reviewed before a production deployment:

1. Apply appropriate authentication and librarian authorization guards to genre creation, updating and deletion.
2. Review all administrative endpoints to ensure that authorization is consistently applied.
3. Ensure production secrets are stored in a secure environment rather than source control.
4. Review CORS origins and restrict them to trusted frontend deployments.
5. Review password, JWT and session-related configuration for production requirements.
6. Consider rate limiting for authentication endpoints.
7. Review error responses to ensure sensitive implementation details are not exposed.
8. Validate booking business rules and concurrent reservation scenarios thoroughly.

The presence of authentication and validation mechanisms does not, by itself, establish that the entire application has undergone a formal security audit.

---

## 22. Current Implementation Status

The following table summarizes the implemented project areas.

| Module | Status |
|---|---|
| Authentication and registration | Implemented |
| JWT authentication | Implemented |
| Role-based access | Implemented on guarded routes |
| Book catalogue | Implemented |
| Book management | Implemented |
| Genre management | Implemented; authorization improvement outstanding |
| Borrowing requests | Implemented |
| Librarian borrowing management | Implemented |
| Book issuing and returns | Implemented |
| Inventory tracking | Implemented |
| Overdue monitoring | Implemented |
| Fine calculation | Implemented |
| Study-space catalogue | Implemented |
| Patron space reservations | Implemented |
| Librarian space management | Implemented |
| Librarian booking management | Implemented |
| Visual weekly study-space booking calendar | Implemented |
| Curated learning resources hub | Implemented |
| Librarian operational dashboard and insights | Implemented |
| Frontend/backend integration | Implemented |
| Live frontend deployment | Deployed on Vercel |
| Live backend deployment | Deployed on Render |
| Automated backend testing | Implemented |
| Production builds | Verified during development |

---

## 23. Known Limitations and Future Improvements

Potential future enhancements include:

- Strengthening authorization consistency across all administrative modules.
- Adding more comprehensive booking conflict and concurrency tests.
- Implementing email notifications for borrowing requests, approvals, due dates and overdue loans.
- Adding richer librarian reporting and analytics.
- Supporting advanced catalogue filters.
- Introducing book reviews and ratings.
- Adding reservation reminders.
- Improving audit logging for administrative actions.
- Adding deployment-specific configuration and monitoring.
- Expanding automated frontend and end-to-end test coverage.


---

## 24. Design Approach

The frontend uses a warm, library-inspired visual identity.

The interface is designed around the concept of a welcoming digital reading environment, with:

- Warm cream backgrounds.
- Sage-green accents.
- Muted orange highlights.
- Readable typography.
- Clear navigation.
- Responsive layouts.
- Distinct patron and librarian experiences.

The design aims to make library services approachable while maintaining clear information hierarchy and functional usability.

---

## 25. Live Deployment

The application is deployed as two separate services.

| Component | Hosting platform | Live URL |
|---|---|---|
| Frontend (React/Vite) | Vercel | https://the-reading-room-pi.vercel.app |
| Backend (NestJS API) | Render | https://reading-room-api-u23p.onrender.com |

The deployed frontend has been opened successfully in a browser. The backend root route returns the NestJS application response, and the deployed `/books` endpoint returns the paginated catalogue response. The learning resources page and authenticated patron/librarian navigation have also been checked.

**Hosting note:** The backend currently uses a Render free instance. It may spin down after inactivity, so the first request after an idle period can take longer.

For actual deployment configuration, environment-variable setup, build/start commands and deployment issues encountered, see [`DEPLOYMENT.md`](DEPLOYMENT.md). Do not place secret values in this repository.

---

## 26. SDG Alignment

### United Nations Sustainable Development Goal 4: Quality Education

The Reading Room aligns with **SDG 4 — Quality Education**, particularly the broader objective of supporting inclusive and equitable access to learning opportunities.

The project contributes through:
- **Access to learning materials:** the searchable library catalogue helps users discover books and educational reading materials.
- **Access to digital learning resources:** the Learning Resources hub brings together curated links to documentation, tutorials, open textbooks and other learning materials.
- **Access to shared learning environments:** study-space reservations and the weekly booking calendar help patrons make use of shared study facilities.
- **Independent learning support:** reading lists and saved resources help users organize materials for continued study.

The platform is a supporting digital service; it does not itself provide formal teaching, accreditation or guaranteed educational outcomes.

---

## 27. Screenshots

Screenshots captured from the deployed application in `docs/screenshots/`.

| Screenshot | File Name |
|---|---|
| Public home page and book discovery | `docs/screenshots/home-page.png` |
| Learning Resources hub | `docs/screenshots/learning-resources.png` |
| Patron weekly booking calendar | `docs/screenshots/patron-booking-calendar.png` |
| Librarian weekly booking calendar | `docs/screenshots/librarian-booking-calendar.png` |
| Librarian dashboard and insights | `docs/screenshots/librarian-dashboard.png` |
| Borrowing management | `docs/screenshots/borrowing-management.png` |

---

## 28. Author and Repository

**Project:** The Reading Room — Inclusive Digital Library and Learning Resource Management Platform

**Repository:** https://github.com/llavvy-design/library-management-system

**Developer:** Lavine Lornah

**Repository structure:** Separate React frontend and NestJS backend applications.

---
