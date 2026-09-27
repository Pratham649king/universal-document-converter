# Office WASM experiment (development only)

Not wired to `apps/web`. Prototype for Step 7 feasibility.

```bash
cd experiments/office-wasm
pnpm install
pnpm fixtures
pnpm benchmark
```

Outputs: `fixtures/*`, `results/benchmark.json`.

Browser deployment requires COOP/COEP headers and hosting large WASM assets outside the main JS bundle (see `docs/OFFICE_WASM_FEASIBILITY.md`).
