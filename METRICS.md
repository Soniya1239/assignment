# Metrics — MeterLine

## North Star metric

**Monthly Savings Identified (MSI)** — the total dollar amount of *verified, engine-computed* monthly savings surfaced across all workloads in a period.

Rationale: it directly measures the product's core promise (find real money), correlates with every downstream outcome (reports shared, exports downloaded, paid conversion), and can't be gamed by vanity usage — a user who generates a report showing $0 savings contributes $0 to the north star. DAU/MAU are meaningless for a tool people use a few times a month during budget reviews.

## Three input metrics

1. **Workloads created per week** — depth of engagement; a user with 5+ workload lines is modeling real infrastructure.
2. **Share/export rate** — % of optimization views that end in a shared URL, copied summary, or file download. This is the viral-loop health metric.
3. **Savings-per-report distribution** — median and % of reports showing >15% savings. Product-health metric: if it drops, the catalog or engine needs work, not the marketing.

## What to instrument first

In priority order (all client-side, no backend needed initially):

1. **Funnel events:** `intake_submitted`, `workload_added` (source: manual vs intake), `report_viewed`, `report_shared`, `report_exported`.
2. **Outcome event:** `savings_identified` with the computed monthly savings value — feeds the north star directly.
3. **Retention proxy:** `return_visit` (localStorage last-seen timestamp comparison) since there's no auth yet.

A lightweight approach: a tiny `track()` wrapper writing to `localStorage` + optional beacon to an endpoint later. Don't build analytics infra before there's traffic to analyze.

## Pivot trigger

**If, after ~500 reports across ~100 unique users, fewer than 20% of reports identify >15% savings** — the product isn't finding enough value for its target users (either wrong audience, wrong levers, or LLM bills too small to matter). That number would force a pivot: either narrow to a segment with bigger bills (agentic/RAG workloads), or reposition from "save money" to "model before you ship" (pre-launch cost estimation).

Secondary trigger: if share/export rate stays under 5% after the teardown-content campaign, the distribution loop isn't working and GTM needs a different channel.
