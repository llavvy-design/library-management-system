# Individual Contributions

## Project

**Project name:** The Reading Room — An Inclusive Digital Library and Learning Resource Management Platform
**Contribution type:** Individual capstone project
**Repository:** https://github.com/llavvy-design/library-management-system
**Live frontend:** https://the-reading-room-pi.vercel.app
**Live backend API:** https://reading-room-api-u23p.onrender.com

## 1. Project planning and direction

I planned and developed The Reading Room as an individual capstone project. I defined its purpose as a digital library and learning-resource platform intended to support access to educational materials and shared study facilities.

I aligned the project with **United Nations Sustainable Development Goal 4 (Quality Education)**. The project supports this goal through book discovery, borrowing workflows, curated learning resources, and access to bookable study spaces.

I also planned the advanced feature for the capstone: a visual weekly study-space booking calendar.

## 2. Backend development

I worked on the NestJS backend and its integration with Prisma and PostgreSQL. My contributions included:

- Implementing and maintaining REST API functionality for the library application.
- Working with the data models for users, books, genres, borrowing requests, study spaces, and bookings.
- Supporting role-based access for patrons and librarians.
- Implementing book catalogue operations and librarian book-management functionality.
- Supporting borrowing-request and circulation workflows.
- Implementing study-space booking operations, including booking retrieval and cancellation.
- Adding validation and booking-conflict checks, including protection against overlapping confirmed bookings for the same study space and date.
- Supporting librarian booking-management actions.
- Configuring Prisma migrations and the production database connection.

## 3. Frontend development and user experience

I developed and refined the React frontend using Vite. My contributions included:

- Building and maintaining the application's pages, navigation, and reusable interface components.
- Supporting authentication-aware and role-aware navigation for patrons and librarians.
- Maintaining the visual identity of The Reading Room, using a warm cream, sage-green, and muted-orange palette.
- Improving the layout and usability of the book catalogue and library workflows.
- Checking the application at different stages of development and correcting interface issues.

## 4. Advanced feature: Visual Weekly Study-Space Booking Calendar

I designed and implemented the visual weekly booking calendar as the project's advanced feature.

The feature includes:

- A Monday-to-Sunday weekly calendar.
- Previous-week, next-week, and Today navigation.
- A 24-hour time grid with booking blocks positioned according to their scheduled times.
- A patron view of the patron's own bookings.
- A librarian view of bookings across the study spaces.
- A study-space filter for librarians.
- Booking details, including patron information in the librarian view.
- Patron cancellation and librarian booking-status actions.
- Visual status distinctions and responsive presentation.

I also tested the calendar views for both patron and librarian roles during development.

## 5. Learning Resources Hub

I implemented a Learning Resources page to extend the platform beyond book circulation.

My work included:

- Organizing curated learning resources into subject categories.
- Adding search and category-based browsing.
- Linking to external learning resources and official documentation.
- Supporting locally saved resources in the interface.

## 6. Librarian dashboard and insights

I enhanced the librarian dashboard to provide an overview of library activity and inventory.

The dashboard includes information such as:

- Book titles and total copies.
- Available and unavailable copies.
- Availability percentage.
- Study-space counts.
- Borrowing-request distribution.
- Study-space booking distribution.
- Most-requested books.
- Recorded fines.

I maintained the borrowing-management interface alongside the dashboard information.

## 7. Testing, debugging, and quality checks

I carried out development checks and debugging across the application.

The recorded backend checks included:

- Unit tests: **45 tests passed** across 10 test files.
- E2E tests: **1 test passed**. The current e2e test checks the root HTTP endpoint; it is not a complete end-to-end test of all borrowing and booking workflows.
- Backend lint: completed with zero warnings and zero errors.
- Backend build: completed successfully.

The recorded frontend checks included:

- ESLint: completed without reported errors.
- Vite production build: completed successfully.
- Manual checks of patron and librarian calendar views.
- Manual checks of the Learning Resources page and librarian interface.

I also reviewed the application after deployment. The production checks documented in `DEPLOYMENT.md` describe the pages and interactions that were actually checked.

## 8. Deployment

I configured and deployed the application using:

- **Render** for the NestJS backend.
- **Vercel** for the Vite/React frontend.
- **Neon** for the PostgreSQL database.
- **GitHub** for source control and deployment integration.

I configured the production environment variables, deployment build and start commands, and Prisma migration command. I verified that the deployed API could return book data and that the frontend loaded at its public URL.

Deployment configuration and verification details are recorded in `DEPLOYMENT.md`.

## 9. Documentation and submission preparation

I prepared and updated the project documentation, including:

- `README.md` — project overview, features, technology stack, setup guidance, screenshots, testing information, and live links.
- `DEPLOYMENT.md` — hosting configuration, environment variables, deployment commands, verification, and operational notes.
- `CONTRIBUTIONS.md` — this individual contribution record.

I also captured application screenshots for the project documentation.

## 10. Individual contribution statement

I completed the planning, implementation, testing, debugging, deployment, and documentation work for this capstone project individually. The work recorded here describes my own contributions. No additional team members or peer contributions are claimed.

---