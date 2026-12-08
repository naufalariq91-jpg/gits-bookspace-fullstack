# BookSpace — Publishing Catalog

Fullstack technical assessment for a publishing catalog. Authenticated users manage books, authors and publishers using an Express REST API and a responsive Next.js interface.

## Stack

Node.js 22+, Express 5, PostgreSQL 16, Prisma 6, JWT, Zod, Next.js 15, React 19, Axios, Context API, Tailwind CSS, Swagger/OpenAPI. JavaScript (ES modules in the API). Docker Compose is provided for local evaluation.

## Quick start (macOS / Windows / Linux)

Install Docker Desktop (with Docker Compose v2), start its engine, and run from the project root:

```sh
bash scripts/setup-local.sh
```

The script creates `.env` with random local secrets if it does not exist, builds the containers and starts PostgreSQL, the API and web app. The API runs migrations and seeds demo data on startup. Alternatively, copy `.env.example` to `.env`, replace the JWT secret with `openssl rand -hex 32`, set an URL-safe database password, then run `docker compose up --build -d`.

| Service | Address |
| --- | --- |
| Web application | http://localhost:3000 |
| Swagger API docs | http://localhost:4000/docs/ |
| API health | http://localhost:4000/api/health |

Local demo account (generated script defaults): `demo@bookspace.example` / `DemoBookspace2026!`. These credentials are for local evaluation only; do not expose this deployment publicly. You can register a new account on the login page. All authenticated users share the catalog, as the assessment does not specify ownership or roles.

```sh
docker compose ps
docker compose logs -f backend frontend
docker compose down                # preserves database volume
# docker compose down -v           # destructive: deletes all local data
```

If port 3000 or 4000 is already occupied, stop the other application first. Use `localhost`, not `127.0.0.1`, for the browser URLs, because allowed browser origins are configured explicitly. The default Compose port bindings are loopback-only for local evaluation.

## Run without Docker

Install Node.js 22 and PostgreSQL. Create a local PostgreSQL database and user (or use your existing local database) and update `backend/.env` with its connection URL. Example commands in `psql` as an administrator:

```sql
CREATE USER bookspace WITH PASSWORD 'bookspace_local';
CREATE DATABASE bookspace OWNER bookspace;
```

Terminal 1 (from project root):

```sh
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL and a random JWT_SECRET (openssl rand -hex 32)
npm install
npm run generate
npm run migrate
npm run seed
npm run dev
```

Terminal 2 (from project root):

```sh
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. For a production-mode local frontend build: `npm run build && npm start` in `frontend`. Use the environment variables before building because the Next.js proxy target and public API URL are build-time settings in a production build.

## Architecture

```mermaid
flowchart LR
    Browser[Next.js UI + Context API] -->|Axios / same-origin proxy| API[Express REST API]
    API --> Auth[JWT + session check + validation]
    Auth --> ORM[Prisma ORM]
    ORM --> DB[(PostgreSQL)]
```

```mermaid
erDiagram
    USER ||--o{ SESSION : owns
    AUTHOR ||--o{ BOOK : writes
    PUBLISHER ||--o{ BOOK : publishes
```

The assessment requires one publisher per book and one author can have many books. We model one required author per book as a simplifying assumption, because co-authorship is not specified. Both foreign keys are non-null. An author/publisher linked to a book cannot be deleted until books are reassigned/deleted (HTTP 409). ISBN is unique, normalized and checksum-validated (ISBN-10 or ISBN-13); publication year and descriptive fields are optional. These field choices are design decisions rather than explicit assessment requirements.

## API and security

All catalog endpoints require authentication. Passwords are hashed with bcrypt. HS256 JWTs are validated for signature, issuer, audience and expiration, and a PostgreSQL session row enables server-side revocation on logout. Browser authentication uses an HttpOnly, SameSite=Strict cookie (Secure when configured for HTTPS). State-changing browser requests reject unapproved Origin headers. Auth endpoints are rate-limited. Catalog list parameters are whitelisted and Prisma uses parameterized queries. API secrets are never exposed to the client. For production, use HTTPS, `COOKIE_SECURE=true`, suitable trusted-proxy/rate-limiting configuration, rotated secrets and no demo credentials; this package is configured for local review, not a hardened public deployment.

Swagger: http://localhost:4000/docs/. For a bearer token, call `POST /api/auth/login` with `X-Auth-Mode: bearer`, then copy `data.token` into Swagger's **Authorize** field (or use `Authorization: Bearer <token>`). Browser UI uses cookies instead. `POST /api/auth/logout` invalidates the current session. See [backend README](backend/README.md) and [API examples](docs/API.md).

## Tests

After installing dependencies, run `npm test` in both `backend` and `frontend`. Run backend integration tests against a running **local** API and its database using `npm run test:integration` in `backend` (or `docker compose exec backend npm run test:integration`). Integration tests create and clean up their own records, and exercise unauthorized access, authentication, CRUD, pagination/filtering, invalid input, duplicate ISBN, foreign-key conflicts and logout revocation. Build the frontend (`npm run build`) and execute the manual UI checklist in [docs/QA.md](docs/QA.md).

## Repository structure

```
backend/          Express API, Prisma schema/migrations, seed, Swagger, tests
frontend/         Next.js UI, Context API, Axios, Tailwind, unit tests
docs/             API usage, QA checklist, requirement mapping
scripts/          local setup script
docker-compose.yml
.env.example
```

See [requirement mapping](docs/REQUIREMENTS.md) for a traceability checklist. Never commit `.env`, `.env.local`, `node_modules` or `.next`. Commit package lockfiles after installing and verifying the dependencies locally; this package was prepared without registry access, so lockfiles were not generated. No public demo is deployed. Before submitting, confirm the employer's AI-assistance policy, run the application and tests yourself, and make sure you understand and can explain the implementation.
