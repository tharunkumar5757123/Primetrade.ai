# Primetrade.ai Backend Developer Assignment

This repository contains a full-stack internship assignment submission with:

- A Node.js + Express REST API
- JWT authentication with role-based access control
- Task CRUD APIs as the secondary entity
- Swagger docs and a Postman collection
- A React + Vite frontend for testing the protected flows

## Stack

- Backend: Node.js, Express, Mongoose, MongoDB, JWT, bcryptjs, express-validator
- Frontend: React, Vite
- API Docs: Swagger UI at `/docs`

## Project Structure

```text
backend/
  src/
    config/
    controllers/
    docs/
    middleware/
    models/
    routes/
    seeders/
    utils/
    validators/
frontend/
docs/
```

## Features Implemented

### Backend

- User registration and login
- Password hashing using `bcryptjs`
- JWT-based authentication
- Role-based access for `user` and `admin`
- Versioned API routes under `/api/v1`
- Task CRUD APIs
- Input validation and centralized error handling
- Default seeded admin user
- Swagger documentation

### Frontend

- Register and login flows
- Protected dashboard using JWT
- Create, update, list, and delete tasks
- Admin-only user directory view
- Success and error feedback from API responses

## Local Setup

### 1. Backend

Start MongoDB (choose one):

```bash
docker compose up -d
```

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Backend runs on `http://localhost:4000`

Swagger docs: `http://localhost:4000/docs`

Demo admin credentials:

- Email: `admin@primetrade.ai`
- Password: `Admin@123`

### 2. Frontend

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend runs on the Vite development server, usually `http://localhost:5173`

## API Endpoints

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

### Tasks

- `GET /api/v1/tasks`
- `GET /api/v1/tasks/:taskId`
- `POST /api/v1/tasks`
- `PUT /api/v1/tasks/:taskId`
- `DELETE /api/v1/tasks/:taskId`

### Admin

- `GET /api/v1/admin/users`

## Documentation

- Swagger UI: `http://localhost:4000/docs`
- Postman collection: [docs/postman_collection.json](/c:/Projects/Primetrade.ai/docs/postman_collection.json)

## Database Design

The API uses MongoDB via Mongoose. Configure the connection string using `MONGO_URI` in `backend/.env` (defaults to `mongodb://127.0.0.1:27017/primetrade`).

### Users

- `id` UUID primary key (stored as MongoDB document `_id`)
- `name` string
- `email` unique string
- `passwordHash` string
- `role` enum: `admin | user`
- timestamps

### Tasks

- `id` UUID primary key (stored as MongoDB document `_id`)
- `title` string
- `description` text
- `status` enum: `todo | in_progress | done`
- `priority` enum: `low | medium | high`
- `dueDate` datetime
- `ownerId` reference to users
- timestamps

## Security Notes

- Passwords are hashed before storage
- JWTs are validated on protected routes
- Role checks protect admin-only resources
- Request payloads are validated and sanitized
- `helmet` is enabled for common security headers
- Centralized error responses prevent leaking stack traces

## Scalability Note

This codebase is structured so it can evolve into a more scalable production system:

1. Split auth, task management, and admin features into dedicated modules or services.
2. Replace SQLite with PostgreSQL and add migrations for production readiness.
3. Add Redis for caching, rate limiting, and session/token blacklisting if needed.
4. Put the API behind a load balancer and run multiple stateless API instances.
5. Add structured logging, monitoring, and background jobs for async workflows.

## Assignment Notes

- Public registration always creates a `user` account.
- A seeded admin account is created on server startup from environment variables.
- Admin users can view all tasks and all users.
- Regular users can only access their own tasks.
