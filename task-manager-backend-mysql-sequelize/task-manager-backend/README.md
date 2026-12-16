# Task Manager Backend (MySQL + Sequelize)

REST API for a task manager application using Node.js, Express, MySQL, Sequelize and JWT.

## Requirements
- Node.js 18+
- MySQL 8+ (or a compatible MySQL server)
- npm

## Setup

1. Create the database in MySQL:

```sql
CREATE DATABASE task_manager;
```

2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env` and update your MySQL credentials and JWT secret.

4. Start the API:

```bash
npm run dev
```

The server runs at `http://localhost:5000` by default. Sequelize creates the `Users` and `Tasks` tables automatically using `sequelize.sync()`.

## API response shape

Successful responses use `{ "success": true, "message": "...", "data": ... }`.
Errors use `{ "success": false, "message": "..." }`.

## Authentication

Register or log in to receive a JWT. Send it on protected endpoints:

```http
Authorization: Bearer YOUR_TOKEN
```

### Auth endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get current user (protected) |

Register body:
```json
{
  "name": "Jaydeep Patel",
  "email": "jaydeep@example.com",
  "password": "Password123"
}
```

Login body:
```json
{
  "email": "jaydeep@example.com",
  "password": "Password123"
}
```

### Task endpoints (all protected)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get current user's tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get one task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| PATCH | `/api/tasks/:id/complete` | Toggle pending/completed |

Create/update body example:
```json
{
  "title": "Learn Sequelize",
  "description": "Build task manager API",
  "priority": "high",
  "status": "pending",
  "dueDate": "2026-12-20"
}
```

GET `/api/tasks` supports optional query parameters:
- `status=pending|completed`
- `priority=low|medium|high`
- `sortBy=dueDate|createdAt`
- `order=ASC|DESC`

Example:
`GET /api/tasks?status=pending&priority=high&sortBy=dueDate&order=ASC`

## Notes
- Passwords are hashed with bcryptjs and never returned by the API.
- Each task is associated with its owner. Reads, updates and deletes are scoped to the authenticated user.
- JWT expiry is controlled by `JWT_EXPIRES_IN`.
- `sequelize.sync()` is convenient for development. For production, use Sequelize migrations instead of automatic schema synchronization.
