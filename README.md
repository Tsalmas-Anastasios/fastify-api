# Domain-driven Fastify API template

A TypeScript API template following the module structure used by the Bizyhive CRM internal API. It combines Fastify, Awilix dependency injection, Sequelize/PostgreSQL, and Zod/OpenAPI with separate domain, application, and infrastructure layers.

## Get started

Use the Node version in `.nvmrc` (Node 24). Node 22.18 or newer in the Node 22 release line is also supported; the project runs TypeScript directly using Node's native type stripping.

```bash
nvm use
npm install
cp .env.example .env
docker compose up -d
npm run db:migrate
npm run server:dev
```

The initial migration creates the `accounts` table. Set the PostgreSQL connection values and `SESSION_SECRET` in `.env` before starting. The session secret must contain at least 32 characters. The session plugin manages its own PostgreSQL session table.

For a database that already contains an `accounts` table, reconcile that table with the initial migration before applying it.

With the default port, the server exposes:

- `GET http://localhost:8080/health` → `{ "ok": true }`
- `GET http://localhost:8080/openapi.json` → OpenAPI document
- `http://localhost:8080/documentation` → Swagger UI

Run `npm run server:prod` to start with `NODE_ENV=production`.

## Architecture

Business modules live under `server/src/modules/<module-name>`. Dependencies point toward the domain:

```text
HTTP routes → application use cases → domain entities and ports
                       ↑                         ↑
                Awilix composition ← infrastructure adapters
```

- **Domain** contains entities, value objects, business exceptions, and domain service ports. It validates business invariants and has no Fastify, Sequelize, Awilix, or bcrypt imports.
- **Application** contains commands, results, use case interfaces and handlers, public DTOs, and repository ports. Handlers depend on ports and domain types.
- **Infrastructure** contains HTTP routes and Zod schemas, Sequelize models and repositories, persistence mappers, and security adapters. It implements the ports used by the inner layers.
- **Shared** contains reusable domain contracts and the generic Sequelize repository. `server/src/shared/result.shared.ts` provides the common `Result`, `success`, and `failure` helpers, matching the reference API.

ESLint enforces these import boundaries for each module's domain and application directories.

```text
server/
├── .sequelizerc.cjs
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   ├── db/
│   │   ├── migrations/
│   │   ├── models/                 # Re-exports of module-owned models
│   │   ├── seeders/
│   │   └── tables.ts
│   ├── di/
│   │   ├── register-modules.di.ts
│   │   ├── register-instances.di.ts
│   │   ├── register-integrations.di.ts
│   │   ├── register-database-models.di.ts
│   │   ├── register-services.di.ts
│   │   ├── register-repositories.di.ts
│   │   └── register-usecases.di.ts
│   ├── lib/connectors/
│   ├── modules/
│   │   ├── accounts/
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   ├── exceptions/
│   │   │   │   ├── ports/
│   │   │   │   └── value-objects/
│   │   │   ├── application/
│   │   │   │   ├── models/
│   │   │   │   ├── ports/
│   │   │   │   └── use-cases/
│   │   │   │       ├── create-account/
│   │   │   │       └── get-account-by-id/
│   │   │   └── infrastructure/
│   │   │       ├── models/
│   │   │       ├── persistence/
│   │   │       └── security/
│   │   ├── monitoring/infrastructure/http/
│   │   └── shared/
│   │       ├── domain/
│   │       └── infrastructure/persistence/
│   ├── plugins/
│   │   ├── app/                    # DI and explicit module route registration
│   │   └── external/               # Fastify integrations
│   ├── schemas/
│   ├── shared/
│   └── types/awilix/               # Typed DI registrations grouped by purpose
└── test/
```

### Accounts module

The `Account` entity owns its identity, validated profile values, password hash, and timestamps. UUIDs are generated in the domain. Its `updateProfile` and `verifyPassword` methods provide domain behavior.

The module provides two application use cases through the DI container:

- `createAccountUseCase.execute(command)` validates registration, checks email/username availability, hashes the password, persists the account, and returns public account data.
- `getAccountByIdUseCase.execute({ accountId })` validates the identity and returns public account data or a typed failure.

Each use case has separate `.command.ts`, `.result.ts`, `.usecase.ts`, and `.handler.ts` files. Public DTOs exclude passwords and password hashes. The module currently provides these operations for internal composition; register HTTP routes when defining your application's account API and authorization policy.

Account validation rules are defined in value objects:

- Email addresses are trimmed, lowercased, and validated.
- Usernames contain 3–32 letters, numbers, underscores, or hyphens.
- Names are trimmed and contain 1–255 characters.
- Passwords contain at least 8 characters and at most 72 UTF-8 bytes, matching the bcrypt input limit.
- Profile image URLs use HTTP or HTTPS and fit the database's string column.

The Sequelize adapter keeps the existing `accounts` table and field names, including `accountId` and `password`. The mapper converts the persistence `password` field into a domain `PasswordHash`. Database uniqueness conflicts are translated into domain errors, including conflicts caused by concurrent registrations.

### Composition and routing

`serviceApp` registers external plugins, application infrastructure, and module routes in that order. `plugins/app/routes.plugin.ts` explicitly registers module plugins, so route URLs are declared in code and are independent of directory names.

The DI registrars compose database instances, integrations, model aliases, services, repositories, and use cases. Database instances, model classes, and the password hasher use singleton lifetimes. Repositories and use case handlers use scoped lifetimes. Each request scope also receives `requestId`.

Each application container owns its database connection and model classes. Closing the application disposes its resolved Sequelize connection.

`serviceApp` accepts an `overrides(container, fastify)` callback and an optional `sessionStore` for testing or alternative implementations. For example:

```ts
await app.register(fp(serviceApp), {
    overrides(container) {
        container.register({ accountsRepository: asValue(myAccountsRepository) });
    },
});
```

In an HTTP handler, use `request.diScope.cradle.<useCaseName>` to execute a use case. Translate typed `Result` failures into HTTP status codes in the route adapter.

### Add a business module

1. Create `modules/<name>/domain` with entities, value objects, and business rules.
2. Define repository ports and use cases under `application`; keep framework imports in infrastructure.
3. Implement the repository, mapper, Sequelize model, and HTTP schemas/routes under `infrastructure`.
4. Add database migrations under `db/migrations` and re-export the module model under `db/models`.
5. Register dependencies in the appropriate `di/register-*.di.ts` files and add their types under `types/awilix`.
6. Register the module's route plugin in `plugins/app/routes.plugin.ts`.
7. Verify behavior with tests using replaceable ports, then run the quality checks below.

## Database commands

The Sequelize CLI uses `server/.sequelizerc.cjs` and the same database configuration as the application. The `db:create:migration` and `db:create:seed` scripts generate timestamped TypeScript files with named `up` and `down` exports, matching `001-accounts.ts`. Both migrations and seeders run directly on the supported Node runtime. Generator names may contain letters, numbers, underscores, or hyphens; output directories come from the Sequelize options file and can be overridden with `--migrations-path` or `--seeders-path`.

```bash
npm run db:create:migration -- add-example-table
npm run db:migrate
npm run db:migrate:undo
npm run db:migrate:undo:all
npm run db:create:seed -- example-data
npm run db:seed
npm run db:seed:undo
```

## Configuration

`.env.example` lists the supported environment variables:

- `NODE_ENV`: `development`, `production`, or `test`.
- `APPLICATION_NAME`, `APPLICATION_PROVIDER`, `HOME_PAGE_URL`: application details.
- `SERVER_PORT`, `SERVER_HOST`, `BACKEND_URL`, `BACKEND_API_URL`: server and public API addresses.
- `SESSION_SECRET`: session signing secret.
- `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`: PostgreSQL connection and Docker Compose configuration.
- `DB_DIALECT`, `DB_MIGRATION_STORAGE`, `DB_MIGRATION_STORAGE_TABLE_NAME`, `DB_SEEDER_STORAGE`, `DB_SEEDER_STORAGE_TABLE_NAME`: Sequelize configuration.

Application defaults and server options live under `server/src/config`. Update package metadata, Docker service names, and application details when using this repository as a template.

## Quality checks

```bash
nvm use
npm test
npm run tsc
npm run lint
npm run format
```

Tests use Node's built-in test runner, public example environment values, an in-memory account repository/session store, and mocked Sequelize operations. They cover domain validation, registration and retrieval, password hashing, persistence mapping, DI lifetimes and overrides, full application startup, health routing, OpenAPI, and 404 responses. They run without PostgreSQL.

Use `npm run lint:fix` and `npm run format:fix` for automatic fixes. The Husky pre-push hook checks lint, formatting, and TypeScript.
