# BookSpace Web

Next.js App Router, React Context API, Axios, Tailwind CSS and Lucide icons. All protected content is gated by a server-verified session on startup; server-side access control is enforced by the API, not merely the UI.

```sh
cp .env.example .env.local
npm install
npm run dev
```

Start the backend first. Open http://localhost:3000. `NEXT_PUBLIC_API_BASE_URL=/api` and `API_PROXY_TARGET=http://localhost:4000` route browser requests through a same-origin Next.js rewrite. Use the default same-origin setup for HttpOnly cookie authentication. For Docker the build sets the proxy target to `http://backend:4000`.

`app/` contains the root page/layout, `components/` contains authentication, dashboard, catalog and dialogs, and `lib/` contains the API client and form validation. Navigation is a single-page workspace (tab state, not distinct URL paths). Tables scroll horizontally on narrow displays. Login/register, protected catalog, detailed view, create/edit/delete, validation feedback, search/filter/sort and pagination are provided. `npm test` runs client-side validation unit tests; `npm run build` verifies the production frontend build.
