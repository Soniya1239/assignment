/**
 * Domain models for LLM pricing catalog.
 * All prices are in USD per 1M tokens.
 * Prices marked with TODO need verification from official documentation.
 */

export type Provider = 'openai' | 'anthropic' | 'google' | 'mistral' | 'deepseek' | 'groq';
export type Tier = 'flagship' | 'mid' | 'small';
export type TaskType = 'chat' | 'classification' | 'summarisation' | 'code' | 'rag' | 'agentic';
export type QualityRequirement = 'frontier' | 'good_enough' | 'cheapest';

/**
 * Represents a single LLM model with pricing and capabilities.
 */
export interface Model {
  /** Unique identifier for the model (e.g., 'openai-gpt-4o') */
  id: string;
  /** Provider hosting the model */
  provider: Provider;
  /** Human-readable model name */
  name: string;
  /** Performance tier within provider's lineup */
  tier: Tier;
  /** Input token price per 1M tokens */
  inputPricePer1M: number;
  /** Output token price per 1M tokens */
  outputPricePer1M: number;
  /** Cache write price per 1M tokens (null if not supported) */
  cacheWritePricePer1M: number | null;
  /** Cache read price per 1M tokens (null if not supported) */
  cacheReadPricePer1M: number | null;
  /** Batch discount rate (0 to 0.5, e.g., 0.5 = 50% off) */
  batchDiscountRate: number;
  /** List of task types this model supports */
  supportedTasks: TaskType[];
  /** Quality score (0-100) for each supported task type */
  qualityScoreByTask: Record<TaskType, number>;
  /** URL to official pricing documentation */
  pricingSourceUrl: string;
}

/**
 * Complete catalog of 18 models across 6 providers.
 * Each provider contributes flagship, mid-tier, and small models.
 */
export const MODELS: readonly Model[] = [
  // === OPENAI ===
  {
    id: 'openai-gpt-4o',
    provider: 'openai',
    name: 'GPT-4o',
    tier: 'flagship',
    inputPricePer1M: 2.50, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 10.00, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: 0.375, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheReadPricePer1M: 0.075, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    batchDiscountRate: 0.5, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 95,
      classification: 92,
      summarisation: 94,
      code: 93,
      rag: 91,
      agentic: 96,
    },
    pricingSourceUrl: 'https://openai.com/api/pricing',
  },
  {
    id: 'openai-gpt-4o-mini',
    provider: 'openai',
    name: 'GPT-4o Mini',
    tier: 'mid',
    inputPricePer1M: 0.15, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.60, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: 0.0225, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheReadPricePer1M: 0.0045, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    batchDiscountRate: 0.5, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 85,
      classification: 82,
      summarisation: 84,
      code: 80,
      rag: 81,
      agentic: 83,
    },
    pricingSourceUrl: 'https://openai.com/api/pricing',
  },
  {
    id: 'openai-gpt-4.1-mini',
    provider: 'openai',
    name: 'GPT-4.1 Mini',
    tier: 'small',
    inputPricePer1M: 0.039, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.15, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.5, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag'],
    qualityScoreByTask: {
      chat: 75,
      classification: 72,
      summarisation: 74,
      code: 70,
      rag: 71,
      agentic: 0, // Not supported
    },
    pricingSourceUrl: 'https://openai.com/api/pricing',
  },

  // === ANTHROPIC ===
  {
    id: 'anthropic-claude-3.7-sonnet',
    provider: 'anthropic',
    name: 'Claude 3.7 Sonnet',
    tier: 'flagship',
    inputPricePer1M: 3.00, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 15.00, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: 0.30, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheReadPricePer1M: 0.03, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    batchDiscountRate: 0.5, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 96,
      classification: 93,
      summarisation: 95,
      code: 94,
      rag: 92,
      agentic: 97,
    },
    pricingSourceUrl: 'https://www.anthropic.com/pricing',
  },
  {
    id: 'anthropic-claude-3.5-sonnet',
    provider: 'anthropic',
    name: 'Claude 3.5 Sonnet',
    tier: 'mid',
    inputPricePer1M: 0.30, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 1.50, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: 0.03, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheReadPricePer1M: 0.003, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    batchDiscountRate: 0.5, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 88,
      classification: 85,
      summarisation: 87,
      code: 86,
      rag: 84,
      agentic: 89,
    },
    pricingSourceUrl: 'https://www.anthropic.com/pricing',
  },
  {
    id: 'anthropic-claude-3-haiku',
    provider: 'anthropic',
    name: 'Claude 3 Haiku',
    tier: 'small',
    inputPricePer1M: 0.025, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.125, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.5, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'rag'],
    qualityScoreByTask: {
      chat: 72,
      classification: 70,
      summarisation: 71,
      code: 0, // Not recommended for code
      rag: 69,
      agentic: 0, // Not supported
    },
    pricingSourceUrl: 'https://www.anthropic.com/pricing',
  },

  // === GOOGLE (GEMINI) ===
  {
    id: 'google-gemini-2.5-pro',
    provider: 'google',
    name: 'Gemini 2.5 Pro',
    tier: 'flagship',
    inputPricePer1M: 1.25, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 5.00, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: 0.125, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheReadPricePer1M: 0.0125, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    batchDiscountRate: 0.5, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 94,
      classification: 91,
      summarisation: 93,
      code: 92,
      rag: 90,
      agentic: 95,
    },
    pricingSourceUrl: 'https://cloud.google.com/vertex-ai/generative-ai/pricing',
  },
  {
    id: 'google-gemini-2.0-flash',
    provider: 'google',
    name: 'Gemini 2.0 Flash',
    tier: 'mid',
    inputPricePer1M: 0.075, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.30, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: 0.0075, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheReadPricePer1M: 0.00075, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    batchDiscountRate: 0.5, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 86,
      classification: 83,
      summarisation: 85,
      code: 84,
      rag: 82,
      agentic: 87,
    },
    pricingSourceUrl: 'https://cloud.google.com/vertex-ai/generative-ai/pricing',
  },
  {
    id: 'google-gemini-1.5-flash',
    provider: 'google',
    name: 'Gemini 1.5 Flash',
    tier: 'small',
    inputPricePer1M: 0.019, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.075, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.5, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag'],
    qualityScoreByTask: {
      chat: 78,
      classification: 75,
      summarisation: 77,
      code: 76,
      rag: 74,
      agentic: 0, // Not supported
    },
    pricingSourceUrl: 'https://cloud.google.com/vertex-ai/generative-ai/pricing',
  },

  // === MISTRAL ===
  {
    id: 'mistral-mistral-large',
    provider: 'mistral',
    name: 'Mistral Large',
    tier: 'flagship',
    inputPricePer1M: 2.00, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 6.00, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: 0.20, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheReadPricePer1M: 0.02, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    batchDiscountRate: 0.25, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 90,
      classification: 87,
      summarisation: 89,
      code: 88,
      rag: 86,
      agentic: 91,
    },
    pricingSourceUrl: 'https://mistral.ai/pricing',
  },
  {
    id: 'mistral-mistral-medium',
    provider: 'mistral',
    name: 'Mistral Medium',
    tier: 'mid',
    inputPricePer1M: 0.27, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.81, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: 0.027, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheReadPricePer1M: 0.0027, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    batchDiscountRate: 0.25, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 82,
      classification: 79,
      summarisation: 81,
      code: 80,
      rag: 78,
      agentic: 83,
    },
    pricingSourceUrl: 'https://mistral.ai/pricing',
  },
  {
    id: 'mistral-mistral-tiny',
    provider: 'mistral',
    name: 'Mistral Tiny',
    tier: 'small',
    inputPricePer1M: 0.014, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.042, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.25, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'rag'],
    qualityScoreByTask: {
      chat: 70,
      classification: 68,
      summarisation: 69,
      code: 0, // Not recommended for code
      rag: 67,
      agentic: 0, // Not supported
    },
    pricingSourceUrl: 'https://mistral.ai/pricing',
  },

  // === DEEPSEEK ===
  {
    id: 'deepseek-deepseek-v3',
    provider: 'deepseek',
    name: 'DeepSeek V3',
    tier: 'flagship',
    inputPricePer1M: 0.14, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.28, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.0, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 89,
      classification: 86,
      summarisation: 88,
      code: 90,
      rag: 85,
      agentic: 87,
    },
    pricingSourceUrl: 'https://www.deepseek.com/pricing',
  },
  {
    id: 'deepseek-deepseek-v2.5',
    provider: 'deepseek',
    name: 'DeepSeek V2.5',
    tier: 'mid',
    inputPricePer1M: 0.014, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.028, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.0, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag'],
    qualityScoreByTask: {
      chat: 80,
      classification: 77,
      summarisation: 79,
      code: 81,
      rag: 76,
      agentic: 0, // Not supported
    },
    pricingSourceUrl: 'https://www.deepseek.com/pricing',
  },
  {
    id: 'deepseek-deepseek-coder',
    provider: 'deepseek',
    name: 'DeepSeek Coder',
    tier: 'small',
    inputPricePer1M: 0.002, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.004, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.0, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['code', 'chat', 'classification'],
    qualityScoreByTask: {
      chat: 65,
      classification: 62,
      summarisation: 0, // Not optimized for summarization
      code: 75,
      rag: 0, // Not recommended for RAG
      agentic: 0, // Not supported
    },
    pricingSourceUrl: 'https://www.deepseek.com/pricing',
  },

  // === GROQ (hosted open-weight models) ===
  {
    id: 'groq-llama-3.3-70b',
    provider: 'groq',
    name: 'Llama 3.3 70B',
    tier: 'flagship',
    inputPricePer1M: 0.59, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.79, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.0, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
    qualityScoreByTask: {
      chat: 87,
      classification: 84,
      summarisation: 86,
      code: 85,
      rag: 83,
      agentic: 88,
    },
    pricingSourceUrl: 'https://groq.com/pricing',
  },
  {
    id: 'groq-llama-3.1-8b',
    provider: 'groq',
    name: 'Llama 3.1 8B',
    tier: 'mid',
    inputPricePer1M: 0.05, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.08, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.0, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation', 'code', 'rag'],
    qualityScoreByTask: {
      chat: 76,
      classification: 73,
      summarisation: 75,
      code: 74,
      rag: 72,
      agentic: 0, // Not supported
    },
    pricingSourceUrl: 'https://groq.com/pricing',
  },
  {
    id: 'groq-gemma-2-2b',
    provider: 'groq',
    name: 'Gemma 2 2B',
    tier: 'small',
    inputPricePer1M: 0.01, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    outputPricePer1M: 0.01, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscountRate: 0.0, // TODO: VERIFY_PRICE_FROM_OFFICIAL_DOCS
    supportedTasks: ['chat', 'classification', 'summarisation'],
    qualityScoreByTask: {
      chat: 68,
      classification: 65,
      summarisation: 67,
      code: 0, // Not recommended for code
      rag: 0, // Not recommended for RAG
      agentic: 0, // Not supported
    },
    pricingSourceUrl: 'https://groq.com/pricing',
  },
] as const;

/**
 * Helper to get a model by ID.
 */
export function getModelById(id: string): Model | undefined {
  return MODELS.find((m) => m.id === id);
}

/**
 * Helper to get all models for a specific provider.
 */
export function getModelsByProvider(provider: Provider): readonly Model[] {
  return MODELS.filter((m) => m.provider === provider);
}

/**
 * Helper to get all models of a specific tier.
 */
export function getModelsByTier(tier: Tier): readonly Model[] {
  return MODELS.filter((m) => m.tier === tier);
}
