# dsh-init

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin that adds the **`/init`** command: it analyzes your repository and generates **AGENTS.md** — the open ["README for coding agents"](https://agents.md) format read by Codex, Claude Code, Cursor, Gemini CLI, DSH, and 60k+ repos.

Unlike minimal init prompts, `/init` writes a **rich context file** so future agent sessions start oriented instead of re-exploring the codebase:

- **Project overview** — what it is, current state, the one thing to know first
- **Tech stack** — language/framework/DB/test-runner versions, package manager (from lockfiles, never guessed)
- **Architecture** — entry points, request flow, module boundaries, traced from real code
- **Directory map** — what lives where and when to touch it
- **Commands** — install/dev/build/test/lint/typecheck copied from manifests + CI, single-test syntax for the actual runner
- **Conventions, environment, gotchas, PR/commit rules**

Every claim is verified against the repo; unverifiable facts become `<!-- TODO(maintainer): ... -->` markers instead of fabrications. Re-running `/init` refreshes the file while preserving human-written rules. Existing `CLAUDE.md`/`AGENT.md` can be consolidated with a compatibility symlink. Monorepos get a root file plus per-package files where stacks differ.

## Install

From GitHub (works today):

```sh
dsh plugin add git+https://github.com/sheecegardezi/dsh-init.git
```

Or in the Web/Desktop GUI: **Plugins → Add plugin** → paste the repo URL. From npm: `dsh plugin add @sheecegardezi/dsh-init`.

Requires DSH ≥ 0.4.0-rc.2 and a preset that loads skills (standard, chat, ptc). The minimal preset has no skill tools.

## Use

Type `/init` in any project session — or `/init packages/api` to target a subproject. Plain requests like "create an AGENTS.md for this repo" also trigger it. Review the generated file before committing, and re-run after major refactors.

## How it works

The bundle registers a Host-wide skill provider (`skill-init`) on `ctx.skills`, shipping the `init` skill body and its section template as package assets. No tools are added, no network access, no dependencies — turning the plugin off removes `/init` from the catalog.

## License

MIT
