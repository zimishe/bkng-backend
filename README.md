# bkng-backend

Back-end for a simple booking site (listings, users, auth). A small Next.js front-end for testing the API lives in a sibling repo: `../bkng-frontend`.

- **Production API**: https://bkng-backend.onrender.com (Render)
- **Production DB**: Supabase Postgres

## Tech stack

- **Node.js** + **Express 5**
- **TypeScript**, run directly with `tsx` (no build step)
- **PostgreSQL** + **Sequelize 6** (`pg`, `pg-hstore`)
- **Migrations**: `umzug` + Sequelize
- **Auth**: JWT (1 hour expiry) in a `jwt` cookie, passwords hashed with `bcrypt`
- **Cache**: Redis (`redis` package) for listings reads and the auth user lookup
- **CORS**: restricted to `FRONTEND_URL`, credentials enabled

## Getting started (local development)

You need Node.js, a running local Redis (`brew services start redis`) and a local **PostgreSQL 18+** (it has the built-in `uuidv7()` function used for primary keys).

1. Install dependencies:
   ```sh
   npm install
   ```
2. Create the tables:
   ```sh
   npm run migrate
   ```
3. Start the server (restarts on file changes):
   ```sh
   npm start
   ```

The API listens on `http://localhost:3000` by default.

> Never point a local `.env` at the Supabase database.

## Environment variables

Documented in [.env.example](./.env.example). Real `.env` files are git-ignored.

| Variable        | Description                                                              |
| --------------- | ------------------------------------------------------------------------ |
| `PORT`          | Port to listen on (default `3000`)                                       |
| `FRONTEND_URL`  | Allowed CORS origin                                                      |
| `JWT_SECRET`    | Secret used to sign JWTs                                                 |
| `DATABASE_URL`  | Postgres connection string                                               |
| `REDIS_URL`     | Redis connection string (default `redis://localhost:6379`)               |
| `NODE_ENV`      | Set to `production` in prod; makes `DB_CA_CERT` mandatory               |
| `DB_CA_CERT`    | CA certificate for verified TLS to the DB (required in production)       |

## npm scripts

| Command                                  | What it does                                         |
| ---------------------------------------- | ---------------------------------------------------- |
| `npm start`                              | Run the server in watch mode                         |
| `npm run migrate`                        | Apply all pending migrations                         |
| `npm run migrate:status`                 | List pending migrations                              |
| `npm run migrate:down`                   | Revert the last applied migration                    |
| `npm run migrate:create -- <name>.ts`    | Create a new empty migration (name must end in `.ts`) |

There is no test suite or linter yet. Type-check with `npx tsc --noEmit`.

## Project structure

```
migrate.ts          # migration CLI (umzug); applied migrations are tracked in the "SequelizeMeta" table
migrations/         # ordered schema migrations (`up`/`down` exports, raw SQL)
index.ts            # entry: loads dotenv, connects DB, starts server, graceful SIGTERM
app.ts              # Express app: middleware, route mounting (public vs protected), error handler
src/
  modules/<feature>/    # feature modules: auth, listings, users
    <feature>.routes.ts       # maps HTTP paths to controller functions
    <feature>.controller.ts   # HTTP layer: read request, call service, send response
    <feature>.service.ts      # business logic + DB access through models
    <feature>.model.ts        # Sequelize model definition
    <feature>.types.ts        # TypeScript interfaces / payload types
    <feature>.errors.ts       # feature-specific errors
  common/                 # code shared across modules
    models/ services/ middlewares/ errors/ utils/ types/
```

Requests flow through the layers `routes → controller → service → model`. To add a feature, create a new `src/modules/<feature>/` folder with the same file suffixes and mount its router in `app.ts`. Code used by several modules goes in `src/common/`.

## Conventions

- Routers mounted in `app.ts` **before** `authMiddleware` are public (`/auth`); those **after** it are protected (`/listings`).
- Throw an `AppError` subclass (with `statusCode` and message) for expected errors. The central error handler turns it into a `{ message }` JSON response; anything else becomes a 500.
- Controllers are exported as functions and imported with `import * as xController`.
- Double quotes, semicolons, Prettier-style formatting.

## Database and migrations

Migrations in [migrations/](./migrations) are the **source of truth for the DB schema**. The Sequelize models only describe the tables to the app; they never create or alter them (there is no `sequelize.sync()`). Applied migrations are recorded in the `SequelizeMeta` table, so each one runs only once per database.

**Any schema change = a new migration + a matching model update.**

### Adding a migration

```sh
npm run migrate:create -- add-listings-city-index.ts
```

This creates `migrations/<timestamp>.add-listings-city-index.ts` with an empty template. Fill in `up` (the change) and `down` (its opposite), for example:

```ts
export async function up(queryInterface: QueryInterface) {
  await queryInterface.sequelize.query(`
    CREATE INDEX listings_city_idx ON listings (city);
  `);
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.sequelize.query(`
    DROP INDEX listings_city_idx;
  `);
}
```

Rules:
- **Never edit a migration that has already been applied anywhere.** Add a new one instead.
- Prefer additive changes (for example a new nullable column) so the old code keeps working while a deploy is in progress.
- The baseline migration is not reversible by design.

### Running migrations: development

```sh
npm run migrate:status   # what is pending?
npm run migrate          # apply
npm run migrate:down     # revert the last one (if you need to redo it)
```

### Running migrations: production

Migrations are **not** run on app startup. Run them as an explicit step **before** deploying the code that needs them, from your machine, using the prod settings in `.env.production` (git-ignored; it needs `DATABASE_URL` and `DB_CA_CERT`):

```sh
NODE_ENV=production DOTENV_CONFIG_PATH=.env.production npm run migrate:status
NODE_ENV=production DOTENV_CONFIG_PATH=.env.production npm run migrate
```

Notes:
- `DOTENV_CONFIG_PATH` makes the runner load `.env.production` instead of `.env`.
- Use the Supabase **session pooler** URL (port `5432`), not the transaction pooler (`6543`).
- Always check `migrate:status` first, and take a Supabase backup before risky changes (dropping columns, data migrations).
- On a paid Render plan you can instead set `npm run migrate` as the service's **Pre-Deploy Command**.
