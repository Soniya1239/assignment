# Go-To-Market — MeterLine

## Exact target user

**Primary:** Engineering Lead or Head of AI Platform at a seed-to-Series-B SaaS company (10–200 employees) that has shipped at least one LLM feature to production. Secondary: indie developers and agencies running client LLM workloads who feel LLM spend but have no FinOps tooling.

## Trigger moment

The "bill shock" moment: a monthly OpenAI/Anthropic invoice jumps 2–3× after a launch, a new model generation ships and someone asks "should we switch everything?", or an eng lead is asked in a budget review to justify or cut LLM spend. Secondary trigger: reading about prompt caching / batch APIs and not knowing which apply to their traffic.

## Where they are online

- r/LocalLLaMA, r/MachineLearning (cost-optimization threads), r/SaaS
- Latent Space, Hugging Face Discord, OpenAI Developer Community forum
- X/Twitter #buildinpublic and LLM-cost discourse; Vercel Community
- Indie Hackers, relevant subreddits for agencies/freelancers

## 30-day plan for first 100 users ($0 paid budget)

- **Week 1:** Ship landing page + live demo link; post "I built a deterministic LLM cost optimizer" in r/LocalLLaMA and Latent Space Slack; DM 20 eng leads who recently posted about LLM costs.
- **Week 2:** Publish 2 teardown posts — "What a typical support bot costs across GPT-4o vs GPT-4o-mini vs Claude Haiku" using MeterLine itself as the demo (dogfooding = content). Share export-report JSON/CSV screenshots.
- **Week 3:** Answer "how do I reduce my OpenAI bill" questions on Reddit/HN/Discord with the tool link (genuinely helpful, not spammy); launch a "share your optimized workload" loop — every shared `?w=` URL is a landing page impression.
- **Week 4:** Collect the 3 customer conversations, iterate intake prompt from real descriptions, add waitlist for team features; reach out to 10 dev-tool newsletters for a free feature mention.

## Unique distribution channel

**The shareable report itself.** Every optimization result can be exported (Markdown/JSON/CSV) or shared via `?w=` URL — each shared artifact is a self-demonstrating ad that shows real dollar savings. Optimize for "screenshot-worthy" reports: the savings percentage and lever breakdown are designed to be pasted into Slack/PRs.

## Week-1 metrics that matter

- **Reports generated with >15% identified savings** (proof the product finds real value)
- **Share/export rate** per active workload (distribution loop health)
- **Intake → added-to-builder conversion** (is plain-English intake actually usable?)
- **Week-1 retention** (do people come back after the first "wow" report?)
