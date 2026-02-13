# API Documentation

## Base URL
http://localhost:5000/api

## Authentication
All requests except `/auth/*` require `Authorization: Bearer <token>` header unless specified.

### Endpoints

#### Auth
- `POST /auth/register-tenant`: Register a new tenant organization.
    - Body: `{ tenantName, subdomain, adminEmail, adminPassword, adminFullName }`
- `POST /auth/login`: Login for users and admins.
    - Body: `{ email, password, tenantSubdomain (optional for super admin) }`
- `GET /auth/me`: Get current user info.

#### Tenants
- `GET /tenants/:tenantId`: Get tenant details and stats. (Requires Auth)

#### Projects
- `POST /projects`: Create a new project.
    - Body: `{ name, description }`
- `GET /projects`: List all projects for the tenant.
    - Query Params: `status`, `search`, `limit`
- `GET /projects/:projectId`: Get project details.

#### Tasks
- `POST /tasks`: Create a new task.
    - Body: `{ projectId, title, description, assignedTo, priority, dueDate }`
- `GET /tasks`: List tasks.
    - Query Params: `projectId`, `status`, `assignedTo`
- `PATCH /tasks/:taskId/status`: Update task status.
    - Body: `{ status: 'todo' | 'in_progress' | 'completed' }`

#### Users
- `GET /users`: List users in the tenant (Admin only).
- `POST /users`: Create a new user (Admin only).
    - Body: `{ email, fullName, password, role }`

## Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

## Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```
