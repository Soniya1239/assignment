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

## Day 3: [Template]

### Date
[TBD]

### Objectives
- [ ] Objective 1
- [ ] Objective 2

### Completed Tasks

#### 1. [Category]
- [ ] Task 1
- [ ] Task 2

### Notes

[Notes here]

### Next Steps

- [ ] Next step 1
- [ ] Next step 2

### Open Issues

[Issues here]
