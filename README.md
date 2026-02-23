# Task Management API

Production-ready NestJS REST API for task management with JWT authentication, role-based access, PostgreSQL, and Swagger documentation.

## Features

- **User Management**: Register, login, logout, refresh token
- **Role-based Access**: Users manage their own tasks; Admins can view/update any task
- **Tasks Module**: Full CRUD with soft delete, pagination, and ownership
- **Database**: PostgreSQL with Sequelize ORM (tables via `synchronize: true`)
- **Security**: bcrypt password hashing, JWT access + refresh tokens
- **Documentation**: Swagger API docs at `/api/docs`
- **Validation**: class-validator with global validation pipe

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   ```bash
   cp .env.example .env
   # Edit .env: DB credentials, JWT_SECRET, token expiry
   ```

3. **Create database**

   ```sql
   CREATE DATABASE weenggs_tasks;
   ```

4. **Start the application** (tables are created automatically via Sequelize sync)
   ```bash
   npm run start:dev
   ```

## API Endpoints

### Authentication (Public)

| Method | Endpoint         | Description                     |
| ------ | ---------------- | ------------------------------- |
| POST   | `/auth/register` | Register new user               |
| POST   | `/auth/login`    | Login → access + refresh tokens |
| POST   | `/auth/logout`   | Revoke refresh token            |
| POST   | `/auth/refresh`  | Get new access + refresh tokens |

### Tasks (require Bearer token)

| Method | Endpoint     | Description                          |
| ------ | ------------ | ------------------------------------ |
| GET    | `/tasks`     | List tasks (users: own, admins: all) |
| GET    | `/tasks/:id` | Get task by ID                       |
| POST   | `/tasks`     | Create task                          |
| PATCH  | `/tasks/:id` | Update task                          |
| DELETE | `/tasks/:id` | Soft delete task                     |

## Permissions

- **USER**: Can only view, create, update, and delete their own tasks
- **ADMIN**: Can view, update, and delete any task

## Default Admin (created by migration)

- **Email**: admin@example.com
- **Password**: Admin@123

**Change this password in production!**

## Example: Register & Login

```bash
# Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"SecurePass123!","name":"John Doe"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"SecurePass123!"}'
```

Response includes `tokens.accessToken` and `tokens.refreshToken`.

## Example: Refresh Token

```bash
curl -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<your-refresh-token>"}'
```

## Example: Create Task

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access-token>" \
  -d '{"title":"My Task","description":"Task description"}'
```

## Commands

| Command              | Description          |
| -------------------- | -------------------- |
| `npm run start:dev`  | Start in watch mode  |
| `npm run build`      | Build for production |
| `npm run start:prod` | Run production build |
| `npm run test`       | Run unit tests       |
| `npm run test:cov`   | Tests with coverage  |

## Project Structure

```
src/
├── auth/           # Register, login, logout, refresh, JWT strategy
├── users/          # User & refresh token entities, repository
├── tasks/          # Tasks CRUD with ownership
├── common/         # Decorators (Roles, CurrentUser), enums, utils
├── database/       # Config, migrations
└── main.ts
```

## Swagger

Open [http://localhost:3000/api/docs](http://localhost:3000/api/docs) for interactive API docs. Use the Authorize button with your `accessToken`.
