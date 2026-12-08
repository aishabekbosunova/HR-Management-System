# HRMS — Human Resource Management System

A full-stack web application for running day-to-day HR operations: employee records, departments, leave management, time tracking, shift scheduling, department tasks, and a complete recruiting pipeline (vacancies → candidates → interviews → offers).

The backend is a Spring Boot REST API secured with JWT and role-based access control. The frontend is a React + TypeScript single-page application.

## Tech Stack

**Backend** — [`hrms/`](hrms)

- Java 25, Spring Boot 4
- Spring Security with stateless JWT authentication (jjwt) and BCrypt password hashing
- Spring Data JPA / Hibernate, PostgreSQL
- Bean Validation, centralized exception handling
- OpenAPI 3 / Swagger UI (springdoc)
- Integration tests with JUnit 5, MockMvc and Spring Security Test
- Lombok, Maven

**Frontend** — [`frontend/`](frontend)

- React 19, TypeScript, Vite
- React Router, TanStack Query for server state, Zustand for auth state
- React Hook Form + Zod for form validation
- Axios with JWT request interceptor
- ESLint

## Features

- **Authentication** — login with username and password, JWT token (24 h lifetime). New user accounts are created only by an administrator.
- **Role-based access** — four roles (`ADMIN`, `HR_MANAGER`, `MANAGER`, `EMPLOYEE`), enforced on the server with method-level security and ownership checks.
- **Employees** — create, edit and view employee profiles, filter by department, link an employee profile to a user account.
- **Departments** — manage departments and assign a department manager.
- **Leave management** — employees submit leave requests; HR, administrators or the department manager approve or reject them.
- **Time tracking** — clock in / clock out (office or remote) and attendance reports for a date range.
- **Shift scheduling** — weekly shift planning per employee.
- **Department tasks** — assign tasks to employees of a department and mark them complete.
- **Recruiting** — publish vacancies (open vacancies are visible without login), accept applications with a resume upload (PDF / DOC / DOCX, signature-checked, up to 5 MB), schedule interviews with feedback and scores, send offers and track their status.

### Access Matrix

| Action | ADMIN | HR_MANAGER | MANAGER | EMPLOYEE |
|---|:-:|:-:|:-:|:-:|
| Create user accounts | ✅ | | | |
| Create / edit employees and departments | ✅ | ✅ | | |
| Delete employees and departments | ✅ | | | |
| View employees | all | all | own department | self |
| Approve leave requests | ✅ | ✅ | own department | |
| Attendance reports | all | all | own department | self |
| Shifts and tasks | ✅ | ✅ | own department | own |
| Recruiting | ✅ | ✅ | interview feedback | |

## Architecture

The backend follows a layered architecture: controllers handle HTTP and authorization, services contain the business rules, repositories handle persistence, and DTOs keep the API contract separate from JPA entities.

```
.
├── hrms/                          # Spring Boot backend
│   └── src/
│       ├── main/java/com/example/hrms/
│       │   ├── config/            # Security, CORS, OpenAPI, seed data
│       │   ├── controller/        # REST controllers, grouped by module
│       │   ├── dto/               # Request / response objects
│       │   ├── entity/            # JPA entities and enums
│       │   ├── exception/         # Global exception handler
│       │   ├── repository/        # Spring Data repositories
│       │   ├── security/          # JWT filter, token utilities, UserDetails
│       │   └── service/           # Business logic
│       ├── main/resources/        # application.properties, secrets template
│       └── test/                  # Integration tests (separate test database)
└── frontend/                      # React + Vite SPA
    └── src/
        ├── api/                   # Axios client with JWT interceptor
        ├── components/            # Layout, route guard
        ├── hooks/                 # TanStack Query hooks per module
        ├── pages/                 # Application screens
        ├── store/                 # Zustand auth store
        └── types/                 # Shared TypeScript types
```

## Getting Started

### Prerequisites

- JDK 25
- Node.js 20 or newer
- PostgreSQL 14 or newer

### 1. Create the databases

```sql
CREATE DATABASE hr_db;       -- application data
CREATE DATABASE hr_db_test;  -- used only by the test suite
```

The schema is created automatically on first start (`spring.jpa.hibernate.ddl-auto=update`).

### 2. Configure secrets

Secrets are kept out of version control. Copy the template and fill in your values:

```bash
cd hrms/src/main/resources
cp application-secrets.properties.example application-secrets.properties
```

```properties
DB_PASSWORD=your-postgres-password
JWT_SECRET=base64-key-of-at-least-256-bits   # e.g. openssl rand -base64 48
```

Every setting can also be overridden with an environment variable:

| Variable | Default | Description |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/hr_db` | JDBC URL of the database |
| `DB_USERNAME` | `postgres` | Database user |
| `DB_PASSWORD` | — | Database password |
| `JWT_SECRET` | — | Base64 key used to sign JWT tokens |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated list of allowed frontend origins |
| `UPLOAD_DIR` | `./uploads/resumes` | Directory for uploaded resumes |
| `TEST_DB_URL` | `jdbc:postgresql://localhost:5432/hr_db_test` | Database used by the tests |

### 3. Run the backend

```bash
cd hrms
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

The API is available at `http://localhost:8080/api`.

On first start the application seeds an administrator account (`admin` / `admin123`) and three departments (IT, HR, Finance). Change the administrator password for any non-local deployment.

### 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. If the backend runs on a different address, create `frontend/.env.local` based on [`frontend/.env.example`](frontend/.env.example) and set `VITE_API_URL`.

## API Documentation

Interactive documentation is generated with springdoc:

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI spec: `http://localhost:8080/v3/api-docs`

To call protected endpoints, obtain a token from `POST /api/auth/login` and paste it into **Authorize**.

### Main Endpoints

| Module | Endpoints |
|---|---|
| Auth | `POST /api/auth/login`, `POST /api/auth/register` (ADMIN) |
| Employees | `GET/POST /api/employees`, `GET /api/employees/me`, `GET/PUT/DELETE /api/employees/{id}` |
| Departments | `GET/POST /api/departments`, `GET/PUT/DELETE /api/departments/{id}` |
| Leave | `POST /api/leaves`, `GET /api/leaves/me`, `GET /api/leaves/pending`, `PUT /api/leaves/{id}/approve`, `PUT /api/leaves/{id}/reject` |
| Attendance | `POST /api/attendance/clock-in`, `POST /api/attendance/clock-out`, `GET /api/attendance/report` |
| Shifts | `GET/POST /api/shifts` |
| Tasks | `POST /api/tasks`, `PUT /api/tasks/{id}/complete`, `GET /api/tasks/department/{id}` |
| Vacancies | `GET/POST /api/vacancies`, `GET /api/vacancies/{id}`, `PUT /api/vacancies/{id}/status` |
| Candidates | `POST /api/candidates` (public, multipart), `GET /api/candidates/vacancy/{id}`, `GET /api/candidates/{id}`, `GET /api/candidates/{id}/resume`, `PUT /api/candidates/{id}/status` |
| Interviews | `POST /api/interviews`, `PUT /api/interviews/{id}/feedback`, `GET /api/interviews/candidate/{id}` |
| Offers | `POST /api/offers`, `PUT /api/offers/{id}/status`, `GET /api/offers/candidate/{id}` |

Errors are returned with meaningful HTTP status codes: `400` for validation errors, `401` for invalid credentials or a missing token, `403` for insufficient permissions, `409` for invalid state transitions, and `413` for oversized uploads.

## Security

- Passwords are hashed with BCrypt; authentication is stateless (JWT in the `Authorization: Bearer` header).
- Authorization is checked on the server for every request, both by role (`@PreAuthorize`) and by data ownership (for example, a manager can only approve leave for their own department).
- Secrets are loaded from an untracked file or environment variables, never from the repository.
- CORS is restricted to configured frontend origins.
- Uploaded resumes are validated by extension and file signature, stored under random names, and can be downloaded only by HR and administrators.

## Testing

The backend has integration tests covering authentication, employee management, leave, attendance, shifts, tasks and the recruiting workflow, including authorization rules. They run against the separate `hr_db_test` database, which is recreated on each run, so application data is never affected.

```bash
cd hrms
./mvnw test
```

Frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

## Production Build

```bash
# Backend: produces hrms/target/hrms-0.0.1-SNAPSHOT.jar
cd hrms
./mvnw clean package -DskipTests
java -jar target/hrms-0.0.1-SNAPSHOT.jar

# Frontend: produces static files in frontend/dist/
cd frontend
npm run build
```
