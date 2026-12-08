# Verification checklist

Run on your local machine before submission. These are manual checks to perform, not completed test claims.

- [ ] `docker compose ps`: DB and backend healthy, frontend running.
- [ ] API health returns 200. Swagger renders and lists all endpoints.
- [ ] Login with demo account; incorrect password shows an error.
- [ ] Register a new email; duplicate email and invalid input show errors.
- [ ] Dashboard totals are real API counts; recent books are visible.
- [ ] Create, view, edit and delete an author and a publisher.
- [ ] Create a valid ISBN book with those linked records; edit and view it.
- [ ] Reject missing author/publisher, malformed ISBN and duplicate ISBN.
- [ ] Search by title/ISBN/author/publisher; combine author and publisher filters.
- [ ] Change page size and sort; use next/previous; verify empty results.
- [ ] Deleting a linked author/publisher shows a 409; delete book, then remove relations.
- [ ] Reload while logged in; the session persists. Sign out and reload; catalog is inaccessible.
- [ ] Call API without token (401), then verify a logged-out token is rejected.
- [ ] Check desktop/mobile layout, dialogs, keyboard navigation and horizontal table scrolling.
- [ ] Run backend/frontend `npm test`, backend integration tests and `npm run build`.
- [ ] Verify `.env` files are ignored, package-lock.json files are included after install, and README steps work in a fresh clone.
