# Unit Economics — MeterLine

*Assumptions are explicitly labeled as hypotheses pending the 3 customer conversations.*

## LTV assumptions (hypothesis)

- **Product:** B2B SaaS, tiered pricing. Starter $29/mo, Team $99/mo, Scale $299/mo.
- **Blended ARPU:** ~$80/mo (assumes mix weighted toward Team).
- **Gross margin:** ~85% — the engine is deterministic and client-side, so COGS is hosting + the bounded intake LLM (~$0.001/extraction at current caps). Support is the main variable cost.
- **Retention:** assume 24-month average lifetime (dev tools churn less once embedded in budget reviews).
- **LTV ≈ $80/mo × 24 mo × 0.85 margin ≈ $1,630 gross profit per customer.**

## CAC by channel (hypothesis, $0 paid budget phase)

| Channel | Est. CAC | Basis |
|---|---|---|
| Community/content (Reddit, Discord, teardown posts) | ~$5–15 | Time cost only; converts on trust |
| Shared-report viral loop (`?w=` URLs, exports) | ~$2–8 | Near-zero marginal cost per impression |
| SEO / launch directories (Product Hunt, etc.) | ~$10–30 | One-time spike, decays |
| Outbound to eng leads | ~$20–50 | Founder time is the cost |

Working assumption: **blended CAC ≈ $20** in the organic phase.

## Required funnel conversion rates

For every 1,000 qualified visits (eng leads who recognize their LLM bill problem):

- Visit → generate report: **40%** (the product must deliver value in <2 min, no signup)
- Report → identify >15% savings: **50%** of reporters (validates product-market fit signal)
- Engaged user → email/call capture: **10%**
- Call → paid conversion: **25%** (high-intent B2B)

Net: ~1,000 visits → ~400 reports → ~50 captured → ~12 paid customers ≈ **1.2% visit-to-paid**.

## Rough math to $1M ARR in 18 months

$1M ARR = ~$83k MRR. At $80 blended ARPU → **~1,040 paying customers**.

Path:
- Months 1–6 (organic): ~150 customers via community + viral reports.
- Months 7–12: add one paid channel (dev-tool newsletter sponsorship ~$500, LinkedIn) → ~350 cumulative.
- Months 13–18: convert Team/Scale tiers + annual plans → ~1,040 cumulative.

Sanity check on spend: at $20 blended CAC, 1,040 customers cost ~$21k total CAC against ~$163k gross profit — a ~8:1 LTV:CAC ratio, comfortably above the 3:1 benchmark. The binding constraint is **top-of-funnel volume**, not conversion: ~87k qualified visits needed at 1.2% visit-to-paid, which is why the shareable-report loop matters — it manufactures impressions without ad spend.

## Key risks to these numbers

- LLM bills may be too small (<$2k/mo) to justify $99/mo tooling at seed stage — the customer conversations must validate willingness to pay.
- If >50% of reports show <15% savings, the "wow" moment weakens and funnel rates above are too optimistic.
