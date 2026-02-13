# platform-admin-service

Platform admin backend (Express + TypeScript + Prisma + PostgreSQL).

## Features

- JWT auth (`register`, `login`, `me`)
- RBAC (`PLATFORM_ADMIN`, `INSTITUTE_ADMIN`)
- Institute / User / Student management
- Feature flag orchestration with external feature-flag-api
- Analytics (student statistics, monitoring)
- Audit log APIs

## Tech Stack

- Node.js + TypeScript
- Express
- Prisma + PostgreSQL
- JWT + bcrypt

## Project Structure

```text
src/
  modules/
    auth/
    institutes/
    users/
    students/
    featureFlags/
    analytics/
    audit/
  shared/
  infrastructure/
  config/
```

## Environment

Copy and edit `.env`:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/platform_admin?schema=public
JWT_SECRET=replace-with-strong-secret
JWT_EXPIRES_IN=1d
FEATURE_FLAG_API_URL=http://localhost:3000
FEATURE_FLAG_API_KEY=
FEATURE_FLAG_ADMIN_EMAIL=admin@example.com
FEATURE_FLAG_ADMIN_PASSWORD=password1234
```

## Run

```bash
npm install
npx prisma db push
npm run prisma:generate
npm run dev
```

- server: `http://localhost:4000`
- health: `GET /health`

## API (Base: `/api/v1`)

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Institutes
- `POST /institutes`
- `GET /institutes`
- `PATCH /institutes/:id`
- `DELETE /institutes/:id`

### Users
- `POST /users`
- `GET /users`

### Students
- `POST /students`

### Feature Flags
- `GET /feature-flags?instituteId=<uuid>`
- `PATCH /feature-flags/:flagKey/toggle`
- `PATCH /feature-flags/:flagKey`

### Analytics
- `GET /analytics/student-statistics`
- `GET /analytics/monitoring?limit=30`

### Audit
- `GET /audit?page=1&limit=20`
- `GET /audit/flags/:flagKey?page=1&limit=20`

## Notes

- 현재 저장소에는 Prisma migration 디렉터리가 없으므로 로컬 개발 시 `prisma db push` 기준으로 스키마를 맞춥니다.
- Institute admin은 자신의 institute 범위로 자동 스코프됩니다.

## Architecture

```mermaid
flowchart TD
  Client --> API[Express API /api/v1]
  API --> M1[Auth Module]
  API --> M2[Students/Users/Institutes]
  API --> M3[Analytics/Audit]
  API --> M4[FeatureFlags Module]
  M1 --> DB[(PostgreSQL via Prisma)]
  M2 --> DB
  M3 --> DB
  M4 --> EXT[feature-flag-api]
```
