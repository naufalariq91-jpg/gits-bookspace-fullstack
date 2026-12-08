# Assessment traceability

This maps the supplied assessment screenshots to implemented source. It is not a claim that all runtime behavior was verified.

| Requirement | Implementation |
|---|---|
| Backend framework | Express, backend/src |
| Environment config | backend/.env.example, config.js, root .env.example |
| JWT login/register/logout | auth.js with bcrypt and DB session revocation |
| Authenticated CRUD | app.js authentication middleware on all catalog routes |
| PostgreSQL or MySQL | PostgreSQL 16 via Compose |
| Seeder and migration | backend/prisma |
| ORM | Prisma |
| Full CRUD | catalog.js; GET list and detail, POST, PUT, DELETE |
| Robust validation | Zod, strict fields, ISBN checksum, DB constraints |
| Pagination/filter/sort | catalog.js and listSchema |
| Postman or Swagger | openapi.json + Swagger UI |
| Consistent JSON | http.js |
| Optional backend tests | validation.test.js, integration.js |
| Optional Docker deployment | Dockerfiles and docker-compose.yml |
| Frontend framework | Next.js App Router |
| Frontend env | frontend/.env.example |
| Authentication flow | auth.jsx, login.jsx, HttpOnly cookie |
| CRUD UI | catalog.jsx |
| Frontend validation | validation.mjs and auth form |
| Filter/pagination | catalog.jsx |
| API integration | Axios in lib/api.js |
| State management | React Context API in auth.jsx; local view state |
| UI library | Tailwind CSS and Lucide |
| Error handling | errorMessage, form errors, retry/loading/empty states |
| Optional frontend tests | tests/validation.test.mjs |
| Optional deployment | Local Docker; no public demo |
| Source and README | root + each component README |
| GitHub/GitLab URL | User must create repository and push source |

## Design assumptions

One book has one author and one publisher. All signed-in users can manage a shared catalog; no roles/ownership requested. ISBN, publication year, biography, address, description and dashboard are additional design choices. The catalog is not a public book storefront. The default deployment is local, not a production public service.
