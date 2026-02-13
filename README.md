# Multi-Tenant SaaS Platform - Project & Task Management

A production-ready, multi-tenant SaaS application where organizations (tenants) can register, manage teams, create projects, and track tasks with complete data isolation and role-based access control.

## Features

- **Multi-Tenancy**: Complete data isolation using `tenant_id` and unique subdomains.
- **Authentication**: JWT-based stateless authentication with secure password hashing.
- **Role-Based Access Control (RBAC)**: Super Admin, Tenant Admin, and User roles.
- **Subscription Management**: Free, Pro, and Enterprise plans with limits on users and projects.
- **Project Management**: Create, update, delete projects.
- **Task Management**: Assign tasks, set priorities and due dates, track status.
- **Audit Logging**: Comprehensive logging of critical actions for security and compliance.
- **Responsive UI**: Modern dashboard built with React and TailwindCSS.

## Technology Stack

### Backend
- **Node.js**: v18+
- **Express**: v4.18+
- **Database**: PostgreSQL 15
- **ORM**: Sequelize / Knex (TBD)
- **Containerization**: Docker

### Frontend
- **React**: v18+
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **State Management**: React Context / Redux (TBD)

## Architecture Overview

The system follows a typical 3-tier architecture:
1.  **Client**: React SPA communicating via REST API.
2.  **Server**: Node.js/Express API handling business logic, auth, and tenancy.
3.  **Database**: PostgreSQL storing relational data with foreign key constraints.


## Installation & Setup

### Prerequisites
- Docker & Docker Compose
- Node.js (for local dev without Docker)

### Running with Docker (Recommended)

1.  Clone the repository.
2.  Navigate to the project root.
3.  Run the application:
    ```bash
    docker-compose up -d
    ```
4.  Access the application:
    - **Frontend**: http://localhost:3000
    - **Backend API**: http://localhost:5000
    - **Database**: localhost:5432

The database will be automatically initialized with migrations and seed data.

### Environment Variables

See `.env.example` in the `backend` directory for a full list. Key variables include:
- `DATABASE_URL`: Connection string for PostgreSQL.
- `JWT_SECRET`: Secret key for signing tokens.
- `FRONTEND_URL`: URL of the frontend application (for CORS).

## API Documentation

See `docs/API.md` for detailed API documentation.

