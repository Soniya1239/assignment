# Model Tiers

This document defines the tier classification and quality ratings for models across all providers.

**Important Note**: Quality scores are engineering estimates based on general knowledge of model capabilities as of 2026-12-15. They should be refined with actual benchmark data before production use.

---

## Tier Definitions

### Flagship
- Highest performance models from each provider
- Best for complex, multi-step reasoning tasks
- Highest quality scores across all task types
- Most expensive per token
- Best for: agentic workflows, complex code generation, frontier quality requirements

### Mid
- Balanced performance and cost
- Good for most production workloads
- Moderate quality scores
- Middle ground pricing
- Best for: general chat, summarization, classification, good_enough quality requirements

### Small
- Lowest cost models
- Fast inference
- Lower quality scores
- May have limited task support
- Best for: simple tasks, high-volume workloads, cheapest quality requirements

---

## Provider Tier Mapping

| Provider | Flagship | Mid | Small |
|----------|----------|-----|-------|
| OpenAI | GPT-4o | GPT-4o Mini | GPT-4.1 Mini |
| Anthropic | Claude 3.7 Sonnet | Claude 3.5 Sonnet | Claude 3 Haiku |
| Google | Gemini 2.5 Pro | Gemini 2.0 Flash | Gemini 1.5 Flash |
| Mistral | Mistral Large | Mistral Medium | Mistral Tiny |
| DeepSeek | DeepSeek V3 | DeepSeek V2.5 | DeepSeek Coder |
| Groq | Llama 3.3 70B | Llama 3.1 8B | Gemma 2 2B |

---

## Task-Specific Quality Tiers

### Chat

| Model | Quality Score | Tier | Notes |
|-------|---------------|------|-------|
| Claude 3.7 Sonnet | 96 | Flagship | Engineering estimate: best-in-class conversational AI |
| GPT-4o | 95 | Flagship | Engineering estimate: excellent conversation quality |
| Gemini 2.5 Pro | 94 | Flagship | Engineering estimate: strong multimodal chat |
| Claude 3.5 Sonnet | 88 | Mid | Engineering estimate: very good for production chat |
| Gemini 2.0 Flash | 86 | Mid | Engineering estimate: fast, good quality |
| DeepSeek V3 | 89 | Flagship | Engineering estimate: competitive with flagship models |
| Llama 3.3 70B (Groq) | 87 | Flagship | Engineering estimate: strong open-weight model |
| GPT-4o Mini | 85 | Mid | Engineering estimate: good balance of cost/quality |
| Gemini 1.5 Flash | 78 | Small | Engineering estimate: fast but lower quality |
| Llama 3.1 8B (Groq) | 76 | Mid | Engineering estimate: decent for simple chat |
| Mistral Large | 90 | Flagship | Engineering estimate: strong European alternative |
| Mistral Medium | 82 | Mid | Engineering estimate: good general-purpose chat |
| GPT-4.1 Mini | 75 | Small | Engineering estimate: basic chat capabilities |
| DeepSeek V2.5 | 80 | Mid | Engineering estimate: cost-effective option |
| Claude 3 Haiku | 72 | Small | Engineering estimate: fast but limited reasoning |
| Mistral Tiny | 70 | Small | Engineering estimate: minimal viable chat |
| Gemma 2 2B (Groq) | 68 | Small | Engineering estimate: very basic chat |
| DeepSeek Coder | 65 | Small | Engineering estimate: optimized for code, not chat |

**Benchmark References**:
- [LMSYS Chatbot Arena](https://lmarena.ai/) - Human preference rankings for chat models
- [Chatbot Arena Leaderboard](https://lmarena.ai/?leaderboard) - Updated ELO ratings

---

### Classification

| Model | Quality Score | Tier | Notes |
|-------|---------------|------|-------|
| Claude 3.7 Sonnet | 93 | Flagship | Engineering estimate: excellent classification accuracy |
| GPT-4o | 92 | Flagship | Engineering estimate: strong classification performance |
| Gemini 2.5 Pro | 91 | Flagship | Engineering estimate: good for structured output |
| Claude 3.5 Sonnet | 85 | Mid | Engineering estimate: reliable for production classification |
| DeepSeek V3 | 86 | Flagship | Engineering estimate: competitive classification |
| Mistral Large | 87 | Flagship | Engineering estimate: strong classification |
| Llama 3.3 70B (Groq) | 84 | Flagship | Engineering estimate: decent classification |
| GPT-4o Mini | 82 | Mid | Engineering estimate: good for simple classification |
| Gemini 2.0 Flash | 83 | Mid | Engineering estimate: fast classification |
| Mistral Medium | 79 | Mid | Engineering estimate: adequate classification |
| DeepSeek V2.5 | 77 | Mid | Engineering estimate: cost-effective classification |
| Gemini 1.5 Flash | 75 | Small | Engineering estimate: basic classification |
| Llama 3.1 8B (Groq) | 73 | Mid | Engineering estimate: simple classification tasks |
| GPT-4.1 Mini | 72 | Small | Engineering estimate: minimal classification |
| Claude 3 Haiku | 70 | Small | Engineering estimate: fast but lower accuracy |
| Mistral Tiny | 68 | Small | Engineering estimate: limited classification |
| Gemma 2 2B (Groq) | 65 | Small | Engineering estimate: very basic classification |
| DeepSeek Coder | 62 | Small | Engineering estimate: not optimized for classification |

**Benchmark References**:
- [MMLU Benchmark](https://github.com/hendrycks/test) - Massive Multitask Language Understanding
- [Hugging Face Leaderboards](https://huggingface.co/spaces) - Model performance benchmarks

---

### Summarisation

| Model | Quality Score | Tier | Notes |
|-------|---------------|------|-------|
| Claude 3.7 Sonnet | 95 | Flagship | Engineering estimate: excellent summarization |
| GPT-4o | 94 | Flagship | Engineering estimate: strong summarization |
| Gemini 2.5 Pro | 93 | Flagship | Engineering estimate: good long-context summarization |
| Claude 3.5 Sonnet | 87 | Mid | Engineering estimate: reliable summarization |
| DeepSeek V3 | 88 | Flagship | Engineering estimate: competitive summarization |
| Mistral Large | 89 | Flagship | Engineering estimate: strong summarization |
| Llama 3.3 70B (Groq) | 86 | Flagship | Engineering estimate: decent summarization |
| GPT-4o Mini | 84 | Mid | Engineering estimate: good for basic summarization |
| Gemini 2.0 Flash | 85 | Mid | Engineering estimate: fast summarization |
| DeepSeek V2.5 | 79 | Mid | Engineering estimate: cost-effective summarization |
| Mistral Medium | 81 | Mid | Engineering estimate: adequate summarization |
| Gemini 1.5 Flash | 77 | Small | Engineering estimate: basic summarization |
| Llama 3.1 8B (Groq) | 75 | Mid | Engineering estimate: simple summarization |
| GPT-4.1 Mini | 74 | Small | Engineering estimate: minimal summarization |
| Claude 3 Haiku | 71 | Small | Engineering estimate: fast but lower quality |
| Mistral Tiny | 69 | Small | Engineering estimate: limited summarization |
| Gemma 2 2B (Groq) | 67 | Small | Engineering estimate: very basic summarization |
| DeepSeek Coder | 0 | Small | Not optimized for summarization (marked as 0) |

**Benchmark References**:
- [CNN/DailyMail Dataset](https://huggingface.co/datasets/cnn_dailymail) - Summarization benchmark
- [XSum Dataset](https://huggingface.co/datasets/xsum) - Extreme summarization benchmark

---

### Code

| Model | Quality Score | Tier | Notes |
|-------|---------------|------|-------|
| Claude 3.7 Sonnet | 94 | Flagship | Engineering estimate: excellent coding |
| GPT-4o | 93 | Flagship | Engineering estimate: strong code generation |
| Gemini 2.5 Pro | 92 | Flagship | Engineering estimate: good code capabilities |
| DeepSeek V3 | 90 | Flagship | Engineering estimate: excellent for code |
| Mistral Large | 88 | Flagship | Engineering estimate: strong coding |
| Claude 3.5 Sonnet | 86 | Mid | Engineering estimate: good for coding |
| Gemini 2.0 Flash | 84 | Mid | Engineering estimate: decent code generation |
| Llama 3.3 70B (Groq) | 85 | Flagship | Engineering estimate: good coding |
| DeepSeek V2.5 | 81 | Mid | Engineering estimate: cost-effective coding |
| Mistral Medium | 80 | Mid | Engineering estimate: adequate coding |
| GPT-4o Mini | 80 | Mid | Engineering estimate: basic coding |
| Llama 3.1 8B (Groq) | 74 | Mid | Engineering estimate: simple coding tasks |
| Gemini 1.5 Flash | 76 | Small | Engineering estimate: basic code |
| GPT-4.1 Mini | 70 | Small | Engineering estimate: minimal coding |
| DeepSeek Coder | 75 | Small | Engineering estimate: specialized for code |
| Mistral Tiny | 0 | Small | Not recommended for code (marked as 0) |
| Claude 3 Haiku | 0 | Small | Not recommended for code (marked as 0) |
| Gemma 2 2B (Groq) | 0 | Small | Not recommended for code (marked as 0) |

**Benchmark References**:
- [HumanEval](https://github.com/openai/human-eval) - Python coding benchmark
- [MBPP](https://github.com/mbpp/mbpp) - Mostly Basic Python Problems
- [Codeforces](https://codeforces.com/) - Competitive programming benchmark
- [SWE-bench](https://github.com/princeton-nlp/SWE-bench) - Software engineering benchmark

---

### RAG (Retrieval-Augmented Generation)

| Model | Quality Score | Tier | Notes |
|-------|---------------|------|-------|
| Claude 3.7 Sonnet | 92 | Flagship | Engineering estimate: excellent for RAG |
| GPT-4o | 91 | Flagship | Engineering estimate: strong RAG performance |
| Gemini 2.5 Pro | 90 | Flagship | Engineering estimate: good long-context RAG |
| DeepSeek V3 | 85 | Flagship | Engineering estimate: competitive RAG |
| Mistral Large | 86 | Flagship | Engineering estimate: strong RAG |
| Claude 3.5 Sonnet | 84 | Mid | Engineering estimate: reliable RAG |
| Llama 3.3 70B (Groq) | 83 | Flagship | Engineering estimate: decent RAG |
| GPT-4o Mini | 81 | Mid | Engineering estimate: good for basic RAG |
| Gemini 2.0 Flash | 82 | Mid | Engineering estimate: fast RAG |
| Mistral Medium | 78 | Mid | Engineering estimate: adequate RAG |
| DeepSeek V2.5 | 76 | Mid | Engineering estimate: cost-effective RAG |
| Llama 3.1 8B (Groq) | 72 | Mid | Engineering estimate: simple RAG |
| Gemini 1.5 Flash | 74 | Small | Engineering estimate: basic RAG |
| GPT-4.1 Mini | 71 | Small | Engineering estimate: minimal RAG |
| Claude 3 Haiku | 69 | Small | Engineering estimate: fast but lower quality |
| Mistral Tiny | 67 | Small | Engineering estimate: limited RAG |
| Gemma 2 2B (Groq) | 0 | Small | Not recommended for RAG (marked as 0) |
| DeepSeek Coder | 0 | Small | Not recommended for RAG (marked as 0) |

**Benchmark References**:
- [RAGAS](https://github.com/explodinggradients/ragas) - RAG evaluation framework
- [TruthfulQA](https://github.com/sylinrl/TruthfulQA) - Truthfulness benchmark
- [HellaSwag](https://arxiv.org/abs/1905.07830) - Common sense reasoning

---

### Agentic

| Model | Quality Score | Tier | Notes |
|-------|---------------|------|-------|
| Claude 3.7 Sonnet | 97 | Flagship | Engineering estimate: best for agentic workflows |
| GPT-4o | 96 | Flagship | Engineering estimate: excellent for agents |
| Gemini 2.5 Pro | 95 | Flagship | Engineering estimate: strong agentic capabilities |
| Claude 3.5 Sonnet | 89 | Mid | Engineering estimate: good for simple agents |
| Llama 3.3 70B (Groq) | 88 | Flagship | Engineering estimate: decent for agents |
| Gemini 2.0 Flash | 87 | Mid | Engineering estimate: fast agentic workflows |
| DeepSeek V3 | 87 | Flagship | Engineering estimate: competitive for agents |
| Mistral Large | 91 | Flagship | Engineering estimate: strong agentic |
| GPT-4o Mini | 83 | Mid | Engineering estimate: basic agentic tasks |
| Mistral Medium | 83 | Mid | Engineering estimate: adequate agentic |
| DeepSeek V2.5 | 0 | Mid | Not supported for agentic (marked as 0) |
| Llama 3.1 8B (Groq) | 0 | Mid | Not supported for agentic (marked as 0) |
| Gemini 1.5 Flash | 0 | Small | Not supported for agentic (marked as 0) |
| GPT-4.1 Mini | 0 | Small | Not supported for agentic (marked as 0) |
| Claude 3 Haiku | 0 | Small | Not supported for agentic (marked as 0) |
| Mistral Tiny | 0 | Small | Not supported for agentic (marked as 0) |
| Gemma 2 2B (Groq) | 0 | Small | Not supported for agentic (marked as 0) |
| DeepSeek Coder | 0 | Small | Not supported for agentic (marked as 0) |

**Benchmark References**:
- [AgentBench](https://github.com/THUDM/AgentBench) - Agentic workflow benchmark
- [WebArena](https://github.com/web-arena-x/webarena) - Web agent benchmark
- [InterCode](https://github.com/ece-researchlab/InterCode) - Interactive coding benchmark

---

## Task Support by Tier

### Flagship Models
- All task types supported: chat, classification, summarisation, code, rag, agentic
- Highest quality scores for all tasks
- Full prompt caching support
- Full batch pricing support

### Mid Models
- Most task types supported
- May have limited agentic capabilities (depends on provider)
- Good quality scores for most tasks
- Prompt caching support varies by provider
- Batch pricing support varies by provider

### Small Models
- Limited task support (typically chat, classification, summarisation)
- Lower quality scores
- May not support code generation
- May not support RAG
- May not support agentic workflows
- Prompt caching typically not supported
- Batch pricing varies by provider

---

## Quality Requirements Mapping

| Quality Requirement | Minimum Quality Score | Typical Tier Selection |
|---------------------|----------------------|------------------------|
| frontier | 90+ | Flagship |
| good_enough | 75+ | Mid or Flagship |
| cheapest | 0+ | Any (typically Small) |

---

## Routing Strategy

The cost engine applies routing for routable tasks (chat, classification, summarisation) when:
1. The selected model is not already small
2. The provider has a small model that supports the task
3. 60% of requests are routed to the small model, 40% remain on the selected model

This allows for cost savings while maintaining quality for more complex requests.

---

## Engineering Judgment Notes

All quality scores in this catalog are **engineering estimates** based on:
- General knowledge of model capabilities as of 2026-12-15
- Publicly available benchmark results (when known)
- Relative positioning within each provider's model lineup
- Task-specific strengths and weaknesses

**Before production use**, these scores should be:
1. Validated against actual benchmark data
2. Calibrated with real-world performance metrics
3. Adjusted based on specific use case requirements

Models marked with `0` quality score for a task are explicitly **not recommended** for that task type based on engineering judgment (e.g., small models for agentic workflows, code-specialized models for summarization).
