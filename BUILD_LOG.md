# Build Log

This document tracks the development progress of the LLM Cost Optimizer project.

## Day 1 — 2026-12-15

**Hours worked:** ~4 hours

**Shipped today:**
- Next.js 16.5.1 project with TypeScript strict mode and Tailwind CSS 4.3.3
- Complete domain models for 18 LLM models across 6 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq)
- Deterministic cost engine with 5 optimization levers (model downgrade, prompt caching, batch pricing, routing, committed capacity)
- 18 comprehensive unit tests covering baseline calculation, model selection, lever interactions, and edge cases
- CI pipeline with GitHub Actions (lint, tsc, test)
- Documentation: PRICING_SOURCES.md (structured provider sections), MODEL_TIERS.md (task-specific quality tiers with benchmark links), TESTS.md (18 tests documented), BUILD_LOG.md

**Learned:**
- Cost engine lever ordering is critical to prevent double-counting: model downgrade → prompt caching → batch pricing → routing → committed capacity
- Quality scores are engineering estimates requiring benchmark validation before production
- TypeScript strict mode with additional checks (noUncheckedIndexedAccess, noImplicitReturns, noFallthroughCasesInSwitch) catches many edge cases early
- Lever double-counting is verified by ensuring sum of lever savings equals baseline minus optimized cost (test: `should ensure sum of lever savings equals baseline minus optimized cost`)

**Stuck on:**
- Pricing verification: All 18 models have TODO markers requiring manual browser confirmation from official pricing pages (cannot automate without web browsing capability)
- Quality score validation: Scores are engineering estimates based on general knowledge; need benchmark data for production readiness

**Tomorrow:**
- Manual browser verification of all pricing values from official provider documentation
- Update models.ts to remove TODO comments after verification
- Consider adding benchmark-based quality score validation
- Begin Day 2 UI development (cost optimizer interface)

---

## Day 2 — 2026-12-16

**Hours worked:** ~3 hours

**Shipped today:**
- Complete interactive web application UI with modern SaaS/FinOps design (Linear/Vercel/Stripe-inspired)
- Two-column responsive layout: Workload Builder (left) + Optimization Dashboard (right)
- Header component with brand ("Meterline · LLM Cost Optimizer"), badge ("18 Models · Deterministic Engine"), and action buttons (Load Sample, Reset, Share Link)
- WorkloadBuilder component with add/duplicate/remove functionality for multiple workload lines
- WorkloadLine component with full form controls: name, task type, provider/model selection, monthly requests (with quick presets 1K/10K/100K), input/output tokens, cacheable system prompt slider, batch-eligible traffic slider, quality floor toggle
- OptimizationDashboard component with executive KPI summary cards (current spend, optimized spend, monthly savings with % pill, annualized savings)
- SavingsBreakdown component with visual stacked bar and detailed breakdown list showing dollar and percentage savings per lever
- WorkloadRecommendations component with per-workload cards showing current model → recommended model, quality score comparison, before/after costs, applied levers (pills), and recommendation reason
- LocalStorage persistence with SSR-safe hydration (prevents Next.js hydration mismatches)
- URL sharing functionality (encodes workload state in base64 query string `?w=...` with toast confirmation)
- Methodology footer linking to PRICING_SOURCES.md and MODEL_TIERS.md for transparency
- All cost calculations remain in src/lib/cost-engine.ts (no duplication in React components)
- TypeScript compilation passes with zero errors
- ESLint passes with zero errors
- All 18 unit tests continue to pass

**Learned:**
- React Hooks ESLint rules are strict about setState in effects; needed eslint-disable comments for standard localStorage/URL loading patterns
- SSR-safe hydration requires isHydrated state to prevent mismatches between server and client
- useRef is cleaner than module-level variables for generating unique IDs in React components
- Component organization: separating Header, WorkloadBuilder, WorkloadLine, OptimizationDashboard, KPICards, SavingsBreakdown, and WorkloadRecommendations into individual files improves maintainability
- Tailwind CSS with slate color palette and emerald accents creates a clean FinOps aesthetic
- Tabular-nums font-mono class is essential for aligning dollar amounts and percentages

**Stuck on:**
- None

**Tomorrow:**
- Manual browser verification of all pricing values from official provider documentation
- Consider adding unit tests for the new React components (component testing with React Testing Library)
- Enhance UI with additional features (e.g., export to CSV, more granular model comparison)
- Polish responsive design for mobile devices

---

## Day 3 — 2026-12-17

**Hours worked:** this session

**Shipped today:**
- Export Report menu in the header (`app/components/ExportReportMenu.tsx`) with three client-side actions and toast confirmation: copy an executive Markdown summary, download `meterline-optimization-report.json`, and download `meterline-optimization-report.csv`
- Pure report formatter in `src/lib/export-report.ts`. Dollar figures are copied from `optimizeWorkload` output. JSON includes input workloads, documented engine assumptions, lever breakdowns, and per-workload recommendations. CSV is one row per workload line. Markdown includes current spend, optimized spend, monthly and annualized savings, top levers, and a `Workload | Current -> Recommended | Before | After | Savings` table
- Estimate Tokens helper on each workload line (`app/components/TokenEstimatorModal.tsx`) with live character, word, and token counts. Applied tokens use `Math.ceil(characters / 4)`. The modal notes the word-based `Math.ceil(words * 1.33)` comparison. Apply to Input Tokens and Apply to Output Tokens write the estimate onto that line and close the modal
- Pricing & Models explorer (`app/components/ModelExplorerModal.tsx`) opened from the header and the methodology footer. Search, provider pills derived from `src/data/models.ts`, sort dropdown plus sortable columns, tier badges, and monospace prices for all 18 models
- Modals and the export menu dismiss on Escape. Modals also dismiss on backdrop click
- Unit tests: `src/lib/__tests__/export-report.test.ts` and `src/lib/__tests__/token-estimator.test.ts`
- Existing localStorage persistence, `?w=` sharing, and `src/lib/cost-engine.ts` math were left unchanged

**Learned:**
- Report formatting stays trustworthy when it only serializes engine output. Recomputing levers in the exporter would risk a second, drifting cost model
- `ceil(characters / 4)` is the value written back to the form. Showing the word heuristic beside it keeps the approximation honest without making two competing Apply actions
- Provider filter pills should be derived from the catalog so a new provider shows up without a UI edit

**Stuck on:**
- Official pricing pages are still marked TODO in `src/data/models.ts`. The explorer displays those catalog numbers as-is

**Tomorrow:**
- Manually verify catalog prices against official provider pages and clear the TODO markers
- Add component tests for the export menu, token estimator, and model explorer interactions
- Check the header action row on a narrow phone width and tighten wrapping if the new buttons collide with the brand

---

## Day 4 — 2026-12-18

**Hours worked:** this session

**Shipped today:**
- README.md overhaul: portfolio-ready overview covering key features (cost engine, localStorage/URL workload persistence, Export Report in Markdown/JSON/CSV, Token Estimator modal, 18-model Pricing & Quality Explorer), tech stack, setup (`npm install`, `npm run dev`), test commands (`npm run test:run`, `npm run lint`, `npx tsc --noEmit`), project structure, and a screenshots placeholder
- Accessibility polish: `aria-label`s on header actions (Load Sample, Reset, Share Link, Pricing & Models) and the export menu trigger; `aria-haspopup="dialog"` on the Pricing & Models button; `role="status"`/`aria-live="polite"` on the share toast; `focus-visible` background on export menu items; global emerald `:focus-visible` outline in `globals.css` for consistent keyboard focus rings
- Empty state in `OptimizationDashboard.tsx` when no workloads exist, with "Add Workload" (delegates to the Workload Builder add button via `add-workload-button` id) and "Load Sample Data" actions
- Production verification: `npx tsc --noEmit`, `npm run lint`, `npm run test:run`, and `npm run build` all pass clean

**Learned:**
- A single global `:focus-visible` rule in `globals.css` gives every interactive element a visible focus ring without touching each component's class list
- Keeping the empty-state "Add Workload" action in the dashboard while the line-creation logic stays in `WorkloadBuilder` avoids duplicating defaults — a stable DOM id lets the dashboard trigger the existing button

**Stuck on:**
- None

**Tomorrow:**
- Capture real screenshots for the README placeholder
- Manually verify catalog prices against official provider pages and clear the TODO markers in `src/data/models.ts`
- Consider component tests for the new empty-state and accessibility attributes

---

## Day 5 — 2026-12-19

**Hours worked:** this session

**Shipped today:**
- SEO & metadata polish in `app/layout.tsx`: title updated to "MeterLine — LLM Cost Optimization Dashboard", expanded description, and Open Graph tags (`og:title`, `og:description`, `og:type: website`)
- New SVG favicon at `app/icon.svg` — emerald "M" mark on a dark slate rounded square matching the app's theme (picked up automatically by Next.js file conventions)
- Vercel deployment prep: verified `next.config.ts` and `package.json` are deploy-ready (standard `next build`, no hardcoded localhost URLs anywhere in the repo), and added a "Deployment (Vercel)" section to README.md with step-by-step import instructions, CLI alternative, and a Live Demo URL placeholder
- Final production verification: `npx tsc --noEmit`, `npm run lint`, `npm run test:run` (30/30), and `npm run build` all pass clean

**Learned:**
- Next.js App Router file conventions make favicon + metadata nearly free: `app/icon.svg` is served automatically and `export const metadata` covers OG tags without extra config
- A fully client-side app with localStorage persistence needs no env vars or server config on Vercel — static prerender is sufficient

**Stuck on:**
- None

**Tomorrow:**
- Deploy to Vercel and fill in the Live Demo URL in README.md
- Capture real screenshots for the README placeholder
- Manually verify catalog prices against official provider pages and clear the TODO markers in `src/data/models.ts`

---

## Day 6 — 2026-12-20

**Hours worked:** this session

**Shipped today:**
- Plain-English Workload Intake: `POST /api/intake` route with 1500-char input cap, per-IP rate limit (10/hour) plus 300/day global cap, 8s LLM timeout, OpenAI `gpt-4o-mini` primary with Gemini 2.0 Flash fallback, and `{ ok:false, fallback:true }` degradation when no API key is configured or the call fails
- `src/lib/intake.ts` Zod schemas (`IntakeLineSchema`, `IntakeResponseSchema`) validating LLM output against the same provider/task/quality enums as the cost engine, plus `inferredFields` for transparency
- `app/components/PlainEnglishIntake.tsx` rendered above the Workload Builder: description textarea with char counter, loading state, editable preview with amber "inferred" badges per field, and Add/Discard actions that append lines with client-generated UUIDs
- 8 new Vitest tests in `src/lib/__tests__/intake.test.ts` (valid payload, bad provider, missing fields, out-of-range shares, negative tokens, empty/malformed responses) — suite now 38/38 green
- GitHub Actions CI at `.github/workflows/ci.yml` (checkout@v4, setup-node@v4 Node 20 + npm cache, `npm ci` → lint → tsc → test:run) on push/PR to main
- Dynamic OG image `app/opengraph-image.tsx` (1200×630, `next/og`) and `twitter: summary_large_image` metadata; `metadataBase` via `NEXT_PUBLIC_SITE_URL`
- Credex Round 1 documentation set: ARCHITECTURE.md, DEVLOG.md, RETRO.md, PROMPTS.md, GTM.md, UNIT_ECONOMICS.md, LANDING_COPY.md, METRICS.md, CUSTOMER_CONVERSATIONS.md template

**Learned:**
- Next.js `cacheComponents` forbids `runtime = "edge"` on metadata image routes — `ImageResponse` works fine on the Node runtime instead
- `metadataBase` must be set explicitly or OG image URLs fall back to `localhost` in production; an env-var-driven base keeps previews working everywhere
- Keeping the LLM strictly in the parsing path (never the math path) preserves the deterministic-engine story that makes the product trustworthy
- Zod schemas shared between API route, client preview, and tests catch malformed LLM output at three boundaries for the price of one definition

**Stuck on:**
- In-memory rate limiting resets on deploy/restart and won't coordinate across serverless instances — acceptable for the assignment, flagged for Redis/Upstash in ARCHITECTURE.md
- LLM output quality can't be fully verified without a live API key; the fallback path keeps the app functional regardless

**Tomorrow:**
- Deploy to Vercel, set `NEXT_PUBLIC_SITE_URL`, capture the live URL into README + OG metadata, and take real screenshots
- Run 3 real developer interviews for CUSTOMER_CONVERSATIONS.md
- Verify catalog prices against official provider pages and clear TODO markers in `src/data/models.ts`
