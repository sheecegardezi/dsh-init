# AGENTS.md template — rich context edition

Section skeleton for the generated file. Fill every section with verified repo facts; drop one only when the repo genuinely has nothing for it. Tables for stack/dirs, bullets for flow/rules, backticks for commands. Delete this guidance — the output is just the AGENTS.md.

```markdown
# AGENTS.md

## Project overview
<2–4 sentences: what this project is, who uses it, current state (production/WIP),
and the one thing an agent must understand before touching code.>

## Tech stack
| Layer | Choice | Notes |
|---|---|---|
| Language | TypeScript 5.6 (strict) | Node >= 20 (`engines`) |
| Framework | Fastify 5 | REST API, no SSR |
| Database | PostgreSQL 16 + Drizzle | migrations in `drizzle/` |
| Tests | Vitest 2 | unit + integration |
| Package manager | pnpm 9 | `pnpm-lock.yaml` committed; never npm/yarn |
| Deploy | Docker → Fly.io | `fly.toml`, `Dockerfile` |

## Architecture
<How the system fits together, traced from real entry points. 5–12 bullets or a
short flow. Name actual modules/paths. Cover: entry point(s), request/command
flow, module boundaries, data layer, external services, background jobs.>
- Entry: `src/server.ts` boots Fastify, registers routers from `src/routes/*`.
- Request flow: route → handler (`src/handlers/`) → service (`src/services/`) → db (`src/db/`).
- Auth: JWT middleware in `src/plugins/auth.ts`; all /api routes require it except /health.
- Generated clients in `src/gen/` come from `pnpm codegen` — never hand-edit.

## Directory map
| Path | Contents |
|---|---|
| `src/routes/` | HTTP route definitions, one file per resource |
| `src/services/` | business logic; handlers stay thin |
| `src/db/` | schema, queries, migrations |
| `scripts/` | one-off maintenance scripts (run with tsx) |
| `.github/workflows/` | CI: lint → typecheck → test on every PR |

## Setup & commands
- Install: `pnpm install --frozen-lockfile`
- Dev: `pnpm dev` (port 8787)
- Build: `pnpm build` · Typecheck: `pnpm typecheck`
- Lint: `pnpm lint` (zero-warning policy) · Format: `pnpm format`
- Codegen after proto/schema changes: `pnpm codegen`
- DB migrations: `pnpm db:migrate` (needs DATABASE_URL)

## Testing
- All: `pnpm test` · Single: `pnpm vitest run -t "<name>"` · File: `pnpm vitest run <path>`
- Integration tests need local Postgres: `docker compose up -d db`
- Reproduce CI before committing: `pnpm lint && pnpm typecheck && pnpm test`; fix until green.
- Add/update tests for code you change.

## Conventions
<Only enforced or clearly-established rules, cited to their source.>
- TS strict + noUncheckedIndexedAccess: narrow indexed access, don't assert.
- Errors: throw `AppError` (src/errors.ts); never return raw Error objects to clients.
- Imports ordered by eslint config; don't hand-sort.

## Environment & gotchas
- Required env: `DATABASE_URL`, `JWT_SECRET` (see `.env.example`).
- `src/gen/**` and `pnpm-lock.yaml` are generated — regenerate, never hand-edit.
- <secrets handling, off-limits dirs, flaky tests, platform quirks>

## PR / commit rules
- Commits: conventional with scope, e.g. `fix(api): validate widget ids` (from git log).
- <branch naming, PR title format, required checks — only if actually used>
```

## Quality bar

- Every claim traceable to a file you read. Unverifiable → `<!-- TODO(maintainer): ... -->` or omit.
- Compress: tables and one-line bullets, not prose paragraphs or pasted code/config.
- Broken-but-declared commands stay listed, flagged broken with a TODO.
- No generic advice ("write clean code", "follow best practices") — it costs tokens and changes nothing.
- Style claims from a single sampled file: hedge or drop.