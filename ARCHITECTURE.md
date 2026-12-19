# Architecture — MeterLine

## System diagram

```
                        ┌─────────────────────────────────────────────┐
                        │              Browser (client)               │
                        │                                             │
                        │  PlainEnglishIntake ──► WorkloadBuilder     │
                        │         │                     │             │
                        │         ▼                     ▼             │
                        │   /api/intake (POST)    localStorage        │
                        │         │              (?w= share URL)      │
                        └─────────┼─────────────────────┬─────────────┘
                                  │                     │
              description (≤1500) │                     │ workload lines
                                  ▼                     ▼
                        ┌─────────────────────────────────────────────┐
                        │         Next.js 16 App Router               │
                        │   app/api/intake/route.ts  (Node runtime)   │
                        │   rate limit → LLM call → Zod validate      │
                        └──────────┬──────────────────┬───────────────┘
                                   │                  │
                    OPENAI_API_KEY │        GEMINI_API_KEY (fallback)
                                   ▼                  ▼
                        ┌─────────────────────────────────────────────┐
                        │   src/lib/cost-engine.ts (pure, deterministic│
                        │   no LLM calls): 5 ordered optimization      │
                        │   levers → OptimizationResult               │
                        └─────────────────────────────────────────────┘
```

## Data flow: plain English → report → share URL

1. User types a description in `PlainEnglishIntake` and POSTs `{ description }` to `/api/intake`.
2. The route rate-limits (10 req/hour per IP, 300/day global), calls OpenAI `gpt-4o-mini` (or Gemini 2.0 Flash) with an 8s timeout, and validates the JSON output with `IntakeResponseSchema` (Zod).
3. On success the client shows an editable preview with `inferred` badges; "Add workloads" appends lines (client-generated `crypto.randomUUID()` ids) to `workloadLines` in `page.tsx`.
4. Every change re-runs `optimizeWorkload()` — a pure function applying five non-overlapping levers in fixed order (model downgrade → prompt caching → batch pricing → routing → committed capacity) so savings never double-count.
5. `OptimizationDashboard` renders KPIs, lever breakdown, and per-line recommendations; `ExportReportMenu` serializes the same engine output to Markdown/JSON/CSV.
6. **Share Link** base64-encodes the workload into `?w=...`; recipients load it on mount. Workloads also persist in `localStorage` (`meterline-workload`).

## Why Next.js 16 + TypeScript + a client-side deterministic engine

- **Auditability:** the cost engine is pure TypeScript — same input always produces the same output, which is exactly what a "deterministic savings" claim needs. No hidden server math.
- **Zero marginal cost:** optimization runs in the browser, so reports cost nothing per generation. The only paid call (intake LLM) is tightly bounded.
- **Type safety end-to-end:** Zod schemas in `src/lib/cost-engine.ts` and `src/lib/intake.ts` are the single source of truth shared by engine, API route, and tests.
- **Deployability:** fully static-prerendered Next.js app deploys to Vercel with no env vars required for core features.

## Bounding LLM cost and latency

| Control | Value | Purpose |
|---|---|---|
| Max description length | 1,500 chars | Caps prompt tokens per call |
| Per-IP rate limit | 10 req/hour | Stops single-user abuse |
| Global daily cap | 300 req/day | Hard spend ceiling (~300 × ~2k tokens ≈ trivial cost) |
| LLM timeout | 8s (`AbortSignal.timeout`) | No hung requests; UI falls back fast |
| Model + temperature | `gpt-4o-mini`, temp 0 | Cheapest capable model, deterministic-ish output |
| Fallback path | `{ ok:false, fallback:true }` | App works fully with AI disabled |

## What we'd change at 10,000 reports/day

- **Persistence:** replace `localStorage` with a real DB (Postgres + Drizzle) and accounts, since browser storage can't sync or be analyzed.
- **Export pipeline:** move report generation to a queue (e.g., Vercel Queues / Inngest) so large exports don't block requests; store artifacts in blob storage.
- **Intake scaling:** swap in-memory rate limits for Redis/Upstash; add per-workspace quotas and a spend alert.
- **Engine:** keep it deterministic but consider WASM/edge precomputation and caching of `optimizeWorkload` results keyed by workload hash.
- **Observability:** product analytics (see `METRICS.md`) and LLM cost dashboards per route.
