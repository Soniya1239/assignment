# MeterLine — LLM Cost Optimization Dashboard

MeterLine is a deterministic cost-optimization tool for teams running workloads across multiple LLM providers. It models your workloads, applies five non-overlapping cost levers, and shows exactly where the savings come from — with exportable reports and a browsable catalog of 18 models.

## Links

- **Live Demo:** `https://your-project-name.vercel.app` *(update after deploying to Vercel)*
- **GitHub Repository:** `https://github.com/your-username/your-repo-name` *(replace with your GitHub URL)*

## Key Features

- **Cost Optimization Engine** — `src/lib/cost-engine.ts` computes current vs. optimized monthly and annual spend by applying five levers in strict order (`model downgrade → prompt caching → batch pricing → routing → committed capacity`) so savings never double-count.
- **Workload Persistence** — workloads are saved to `localStorage` automatically and can be shared via a base64-encoded URL (`?w=...`), so a configuration can be sent to a teammate or bookmarked.
- **Workload Builder** — add, duplicate, and remove workload lines with per-line controls for requests/month, input/output tokens, task type, quality floor, cacheable prefix share, and batch-eligible share.
- **Token Estimator** — a modal that estimates token counts from pasted prompt/response text (character and word heuristics) and applies the result directly to a workload line.
- **Pricing & Quality Explorer** — an in-app modal cataloging all 18 supported models across 6 providers, with search, provider filters, sorting, and per-task quality scores.
- **Export Report** — generate an executive summary (Markdown to clipboard), a structured JSON report, or a CSV breakdown, all derived directly from engine output.
- **18-Model Catalog** — deterministic pricing data in `src/data/models.ts`, documented in `PRICING_SOURCES.md` and `MODEL_TIERS.md`.

## Tech Stack

- Next.js 16 (App Router) + React 19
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
npm run test:run    # run the Vitest suite once (30 tests)
npm run test        # watch mode
npm run lint        # ESLint
npx tsc --noEmit    # type-check
npm run build       # production build
Project Structure
Plaintext
app/                  Next.js App Router pages, layout, icon.svg, and globals.css
app/components/       UI components (Header, WorkloadBuilder, modals, dashboard)
src/lib/              cost-engine.ts, export-report.ts, token-estimator.ts
src/lib/__tests__/    Vitest unit tests
src/data/models.ts    18-model pricing & quality catalog
