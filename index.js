/**
 * dsh-init — bundled `init` skill provider.
 *
 * Registers the /init skill on ctx.skills so agents can generate or refresh
 * AGENTS.md (https://agents.md) with verified project context: overview,
 * tech stack, architecture, directory map, commands, conventions, gotchas.
 */

import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const PROVIDER_NAME = 'dsh-init'
const SKILL_NAME = 'init'
const BUNDLED_SKILL_RANK = 600
const SKILL_BODY_URL = new URL('./assets/init.md', import.meta.url)
const RESOURCE_BASE = {
  kind: 'directory',
  path: fileURLToPath(new URL('./assets/', import.meta.url)),
}
const INVOCATION = { modelInvocable: true, userInvocable: true }
const DESCRIPTION =
  'Generate or refresh AGENTS.md (https://agents.md) — a rich, preloaded context file for coding agents covering project overview, tech stack, architecture, directory map, commands, conventions, and gotchas, so agents understand the codebase without re-searching it every session. Use whenever the user types /init, asks to initialize/bootstrap agent instructions, create or update AGENTS.md / AGENT.md / CLAUDE.md, set up repo context for coding agents, or wants an AI onboarding doc — even if they just say "init this repo" or "make my project agent-ready".'

/** Strip YAML frontmatter; the registry carries name/description separately. */
function stripFrontmatter(text) {
  const match = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(text)
  return match ? text.slice(match[0].length) : text
}

const candidate = {
  name: SKILL_NAME,
  description: DESCRIPTION,
  invocation: INVOCATION,
  provider: PROVIDER_NAME,
  source: 'bundled',
  resourceBase: RESOURCE_BASE,
  rank: BUNDLED_SKILL_RANK,
  locator: SKILL_BODY_URL,
  path: fileURLToPath(SKILL_BODY_URL),
}

const provider = {
  name: PROVIDER_NAME,
  list: () => Promise.resolve([candidate]),
  async get() {
    return {
      name: candidate.name,
      description: candidate.description,
      invocation: candidate.invocation,
      provider: candidate.provider,
      source: candidate.source,
      resourceBase: RESOURCE_BASE,
      path: candidate.path,
      content: stripFrontmatter(await readFile(SKILL_BODY_URL, 'utf8')),
    }
  },
}

/** Cordis plugin name. */
export const name = 'skill-init'
/** Service required by the bundled provider. */
export const inject = ['skills']

/** Register the bundled `init` provider on `ctx.skills`. */
export function apply(ctx) {
  ctx.skills.registerProvider(() => provider)
}
