# Dev Log — MeterLine

A condensed engineering log. The canonical day-by-day record lives in `BUILD_LOG.md`; this file summarizes the arc for reviewers.

## Week overview

- **Day 1 (2026-12-15):** Foundation — Next.js 16 + TS strict + Tailwind 4 scaffold, 18-model catalog (`src/data/models.ts`), deterministic cost engine (`src/lib/cost-engine.ts`) with 5 ordered levers, 18 Vitest tests, CI pipeline.
- **Day 2 (2026-12-16):** UI — two-column app: Workload Builder + Optimization Dashboard, KPI cards, savings breakdown, per-line recommendations, localStorage persistence, `?w=` share URLs.
- **Day 3 (2026-12-17):** Reporting & estimation — Export Report menu (Markdown copy / JSON / CSV), Token Estimator modal, Pricing & Models explorer (18 models, search/filter/sort), Escape-to-close modals.
- **Day 4 (2026-12-18):** Polish — README overhaul, aria-labels/focus rings/empty states, full verification suite green.
- **Day 5 (2026-12-19):** Launch prep — OG metadata + `app/icon.svg` + dynamic `opengraph-image.tsx`, Vercel deploy docs, GitHub Actions CI (`.github/workflows/ci.yml`).
- **Day 6 (2026-12-20):** Plain-English Intake — `/api/intake` route (rate-limited, 8s timeout, Zod-validated, graceful fallback), `PlainEnglishIntake` component with inferred-field preview, intake schema tests.

## Key technical decisions

- Deterministic engine stays client-side and pure — no LLM in the math path.
- LLM is used only for *input parsing*, never for cost calculation.
- All structured output crosses an LLM boundary through Zod validation.
- LLM spend is bounded by input cap + per-IP + global daily limits + timeout + cheapest-model selection.

## Test & verification status

- 38 Vitest tests passing (cost engine, export report, token estimator, intake schema).
- `tsc --noEmit`, `eslint`, and `next build` all clean; CI runs the same checks on every push/PR.
