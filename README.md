# ESTA Enterprise — Sprint 1

The production foundation for ESTA, a multi-tenant business operating system.

## Included

- Next.js 15 dashboard (`frontend`)
- NestJS API (`backend`)
- PostgreSQL, Redis, MinIO, and the API/UI via Docker Compose
- Prisma schema for tenants, users, roles, branches, and refresh sessions
- JWT access/refresh authentication and role guards

## Run locally

1. Copy the environment example: `Copy-Item .env.example .env`
2. Start the platform: `docker compose up --build`
3. Open `http://localhost:3000`; API documentation is at `http://localhost:3001/api/docs`.

The initial database migration runs automatically in the API container. Use the registration endpoint to create the first organization administrator.

## Default local services

| Service | Address |
| --- | --- |
| Web | http://localhost:3000 |
| API | http://localhost:3001/api |
| Swagger | http://localhost:3001/api/docs |
| MinIO Console | http://localhost:9001 |

Never use the example secrets outside local development.
