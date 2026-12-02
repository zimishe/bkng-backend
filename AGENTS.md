# AGENTS.md

Back-end for a simple booking site (listings, users, auth). Owner is a front-end dev learning full-stack, so prefer clear, conventional code over clever abstractions. Front-end (simple Next.js app, mainly for testing the API) lives in a sibling repo: `../bkng-frontend`.

## Stack

- Node.js + **Express 5**, **TypeScript** (run directly with `tsx`, no build step; `npm start` = `tsx watch index.ts`)
- **PostgreSQL** + **Sequelize 6** (`pg`, `pg-hstore`)
- Auth: **JWT** (`jsonwebtoken`, 1h expiry) stored in a `jwt` cookie (`cookie-parser`), passwords hashed with `bcrypt`
- CORS restricted to `FRONTEND_URL` with credentials enabled

## Environments

- **Dev**: local Postgres, no TLS (see `.env.example`).
- **Prod**: Supabase Postgres (pooler URL + `DB_CA_CERT`, TLS with cert verification required when `NODE_ENV=production`). API is deployed on Render: https://bkng-backend.onrender.com
- DB connection is configured in `src/common/services/sequelize.ts` (single shared `sequelize` instance, `DATABASE_URL` env). Never point dev at the Supabase DB.
- No test suite, linter, or migrations are set up. Models use UUIDv7 primary keys via the DB `uuidv7()` default (needs Postgres 18+ / Supabase equivalent).

## Structure

```
index.ts            # entry: loads dotenv, connects DB, starts server, graceful SIGTERM
app.ts              # Express app: middleware, route mounting (public vs protected), error handler
src/
  modules/<feature>/    # feature modules: auth, listings, users
    <feature>.routes.ts       # Router only: maps HTTP paths to controller functions
    <feature>.controller.ts   # HTTP layer: read req, call service, shape res; no DB/business logic
    <feature>.service.ts      # business logic + DB access through models
    <feature>.model.ts        # Sequelize model definition
    <feature>.types.ts        # TS interfaces/payload types
    <feature>.errors.ts       # feature-specific AppError subclasses
  common/                 # code shared across modules
    models/ services/ middlewares/ errors/ utils/ types/
```

Layering: `routes → controller → service → model`. Add new features as a new `src/modules/<feature>/` folder with the same file suffixes, then mount its router in `app.ts`. Code needed by several modules (e.g. user model/lookup, used by auth middleware) goes in `src/common/`.

## Conventions

- **Routing/auth**: in `app.ts`, routers mounted before `authMiddleware` are public (`/auth`); those after it are protected (`/listings`). The middleware sets `req.user` (typed in `src/common/types/express.d.ts`).
- **Errors**: throw subclasses of `AppError` (`statusCode` + message) from services/controllers; the central `errorHandler` turns them into `{ message }` JSON, anything else becomes a 500. Don't hand-roll error responses in controllers where an `AppError` fits.
- Controllers are exported as functions and imported with `import * as xController`.
- Double quotes, semicolons, Prettier-style formatting.
- Config comes from env vars (`.env`, documented in `.env.example`); never commit secrets.
