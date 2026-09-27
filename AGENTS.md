# Agent Instructions

## Startup (every session — keep minimal)

1. Read `PROJECT_STATE.md` only.
2. Run `git status` (and `git diff` if changes exist).
3. Open **only** files needed for **Exact Next Action** (use search/grep first).

Do **not** reread full docs on every iteration.

## On-demand documentation

| Document | Read when |
|----------|-----------|
| `docs/MASTER_SPEC.md` | Product scope, principles, roadmap questions |
| `docs/ARCHITECTURE.md` | Package boundaries, `convert()` API, layering changes |
| `docs/SUPPORTED_FORMATS.md` | Tools, formats, PLANNED/SUPPORTED promotion |
| `docs/PRIVACY.md` | Uploads, analytics, accounts, data handling |
| `docs/SEO_PLAN.md` | Routes, metadata, sitemap, content |
| `docs/TEST_MATRIX.md` | Tests, fixtures, verification gates |
| `docs/DEPLOYMENT.md` | Hosting, env, release |
| `docs/OPEN_SOURCE_INVENTORY.md` | Dependency/tool adoption decisions |

## Key paths (no architecture essay)

- Web UI: `apps/web/src/`
- Tool registry: `apps/web/src/config/tools.ts`
- Conversion entry: `apps/web/src/lib/converter.ts` → `@udc/conversion-core`
- Engines: `packages/pdf-engine`, `image-engine`, `text-engine`
- Inspector: `packages/file-inspector`
- Project state: `PROJECT_STATE.md`

## Token / context rules

- Prefer **grep** and **targeted reads** over full-tree exploration.
- Cite **paths and line ranges**, not pasted large files.
- Prefer **small diffs**; do not rewrite whole files without cause.
- Run **targeted tests** while iterating; full `build` + `test:e2e` at gates.
- Do not re-explain completed architecture in chat or docs updates.
- Keep `PROJECT_STATE.md` **short** (state, verification, next action).

## Engineering loop

Implement → typecheck → lint → unit tests → E2E when UI/routes change → build → update `PROJECT_STATE.md`.

## Product rules

- Index only `SUPPORTED` tools (`docs/SUPPORTED_FORMATS.md`).
- Local tools: no silent upload; no filename in analytics.
- Do not redo completed work without failing tests or regressions.

## Commits

Only when the user asks. Use meaningful messages.

## Optional developer tools (not in repo)

- **RTK** (`rtk-ai/rtk`): optional global install for compact shell output (`rtk init -g --agent cursor`). Dev machine only.
- **Graphify** (`safishamsi/graphify` / PyPI `graphifyy`): optional codebase graph; regenerate manually when structure changes. Not required for daily work.

## Stop conditions

Credentials, external auth, domain/paid services, destructive ops, legal/deployment authorization, or hard tool limits — not fixable lint/test/build failures.
