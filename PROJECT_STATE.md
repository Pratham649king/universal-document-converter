# PROJECT STATUS

Current Step: 6 done; Step 9 partial; Step 10 next  
Current Subtask: Expose remaining PDF tool routes + fixture tests  
Overall Status: Local app works; not deployed

## Completed

- Monorepo, 14 tool routes, engines, lazy `convertForTool()`, SEO sitemap/robots
- Tooling checkpoint: `AGENTS.md` token rules, `OPEN_SOURCE_INVENTORY.md`, `deps:arch` / `deps:circular`

## In Progress

- PDF routes not yet wired (extract, watermark, metadata, etc. — engine code exists)
- E2E beyond homepage

## Remaining

- Steps 7–8, 10–12 (Office spike, accounts, hardening, deploy)
- WebP tool routes

## Current Gate

IN PROGRESS

## Blockers

- Deployment needs hosting auth

## Latest Verification

TypeScript: PASS  
Lint: PASS  
Unit Tests: PASS (`file-inspector`)  
E2E: PASS (homepage)  
Production Build: PASS  
deps:arch / deps:circular: PASS

## Known Issues

- `strict-dep-builds=false` in `.npmrc` for this Windows/pnpm setup
- `apps/web` lists engine packages as deps for bundling (imports are dynamic in `converter.ts`)

## Architecture Decisions

- UI → `convertForTool()` only; engines in `packages/*-engine`

## Exact Next Action

1. Add tool config + pages for extract/delete/reorder/watermark/page-numbers/metadata PDF tools.  
2. Add synthetic PDF fixtures under `tests/fixtures/` + Playwright merge smoke.  
3. Step 7 Office WASM research spike (no production routes).

## Last Updated

2026-09-27 — Development tooling + agent efficiency checkpoint
