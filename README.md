# MeterLine — LLM Cost Optimization Dashboard

MeterLine is a deterministic cost-optimization tool for teams running workloads across multiple LLM providers. It models your workloads, applies five non-overlapping cost levers, and shows exactly where the savings come from — with exportable reports and a browsable catalog of 18 models.

## Key Features

- **Cost Optimization Engine** — `src/lib/cost-engine.ts` computes current vs. optimized monthly and annual spend by applying five levers in strict order (model downgrade → prompt caching → batch pricing → routing → committed capacity) so savings never double-count.
- **Workload Persistence** — workloads are saved to `localStorage` automatically and can be shared via a base64-encoded URL (`?w=...`), so a configuration can be sent to a teammate or bookmarked.
- **Workload Builder** — add, duplicate, and remove workload lines with per-line controls for requests/month, input/output tokens, task type, quality floor, cacheable prefix share, and batch-eligible share.
- **Token Estimator** — a modal that estimates token counts from pasted prompt/response text (character and word heuristics) and applies the result directly to a workload line.
- **Pricing & Quality Explorer** — an in-app modal cataloging all 18 supported models across 6 providers, with search, provider filters, sorting, and per-task quality scores.
- **Export Report** — generate an executive summary (Markdown to clipboard), a structured JSON report, or a CSV breakdown, all derived directly from engine output.
- **18-Model Catalog** — deterministic pricing data in `src/data/models.ts`, documented in `PRICING_SOURCES.md` and `MODEL_TIERS.md`.

## Tech Stack

- [Next.js](https://nextjs.org/) 16 (App Router) + React 19
- TypeScript (strict mode)
- Tailwind CSS 4
- Vitest for unit tests
- Zod for schema validation

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Click **Load Sample** in the header to see a pre-built SaaS workload (support chatbot, doc summarizer, PR code reviewer) with live optimization results.

## Testing & Verification

```bash
npm run test:run    # run the Vitest suite once (30 tests)
npm run test        # watch mode
npm run lint        # ESLint
npx tsc --noEmit    # type-check
npm run build       # production build
```

## Deployment (Vercel)

**Live Demo:** <!-- TODO: add live demo URL after deploying -->

MeterLine deploys to Vercel with zero configuration — the repo contains no hardcoded URLs and uses the standard `npm run build` output.

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel auto-detects Next.js — accept the defaults (build command `npm run build`, output `.next`).
4. Click **Deploy**. The app is fully client-side/static, so no environment variables are required.
5. (Optional) Add a custom domain under **Project → Settings → Domains**.

To deploy manually from the CLI:

```bash
npm i -g vercel
vercel        # preview deployment
vercel --prod # production deployment
```

## Screenshots

<!-- TODO: add screenshots of the dashboard, workload builder, export menu, token estimator, and pricing explorer -->

## Project Structure

```
app/                  Next.js App Router pages and components
app/components/       UI components (Header, WorkloadBuilder, modals, dashboard)
src/lib/              cost-engine.ts, export-report.ts, token-estimator.ts
src/lib/__tests__/    Vitest unit tests
src/data/models.ts    18-model pricing & quality catalog
```

See `BUILD_LOG.md` for the day-by-day development history and `TESTS.md` for test coverage details.
