# API walkthrough

Swagger UI: `http://localhost:4000/docs/`. The full OpenAPI definition is `backend/src/openapi.json` (also served at `/api/openapi.json`). Use the following commands against a seeded local instance.

```sh
curl -s http://localhost:4000/api/health
curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' -H 'X-Auth-Mode: bearer' \
  -d '{"email":"demo@bookspace.example","password":"DemoBookspace2026!"}'
# Copy data.token from the response:
TOKEN='paste_token_here'
curl -s 'http://localhost:4000/api/books?page=1&limit=5&search=habit&sortBy=title&sortOrder=asc' \
  -H "Authorization: Bearer $TOKEN"
curl -s http://localhost:4000/api/authors -H "Authorization: Bearer $TOKEN"
curl -s http://localhost:4000/api/publishers -H "Authorization: Bearer $TOKEN"
```

Create a book with valid author and publisher IDs from the previous calls and an unused valid ISBN. Example body (replace IDs as needed):

```json
{"title":"Example book","isbn":"0306406152","authorId":1,"publisherId":1,"publishedYear":2026,"description":"Demo record"}
```

Send to `POST /api/books` with the Authorization header. Use `GET /api/books/{id}` to view, `PUT /api/books/{id}` to update the full editable body, and `DELETE /api/books/{id}` to remove. Author bodies use `name`, optional `biography`; publisher bodies use `name`, optional `address`. The same CRUD methods apply to each resource.

```sh
curl -s -X POST http://localhost:4000/api/auth/logout -H "Authorization: Bearer $TOKEN"
# Must now return 401:
curl -i http://localhost:4000/api/books -H "Authorization: Bearer $TOKEN"
```

Status codes: 200 success, 201 created, 400 invalid input, 401 no/invalid session, 403 rejected origin, 404 unknown record, 409 unique or relationship conflict, 429 auth rate limit, 500 unexpected server error. Examples and schemas are available in Swagger.
