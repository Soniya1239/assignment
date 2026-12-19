# MeterLine — LLM Cost Optimization Dashboard

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?logo=vercel)](https://meterline-eight.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Soniya1239%2Fassignment-181717?logo=github)](https://github.com/Soniya1239/assignment)

MeterLine is a deterministic cost-optimization tool for teams running workloads across multiple LLM providers. It models your workloads, applies five non-overlapping cost levers, and shows exactly where the savings come from — with exportable reports and a browsable catalog of 18 models.

## Key Features

- **Cost Optimization Engine** — `src/lib/cost-engine.ts` computes current vs. optimized monthly and annual spend by applying five levers in strict order (model downgrade → prompt caching → batch pricing → routing → committed capacity) so savings never double-count.
- **Plain-English AI Intake** — `/api/intake` parses natural-language workload descriptions into validated fields using strict Zod schemas and provider fallback.
- **Workload Persistence** — workloads are saved to `localStorage` automatically and can be shared via a base64-encoded URL (`?w=...`), so a configuration can be sent to a teammate or bookmarked.
- **Workload Builder** — add, duplicate, and remove workload lines with per-line controls for requests/month, input/output tokens, task type, quality floor, cacheable prefix share, and batch-eligible share.
- **Token Estimator** — a modal that estimates token counts from pasted prompt/response text (character and word heuristics) and applies the result directly to a workload line.
- **Pricing & Quality Explorer** — an in-app modal cataloging all 18 supported models across 6 providers, with search, provider filters, sorting, and per-task quality scores.
- **Export Report** — generate an executive summary (Markdown to clipboard), a structured JSON report, or a CSV breakdown, all derived directly from engine output.
- **18-Model Catalog** — deterministic pricing data in `src/data/models.ts`, documented in `PRICING_SOURCES.md` and `MODEL_TIERS.md`.

## Tech Stack

- [Next.js](https://nextjs.org/) 16 (App Router, Cache Components) + React 19
- TypeScript (strict mode)
- Tailwind CSS 4
- Vitest for unit tests
- Zod for schema validation

## Getting Started

```bash
npm install
npm run dev
Testing & Verification
Bash
npm run test:run    # run the Vitest suite once (38 tests)
npm run test        # watch mode
npm run lint        # ESLint
npx tsc --noEmit    # type-check
npm run build       # production build
Deployment (Vercel)
Live Demo: https://meterline-eight.vercel.app/

To deploy manually from the CLI:

Bash
npm i -g vercel
vercel        # preview deployment
vercel --prod # production deployment
Project Structure
Plaintext
app/                  Next.js App Router pages, API routes, and components
app/components/       UI components (Header, WorkloadBuilder, modals, dashboard)
src/lib/              cost-engine.ts, export-report.ts, token-estimator.ts, intake.ts
src/lib/__tests__/    Vitest unit tests
src/data/models.ts    18-model pricing & quality catalog
