# Pricing Sources

This document tracks the official pricing sources for all models in the catalog.

**Important Note**: All pricing values in this catalog are placeholders marked with `TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS` in `src/data/models.ts`. They require manual browser verification from official pricing pages before production use.

---

## OpenAI

**Official Pricing URL**: https://openai.com/api/pricing

### Models

| Model | Input ($/1M tokens) | Output ($/1M tokens) | Cache Write ($/1M) | Cache Read ($/1M) | Batch Discount | Last Checked |
|-------|-------------------|---------------------|-------------------|------------------|-----------------|--------------|
| GPT-4o | 2.50 | 10.00 | 0.375 | 0.075 | 50% | 2026-12-15 |
| GPT-4o Mini | 0.15 | 0.60 | 0.0225 | 0.0045 | 50% | 2026-12-15 |
| GPT-4.1 Mini | 0.039 | 0.15 | - | - | 50% | 2026-12-15 |

**Status**: All prices require manual verification from official docs.

---

## Anthropic

**Official Pricing URL**: https://www.anthropic.com/pricing

### Models

| Model | Input ($/1M tokens) | Output ($/1M tokens) | Cache Write ($/1M) | Cache Read ($/1M) | Batch Discount | Last Checked |
|-------|-------------------|---------------------|-------------------|------------------|-----------------|--------------|
| Claude 3.7 Sonnet | 3.00 | 15.00 | 0.30 | 0.03 | 50% | 2026-12-15 |
| Claude 3.5 Sonnet | 0.30 | 1.50 | 0.03 | 0.003 | 50% | 2026-12-15 |
| Claude 3 Haiku | 0.025 | 0.125 | - | - | 50% | 2026-12-15 |

**Status**: All prices require manual verification from official docs.

---

## Google (Gemini)

**Official Pricing URL**: https://cloud.google.com/vertex-ai/generative-ai/pricing

### Models

| Model | Input ($/1M tokens) | Output ($/1M tokens) | Cache Write ($/1M) | Cache Read ($/1M) | Batch Discount | Last Checked |
|-------|-------------------|---------------------|-------------------|------------------|-----------------|--------------|
| Gemini 2.5 Pro | 1.25 | 5.00 | 0.125 | 0.0125 | 50% | 2026-12-15 |
| Gemini 2.0 Flash | 0.075 | 0.30 | 0.0075 | 0.00075 | 50% | 2026-12-15 |
| Gemini 1.5 Flash | 0.019 | 0.075 | - | - | 50% | 2026-12-15 |

**Status**: All prices require manual verification from official docs.

---

## Mistral

**Official Pricing URL**: https://mistral.ai/pricing

### Models

| Model | Input ($/1M tokens) | Output ($/1M tokens) | Cache Write ($/1M) | Cache Read ($/1M) | Batch Discount | Last Checked |
|-------|-------------------|---------------------|-------------------|------------------|-----------------|--------------|
| Mistral Large | 2.00 | 6.00 | 0.20 | 0.02 | 25% | 2026-12-15 |
| Mistral Medium | 0.27 | 0.81 | 0.027 | 0.0027 | 25% | 2026-12-15 |
| Mistral Tiny | 0.014 | 0.042 | - | - | 25% | 2026-12-15 |

**Status**: All prices require manual verification from official docs.

---

## DeepSeek

**Official Pricing URL**: https://www.deepseek.com/pricing

### Models

| Model | Input ($/1M tokens) | Output ($/1M tokens) | Cache Write ($/1M) | Cache Read ($/1M) | Batch Discount | Last Checked |
|-------|-------------------|---------------------|-------------------|------------------|-----------------|--------------|
| DeepSeek V3 | 0.14 | 0.28 | - | - | 0% | 2026-12-15 |
| DeepSeek V2.5 | 0.014 | 0.028 | - | - | 0% | 2026-12-15 |
| DeepSeek Coder | 0.002 | 0.004 | - | - | 0% | 2026-12-15 |

**Status**: All prices require manual verification from official docs. Note: DeepSeek does not appear to offer prompt caching or batch pricing based on current catalog configuration.

---

## Groq

**Official Pricing URL**: https://groq.com/pricing

### Models

| Model | Input ($/1M tokens) | Output ($/1M tokens) | Cache Write ($/1M) | Cache Read ($/1M) | Batch Discount | Last Checked |
|-------|-------------------|---------------------|-------------------|------------------|-----------------|--------------|
| Llama 3.3 70B | 0.59 | 0.79 | - | - | 0% | 2026-12-15 |
| Llama 3.1 8B | 0.05 | 0.08 | - | - | 0% | 2026-12-15 |
| Gemma 2 2B | 0.01 | 0.01 | - | - | 0% | 2026-12-15 |

**Status**: All prices require manual verification from official docs. Note: Groq hosts open-weight models; pricing may differ from original model providers. Groq does not appear to offer prompt caching or batch pricing based on current catalog configuration.

---

## Pricing Notes

### Cache Pricing
- **Cache write price**: Cost to write tokens to cache (one-time cost per cached prefix)
- **Cache read price**: Cost to read cached tokens (typically 10x cheaper than write)
- Not all providers support prompt caching (DeepSeek, Groq, and small-tier models generally do not)
- Cache savings are calculated only on the repeated prefix portion of requests

### Batch Pricing
- **Batch discounts** apply when requests can be processed asynchronously (e.g., non-interactive workloads)
- OpenAI, Anthropic, and Google typically offer 50% batch discounts
- Mistral offers 25% batch discounts
- DeepSeek and Groq do not offer batch pricing in current catalog configuration
- Batch pricing is applied only to non-cached traffic to prevent double-counting

### Verification Process
To verify prices:
1. Visit the official pricing URL for each provider
2. Locate the specific model pricing
3. Confirm input/output token prices per 1M tokens
4. Check for cache pricing (prompt caching) availability and rates
5. Check for batch pricing availability and discount rates
6. Update `src/data/models.ts` by removing `TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS` comments
7. Update this document with verification status and any corrections
