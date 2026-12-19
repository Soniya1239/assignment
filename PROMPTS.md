# Prompts — Plain-English Intake

This document records the exact prompts and schema used by `POST /api/intake`, why they are shaped this way, and what failed in earlier iterations.

## System prompt (OpenAI)

```
You output only valid JSON matching the requested schema.
```

(Gemini has no separate system role; the same instruction is folded into the single user prompt.)

## User prompt template

Built by `buildPrompt(description)` in `app/api/intake/route.ts`:

```
You convert a plain-English description of an LLM workload into structured JSON.
Return ONLY a JSON object of the form {"lines":[ ... ]} with 1-10 entries.
Each line must have exactly these fields:
- name: short label for the workload
- provider: one of openai, anthropic, google, mistral, deepseek, groq
- modelId: a model id from this catalog: <all 18 ids injected as `id (provider, tier)`>
- requestsPerMonth: integer estimate of monthly requests
- avgInputTokens: integer estimate of average input tokens per request
- avgOutputTokens: integer estimate of average output tokens per request
- taskType: one of chat, classification, summarisation, code, rag, agentic
- qualityRequirement: one of frontier, good_enough, cheapest
- repeatedPrefixShare: number 0-1, fraction of input that is a repeated/cacheable prefix (0 if unknown)
- batchEligibleShare: number 0-1, fraction of traffic eligible for batch pricing (0 if unknown)
- inferredFields: array of field names you had to guess rather than read directly from the description
If a value is not stated, make a reasonable estimate and list the field in inferredFields.
Description:
<user's description, max 1500 chars>
```

Call parameters: OpenAI `gpt-4o-mini`, `temperature: 0`, `response_format: { type: 'json_object' }`; Gemini `gemini-2.0-flash`, `temperature: 0`, `responseMimeType: 'application/json'`.

## Output schema (Zod, `src/lib/intake.ts`)

```ts
IntakeLineSchema = z.object({
  name: z.string().min(1),
  provider: z.enum(['openai','anthropic','google','mistral','deepseek','groq']),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().min(0),
  avgInputTokens: z.number().min(0),
  avgOutputTokens: z.number().min(0),
  taskType: z.enum(['chat','classification','summarisation','code','rag','agentic']),
  qualityRequirement: z.enum(['frontier','good_enough','cheapest']),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchEligibleShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()).optional(),
});

IntakeResponseSchema = z.object({ lines: z.array(IntakeLineSchema).min(1).max(10) });
```

## Why it's written this way

- **Closed enums everywhere** (`provider`, `taskType`, `qualityRequirement`): the engine only understands these values, so anything else is rejected rather than coerced — bad LLM output fails loudly at the schema boundary instead of producing wrong costs.
- **`modelId` is a free string in the schema but constrained by the prompt's injected catalog**: Zod can't cheaply validate "is this one of 18 ids" without coupling the schema to `MODELS`, so the prompt does the constraining and Zod does the shape-checking. (Engine-side `getModelById` handles unknown ids downstream.)
- **`inferredFields` exists for trust, not correctness**: it lets the UI badge guessed values so users can correct them before committing — estimation is allowed, deception is not.
- **`min(1).max(10)` on lines**: bounds response size and UI preview length; more than 10 workloads belongs in the manual builder anyway.
- **Shares clamped to 0–1**: matches `WorkloadLineSchema` exactly so intake output can flow into `optimizeWorkload` without transformation.

## What failed in earlier iterations

1. **Prose-wrapped JSON** — early versions returned markdown fences and commentary. Fixed with `json_object` response format / `responseMimeType` and "Return ONLY a JSON object."
2. **Hallucinated model IDs** — the model invented `gpt-4-turbo`-style IDs absent from the catalog. Fixed by injecting all 18 `id (provider, tier)` pairs into the prompt.
3. **Silent guessing** — token estimates were presented as fact. Fixed by adding `inferredFields` and surfacing them as UI badges.
4. **Out-of-range values** — shares like `40` (percent-style) instead of `0.4`. The schema's `.min(0).max(1)` now rejects these, triggering the fallback rather than corrupting cost math.
