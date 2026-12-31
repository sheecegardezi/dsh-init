---
name: init
description: Generate or refresh AGENTS.md (https://agents.md) — a rich, preloaded context file for coding agents covering project overview, tech stack, architecture, directory map, commands, conventions, and gotchas, so agents understand the codebase without re-searching it every session. Use whenever the user types /init, asks to initialize/bootstrap agent instructions, create or update AGENTS.md / AGENT.md / CLAUDE.md, set up repo context for coding agents, or wants an AI onboarding doc — even if they just say "init this repo" or "make my project agent-ready".
---

# /init — create AGENTS.md for this repository

AGENTS.md is plain Markdown at the repo root that coding agents read before working. There are no required fields or schema — any headings work. The nearest AGENTS.md in the directory tree wins, so monorepos can nest one per package. Spec: https://agents.md/ (repo: https://github.com/agentsmd/agents.md).

Purpose: give every future agent session a **head start**. The file front-loads what an agent would otherwise spend its first dozen tool calls rediscovering — what the project is, the stack and versions, how the pieces fit together, where things live, and the exact commands to build/test/lint. Overlap with README is fine; this file is written for agents, optimized for fast orientation and correct action, not for human marketing.

Two quality rules keep it useful instead of bloated:

1. **Every claim must be verified from the repo.** Never invent commands, ports, paths, versions, or architecture. If something can't be verified, mark it `<!-- TODO(maintainer): ... -->` or omit it. A wrong map is worse than no map — agents trust this file.
   - Exception: well-known tool defaults (e.g. "vitest exits non-zero when no test files exist") may be stated as defaults, attributed to the tool, when no repo config overrides them. Don't present them as observed repo facts.
   - Verified absence is content, not filler: "no data layer exists yet — don't assume one" prevents hallucinated architecture. State absences plainly; they need no TODO unless something declared depends on them.
2. **Compress, don't transcribe.** Summarize structure and flow in tables and short bullets; link to docs for depth (`See docs/architecture.md`). Don't paste code, full config files, or dependency lists.

## Workflow

### 1. Locate the target

- Default target: the git root of the current working directory (`git rev-parse --show-toplevel`); fall back to cwd when there is no `.git`.
- If the user names a path or subproject ("init the api package"), target that directory instead. In a monorepo, write a root file plus nested files for packages with genuinely different stacks/commands; don't nest just for symmetry.
- Check for existing `AGENTS.md`, `AGENT.md`, `CLAUDE.md`, `.cursorrules`, `.cursor/rules/`, `.github/copilot-instructions.md`, `GEMINI.md`. Read whatever exists — it is the best source of human-authored intent.

### 2. Analyze the repo

Read enough to fill every section of the template accurately. Budget your exploration: manifests and configs first, then entry points and routing, then representative modules. For a large repo, prefer breadth (one file per major area) over depth.

- **Identity & stack**: `package.json` / `pyproject.toml` / `Cargo.toml` / `go.mod` / `composer.json` / `*.csproj` / `Makefile` — name, purpose, language + version constraints (`engines`, `requires-python`), framework and major libraries with versions, database/ORM, queue/cache, deploy target. Lockfiles decide the package manager: `pnpm-lock.yaml` → pnpm, `yarn.lock` → yarn, `bun.lock*` → bun, `package-lock.json` → npm, `uv.lock` → uv. Never guess npm when a lockfile says otherwise.
- **Architecture**: entry points (main/server/index/app), how a request or command flows through the system, module boundaries, data layer, external services, background jobs. Read the actual entry files and router/handler registrations — describe what IS, not what the framework usually does. Note patterns actually in use (monolith/modular/services, MVC, event-driven, plugin architecture).
- **Directory map**: shallow listing of top-level and key second-level dirs; one line each saying what lives there and when an agent would touch it. Skip node_modules/vendor/build output.
- **Commands**: manifest scripts + CI (`.github/workflows/*`, `.gitlab-ci.yml`) — CI is ground truth for exact invocations and check order. Capture install/dev/build/test/lint/typecheck, single-test syntax for the actual runner, codegen steps, DB migrations, docker/compose if present.
- **Conventions & config**: tsconfig/linter/formatter/pre-commit — enforced rules an agent could violate (strict mode, import order, naming). Sample 2–3 representative source files to confirm style; with only one sample, hedge or drop style claims.
- **Environment & integrations**: `.env.example`, config loaders, required env vars, services that must run locally (DB, redis), API keys needed for tests.
- **Docs & history**: README/CONTRIBUTING/docs for stated intent; `git log --oneline -20` for commit style; note branch/PR conventions if visible.

### 3. Handle existing files

- **No AGENTS.md** → create it.
- **AGENTS.md exists** → refresh: keep human-written rules unless they contradict observed reality (flag conflicts to the user rather than silently deleting), update stale facts against current code/manifests/CI, fill missing sections. Normalize section names to the template's so re-runs don't drift. Preserve existing TODO markers verbatim until their issue is resolved. Show a summary of what changed.
- **Only CLAUDE.md / AGENT.md / other rule files exist** → propose consolidating into AGENTS.md (the cross-agent standard). With the user's OK: `mv CLAUDE.md AGENTS.md && ln -s AGENTS.md CLAUDE.md` (same for AGENT.md). Without confirmation, create AGENTS.md alongside and mention the duplication.

### 4. Write the file

Use `template.md` in this skill's resource directory (beside this file) as the section skeleton. Guidelines:

- **Length scales with the repo**: ~60–150 lines for a typical project, up to ~250 for a large monorepo, less for a tiny one — the floor is soft, never pad. Completeness of orientation beats brevity, but every line still carries verified information (absence-statements and broken-command flags count) — no filler, no generic advice ("write clean code").
- **Section order**: Project overview → Tech stack → Architecture → Directory map → Commands → Testing → Conventions → Environment & gotchas → PR/commit rules. Drop a section only when the repo genuinely has nothing for it.
- Tables work well for stack and directory map; short bullets for flow and rules. Commands in backticks/fenced blocks so agents can run them verbatim.
- Write in the imperative, addressed to the agent ("Run `pnpm lint` before committing"), matching the repo's dominant documentation language.
- **Broken-but-declared commands**: if a script references missing files/configs (build → absent tsconfig.build.json, lint → no eslint config), list the command flagged as broken with a TODO. Omitting hides a trap; presenting it as working misleads.
- Prefer one honest `<!-- TODO(maintainer): ... -->` over an invented fact. Don't assert framework defaults you can't verify from the repo itself.
- TODO markers go in prose or bullets, never inside table cells (HTML comments render badly in pipe tables). An absent-but-optional fact (no `engines` field, no deploy config) needs no TODO.

### 5. Verify and report

- Re-read the written file once and check two layers: (a) every command, path, and version you wrote matches the manifests/CI/filesystem; (b) what the scripts themselves reference — config files, entry paths, tool configs — also exists. Report gaps as TODOs, don't silently drop them. One verification pass: fix what fails, then stop editing and report — don't loop on cosmetic rewording of settled facts.
- Spot-check architecture claims against the code you read: module names, entry paths, and flow direction must match reality.
- Report briefly: created/refreshed + file path; section list; each TODO with its reason; for refreshes, a short diff summary. Remind the user to review before committing and to keep the file current as the code evolves (re-run `/init` after big refactors).

Example report shape:

> Created `AGENTS.md` (96 lines): overview, stack, architecture, directory map, commands, testing, conventions, gotchas, PR rules. Verified commands against package.json + CI; architecture traced from src/server.ts through routers to the data layer. 1 TODO: `pnpm build` points at a missing tsconfig.build.json. Review before committing; re-run /init after major refactors.

## Monorepo note

Root AGENTS.md: workspace overview, package table (name → path → purpose), workspace-wide commands (install, filtered builds/tests), shared conventions. Package-level AGENTS.md: that package's stack deltas, architecture, and commands. Agents read the nearest file, so children carry their own full orientation but don't repeat workspace-wide rules.
