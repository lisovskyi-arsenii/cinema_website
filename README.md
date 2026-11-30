# Cinema Website

[![Frontend](https://github.com/lisovskyi-arsenii/cinema_website/actions/workflows/frontend.yml/badge.svg)](https://github.com/lisovskyi-arsenii/cinema_website/actions/workflows/frontend.yml)
[![Backend](https://github.com/lisovskyi-arsenii/cinema_website/actions/workflows/backend.yml/badge.svg)](https://github.com/lisovskyi-arsenii/cinema_website/actions/workflows/backend.yml)

A single-page cinema website: films, halls, schedule, online ticket booking and film reviews.
Course project in web development. The user interface is in Ukrainian.

## Features

- **Home page:** image slider, films showing now and coming soon
- **Catalogue:** search, filters, sorting and client-side pagination (10 films per page)
- **Film page:** description, screenings, reviews, sharing in social networks
- **Schedule:** screenings grouped by film for the next 14 days
- **Booking:** seat map of the hall, up to 8 seats per purchase (payment is simulated)
- **Personal account:** tickets split into upcoming and past screenings
- **Cinema section:** about, halls and a gallery of 300×300 images, with a multi-level side menu
- **Contacts:** location on an OpenStreetMap map
- **Sign-in:** email and password, or Google
- Responsive layout, breadcrumbs, loading skeletons, screens for errors and empty results

## Tech stack

| Part | Technologies |
|---|---|
| Frontend | React 19 (React Compiler), TypeScript, Vite, React Router, TanStack Query, Sass, Leaflet, Vitest, ESLint |
| Backend | Java 25, Spring Boot 4.2, Spring Data JPA, Spring Security (OAuth2, JWT), Flyway |
| Database | PostgreSQL ([Neon](https://neon.tech) in production, Docker locally) |
| Deployment | Vercel (frontend), Render (backend: GraalVM native image built by GitHub Actions) |

## Project structure

```
.
├── frontend/                 React application
│   ├── public/images/        posters, gallery and hall photos (sources in CREDITS.md)
│   ├── src/
│   │   ├── app/              router and menus
│   │   ├── api/              HTTP client and API calls
│   │   ├── components/       reusable components
│   │   ├── features/         code grouped by feature: auth, booking, movies, reviews, schedule
│   │   ├── pages/            one component per route
│   │   ├── hooks/, utils/    shared logic
│   │   ├── styles/           SCSS: abstracts, base, layout, components, features, pages
│   │   └── __tests__/        interface behaviour tests (other tests sit next to the code)
│   └── vercel.json           proxy to the backend and caching rules
├── backend/                  Spring Boot application
│   ├── src/main/java/        packages: auth, user, movie, hall, screening, booking, review, shared
│   ├── src/main/resources/   configuration and Flyway migrations
│   ├── Dockerfile.native     production image
│   ├── Dockerfile.jvm        JVM image
│   └── Makefile              common commands
├── scripts/demo-data.mjs     fills a running site with demo viewers, reviews and tickets
└── render.yaml               Render Blueprint of the backend
```

## Running locally

### Requirements

- JDK 25
- Node.js 22.22.2+, 24.15+ or 26+
- [pnpm](https://pnpm.io)
- Docker (local database and tests)

### 1. Backend

```bash
cd backend
cp .env.example .env     # then fill in the values, see below
make up                  # local PostgreSQL on port 5432
make run                 # http://localhost:8080
```

Flyway creates the schema on start. With `SEED_ENABLED=true` (the default) the application adds
films, halls and screenings for the next 14 days that are missing.

| Variable | Required | Description |
|---|---|---|
| `JWT_SIGNING_KEY` | yes | generate with `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | for Google sign-in | OAuth client from Google Cloud Console |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | no | external database; without them the local one is used |
| `FRONTEND_URL` | no | where Google sign-in returns to, default `http://localhost:5173` |
| `APP_TIMEZONE` | no | cinema time zone, default `Europe/Kyiv` |
| `SEED_ENABLED` | no | demo catalogue, default `true` (fixed at build time in the native image) |

For local Google sign-in add `http://localhost:8080/login/oauth2/code/google` to the
authorised redirect URIs of the OAuth client: Google returns to the backend, which then
redirects to `FRONTEND_URL`.

### 2. Frontend

```bash
cd frontend
pnpm install
pnpm dev                 # http://localhost:5173, /api and OAuth paths are proxied to the backend
```

### 3. Demo content (optional)

Adds invented viewers (`@example.com`), reviews and ticket purchases through the public API.
It can be run again safely. The data can only be removed with SQL.

```bash
DEMO_PASSWORD=<8-16 characters> node scripts/demo-data.mjs http://localhost:8080
```

## Tests and builds

| Command | What it does |
|---|---|
| `cd frontend && pnpm test` | frontend tests (Vitest) |
| `cd frontend && pnpm lint` | ESLint |
| `cd frontend && pnpm build` | type check and production build into `dist/` |
| `cd frontend && pnpm preview` | serves the production build on port 4173 |
| `cd backend && make test` | backend tests on Testcontainers (needs Docker) |
| `cd backend && make jar` | executable jar |
| `cd backend && make build-prod` | native Docker image |

## Performance audit

Measurements, fixes (one commit each) and evidence: [frontend/report/REPORT.md](frontend/report/REPORT.md) (in Ukrainian).

## Continuous integration

GitHub Actions runs on every push to `main` and on pull requests that touch the part concerned.

| Workflow | Steps |
|---|---|
| [Frontend](.github/workflows/frontend.yml) | frozen install, ESLint, tests, type check and production build |
| [Backend](.github/workflows/backend.yml) | tests on Testcontainers, executable jar; the test report is kept if they fail |
| Backend, `main` only | builds the native image, starts it against PostgreSQL, uses the API, publishes it to GitHub Container Registry |

## API

Base path: `/api/v1`. Requests that change data need the CSRF header
`X-XSRF-TOKEN` with the value of the `XSRF-TOKEN` cookie.

| Method and path | Access |
|---|---|
| `GET /movies`, `/movies/{id}`, `/movies/{id}/reviews` | public |
| `GET /halls`, `/halls/{id}` | public |
| `GET /screenings?movieId=&date=`, `/screenings/{id}`, `/screenings/{id}/seats` | public |
| `GET /me` (`204` for a visitor who is not signed in) | public |
| `POST /auth/register`, `/auth/login`, `/auth/refresh` | public |
| `POST /auth/logout` | public, clears the session cookies |
| `POST /movies/{id}/reviews` | signed in |
| `POST /bookings`, `GET /bookings/me` | signed in |

Google sign-in starts at `/oauth2/authorization/google`.

Sessions use two `HttpOnly`, `Secure` cookies: a 15-minute access token and a 7-day refresh token.

## Deployment

The browser must see the frontend and the backend on **one domain**, otherwise the session cookies
do not work. Vercel serves the frontend and forwards `/api`, `/oauth2` and `/login/oauth2` to Render.

1. **Image:** a push to `main` publishes `ghcr.io/lisovskyi-arsenii/cinema-backend:latest`.
   Make the package public once (GitHub → *Packages* → *Package settings*), so Render can pull it.
2. **Render:** *New → Blueprint*, choose this repository. [render.yaml](render.yaml) describes the
   service; Render asks for the secret values. Render does not redeploy an image by itself:
   after a new image use *Manual Deploy → Deploy latest reference*.
3. **Vercel:** import the repository with **Root Directory** `frontend`. If the Render address differs
   from the one in [frontend/vercel.json](frontend/vercel.json), update that file.
4. Set `FRONTEND_URL` and `SPRING_SECURITY_OAUTH2_CLIENT_REGISTRATION_GOOGLE_REDIRECT_URI`
   (`https://<domain>/login/oauth2/code/google`) in Render, and add the same redirect URI in
   Google Cloud Console.

A free Render service sleeps when idle, so the first request after a pause is slow.

## Image credits

See [frontend/public/images/CREDITS.md](frontend/public/images/CREDITS.md).
