# BookSpace API

Express REST API with Prisma/PostgreSQL, Zod, JWT and Swagger.

## Local setup

```sh
cp .env.example .env
# Set DATABASE_URL and JWT_SECRET (generate with openssl rand -hex 32)
npm install
npm run generate
npm run migrate
npm run seed
npm run dev
```

The database must exist before migration. `npm run migrate` applies checked-in migration SQL; for new schema changes use `npx prisma migrate dev --name descriptive_name` against a development DB. `npm run seed` adds local demo data without replacing existing books or user passwords. Do not seed production. The API base URL defaults to `http://localhost:4000/api`. The Swagger interface is `/docs/`. Environment variable definitions are in `.env.example`.

## Modules

- `src/app.js`: middleware, health and Swagger, route mounting.
- `src/auth.js`: register/login, bcrypt, JWT, DB-backed session verification/revocation.
- `src/catalog.js`: shared CRUD handlers, filtering, sorting and pagination.
- `src/validation.js`: input schemas and ISBN checksum.
- `src/http.js`: common success and error format.
- `prisma/`: schema, migration, idempotent demo seeder.
- `tests/`: unit tests and local integration smoke tests.

## Endpoints

| Method | Path | Auth |
| --- | --- | --- |
| GET | /api/health | No |
| POST | /api/auth/register | No |
| POST | /api/auth/login | No |
| GET | /api/auth/me | Yes |
| POST | /api/auth/logout | Yes |
| GET, POST | /api/books, /api/authors, /api/publishers | Yes |
| GET, PUT, DELETE | /api/books/:id, /api/authors/:id, /api/publishers/:id | Yes |

PUT replaces editable fields; it is not PATCH. List queries accept `page`, `limit` (1–100), `search`, `sortBy`, `sortOrder`; book lists also accept `authorId` and `publisherId`. Successful responses use `{success:true,data,meta?}` and failures use `{success:false,message,details?}`.

Tests: `npm test`, then `npm run test:integration` against an existing local API/database. See root README and docs/API.md.
