# Landing Copy — MeterLine

## Hero

**Headline (7 words):** See exactly where your LLM bill is leaking.

**Subheadline (18 words):** MeterLine models your workloads across 18 models, applies five proven cost levers, and shows the dollar savings — deterministically.

**Primary CTA:** Analyze my workload — free, no signup

## Social proof block

> [Mocked] "Cut our support-bot inference costs 38% in an afternoon." — *Engineering Lead, Series A fintech*
> [Mocked] "Finally a tool that shows the math, not just a dashboard." — *Head of AI, B2B SaaS*
> [Mocked] "The shareable report ended our 'why is the OpenAI bill so high' meetings." — *CTO, dev-tools startup*

*(All testimonials above are placeholders for real customer quotes.)*

## FAQs

**Is my data stored?**
No. Workloads live in your browser's localStorage and share links encode the workload in the URL itself. The only server call is the optional plain-English intake, which sends your description text to an LLM provider — never your full workload data, and never stored by us.

**How accurate is this?**
Cost math is deterministic arithmetic over published per-1M-token prices — same input, same output, every time. Token estimates and quality scores are clearly labeled approximations, and every report links to the pricing sources and methodology used.

**Do I need an API key or account?**
No account and no key needed for the core optimizer, reports, and sharing. Plain-English intake uses our server-side key when configured; without it, everything else works identically via the manual builder.

**Which models do you support?**
18 models across OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq — with pricing and per-task quality scores in a browsable explorer.

**What do the five levers actually do?**
Model downgrade (switch to a cheaper model meeting your quality floor), prompt caching (reuse repeated prefixes), batch pricing (async discounts), routing (send easy tasks to small models), and committed capacity (volume discounts). They're applied in a fixed order so savings never double-count.
