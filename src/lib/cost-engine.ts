/**
 * Deterministic cost engine for LLM workload optimization.
 * NO LLM calls - pure calculation based on pricing models.
 */

import { z } from 'zod';
import { Model, MODELS, getModelById, TaskType, QualityRequirement } from '@/data/models';

// ============================================================================
// INPUT SCHEMAS
// ============================================================================

/**
 * Schema for a single workload line.
 */
export const WorkloadLineSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
  modelId: z.string(),
  requestsPerMonth: z.number().min(0),
  avgInputTokens: z.number().min(0),
  avgOutputTokens: z.number().min(0),
  taskType: z.enum(['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic']),
  qualityRequirement: z.enum(['frontier', 'good_enough', 'cheapest']),
  repeatedPrefixShare: z.number().min(0).max(1), // 0..1, fraction of requests with cacheable prefix
  batchEligibleShare: z.number().min(0).max(1), // 0..1, fraction of requests eligible for batch pricing
});

export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;

/**
 * Schema for the complete workload input.
 */
export const WorkloadSchema = z.object({
  lines: z.array(WorkloadLineSchema),
});

export type Workload = z.infer<typeof WorkloadSchema>;

// ============================================================================
// OUTPUT SCHEMAS
// ============================================================================

/**
 * Cost breakdown for a single optimization lever.
 */
export interface LeverSavings {
  leverName: string;
  monthlySavings: number;
  description: string;
}

/**
 * Model option for a workload line.
 */
export interface ModelOption {
  modelId: string;
  modelName: string;
  provider: string;
  tier: string;
  monthlyCost: number;
  qualityScore: number;
  tradeOffNote: string;
  recommendationReason: string;
}

/**
 * Per-line breakdown with optimization analysis.
 */
export interface LineBreakdown {
  lineId: string;
  lineName: string;
  baselineCost: number;
  optimizedCost: number;
  savings: number;
  selectedModel: ModelOption;
  alternativeOptions: ModelOption[];
  appliedLevers: string[];
}

/**
 * Complete optimization result.
 */
export interface OptimizationResult {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  perLineBreakdown: LineBreakdown[];
  leverTotals: LeverSavings[];
}

// ============================================================================
// QUALITY REQUIREMENT MAPPING
// ============================================================================

/**
 * Maps quality requirements to minimum quality score thresholds.
 * Used for model downgrade selection.
 */
const QUALITY_THRESHOLDS: Record<QualityRequirement, number> = {
  frontier: 90, // Only top-tier models
  good_enough: 75, // Mid-tier acceptable
  cheapest: 0, // Any model that supports the task
};

// ============================================================================
// COST CALCULATION HELPERS
// ============================================================================

/**
 * Calculate monthly cost for a single model based on traffic.
 * Pure function - no side effects.
 */
function calculateModelCost(
  model: Model,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
): number {
  const inputCost = (requestsPerMonth * avgInputTokens * model.inputPricePer1M) / 1_000_000;
  const outputCost = (requestsPerMonth * avgOutputTokens * model.outputPricePer1M) / 1_000_000;
  return inputCost + outputCost;
}

/**
 * Find the cheapest model that meets quality requirements for a task.
 * Returns the same model if already optimal.
 * Note: Currently searches across all providers, not restricted to original provider.
 */
function findCheapestEligibleModel(
  currentModel: Model,
  taskType: TaskType,
  qualityRequirement: QualityRequirement,
): Model {
  const minQualityScore = QUALITY_THRESHOLDS[qualityRequirement];

  // Filter models that support the task and meet quality threshold
  const eligibleModels = MODELS.filter(
    (m) =>
      m.supportedTasks.includes(taskType) &&
      m.qualityScoreByTask[taskType] >= minQualityScore,
  );

  // Sort by total cost (input + output, using average of 1K input/output for comparison)
  const sortedByCost = [...eligibleModels].sort((a, b) => {
    const costA = a.inputPricePer1M + a.outputPricePer1M;
    const costB = b.inputPricePer1M + b.outputPricePer1M;
    return costA - costB;
  });

  // Return the cheapest (first in sorted list)
  return sortedByCost[0] ?? currentModel;
}

/**
 * Calculate savings from prompt caching.
 * Applied only to the selected model, never on discarded models.
 */
function calculateCachingSavings(
  model: Model,
  requestsPerMonth: number,
  avgInputTokens: number,
  repeatedPrefixShare: number,
): number {
  if (!model.cacheWritePricePer1M || !model.cacheReadPricePer1M) {
    return 0;
  }

  // Assume 50% of cached prefix is on average (typical assumption)
  const cachedTokenFraction = repeatedPrefixShare * 0.5;
  const uncachedTokenFraction = 1 - cachedTokenFraction;

  // Cost without caching
  const inputCostWithoutCache =
    (requestsPerMonth * avgInputTokens * model.inputPricePer1M) / 1_000_000;

  // Cost with caching: write cost for cache, read cost for cached tokens, normal cost for uncached
  const cacheWriteCost =
    (requestsPerMonth * avgInputTokens * cachedTokenFraction * model.cacheWritePricePer1M) /
    1_000_000;
  const cacheReadCost =
    (requestsPerMonth * avgInputTokens * cachedTokenFraction * model.cacheReadPricePer1M) /
    1_000_000;
  const uncachedCost =
    (requestsPerMonth * avgInputTokens * uncachedTokenFraction * model.inputPricePer1M) /
    1_000_000;

  const inputCostWithCache = cacheWriteCost + cacheReadCost + uncachedCost;

  return inputCostWithoutCache - inputCostWithCache;
}

/**
 * Calculate savings from batch pricing.
 * Applied to remaining non-cached/eligible traffic.
 */
function calculateBatchSavings(
  model: Model,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  batchEligibleShare: number,
): number {
  if (model.batchDiscountRate === 0) {
    return 0;
  }

  // Calculate cost for batch-eligible portion
  const eligibleRequests = requestsPerMonth * batchEligibleShare;
  const eligibleInputCost =
    (eligibleRequests * avgInputTokens * model.inputPricePer1M) / 1_000_000;
  const eligibleOutputCost =
    (eligibleRequests * avgOutputTokens * model.outputPricePer1M) / 1_000_000;
  const eligibleTotalCost = eligibleInputCost + eligibleOutputCost;

  // Savings = discount rate * eligible cost
  return eligibleTotalCost * model.batchDiscountRate;
}

/**
 * Calculate savings from routing.
 * Routes simple requests to small model when task allows routing
 * and selected model isn't already small.
 */
function calculateRoutingSavings(
  selectedModel: Model,
  taskType: TaskType,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
): { savings: number; smallModel: Model | null } {
  // Routing only applies if:
  // 1. Task type allows routing (chat, classification, summarisation)
  // 2. Selected model is not already small
  // 3. Provider has a small model that supports the task
  const routableTasks: TaskType[] = ['chat', 'classification', 'summarisation'];
  if (!routableTasks.includes(taskType) || selectedModel.tier === 'small') {
    return { savings: 0, smallModel: null };
  }

  // Find the small model from the same provider that supports the task
  const smallModel = MODELS.find(
    (m) =>
      m.provider === selectedModel.provider &&
      m.tier === 'small' &&
      m.supportedTasks.includes(taskType),
  );

  if (!smallModel) {
    return { savings: 0, smallModel: null };
  }

  // Route 60% of requests to small model, 40% stay on selected model
  const routedRequests = requestsPerMonth * 0.6;
  const remainingRequests = requestsPerMonth * 0.4;

  // Cost before routing (all on selected model)
  const costBeforeRouting = calculateModelCost(
    selectedModel,
    requestsPerMonth,
    avgInputTokens,
    avgOutputTokens,
  );

  // Cost after routing
  const routedCost = calculateModelCost(smallModel, routedRequests, avgInputTokens, avgOutputTokens);
  const remainingCost = calculateModelCost(
    selectedModel,
    remainingRequests,
    avgInputTokens,
    avgOutputTokens,
  );
  const costAfterRouting = routedCost + remainingCost;

  return { savings: costBeforeRouting - costAfterRouting, smallModel };
}

// ============================================================================
// MAIN OPTIMIZATION ENGINE
// ============================================================================

/**
 * Main entry point for cost optimization.
 * Applies levers in strict non-overlapping order to prevent double-counting.
 */
export function optimizeWorkload(workload: Workload): OptimizationResult {
  // Validate input
  const validatedWorkload = WorkloadSchema.parse(workload);

  let totalBaselineCost = 0;
  let totalOptimizedCost = 0;
  const lineBreakdowns: LineBreakdown[] = [];
  const leverSavingsMap = new Map<string, number>();

  for (const line of validatedWorkload.lines) {
    const currentModel = getModelById(line.modelId);
    if (!currentModel) {
      throw new Error(`Model not found: ${line.modelId}`);
    }

    // Calculate baseline cost
    const baselineCost = calculateModelCost(
      currentModel,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens,
    );
    totalBaselineCost += baselineCost;

    // === STEP 1: Model Downgrade ===
    const selectedModel = findCheapestEligibleModel(
      currentModel,
      line.taskType,
      line.qualityRequirement,
    );
    const downgradeSavings = baselineCost - calculateModelCost(
      selectedModel,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens,
    );
    let currentCost = baselineCost - downgradeSavings;
    const appliedLevers: string[] = [];

    if (downgradeSavings > 0.01) {
      appliedLevers.push('downgrade');
      leverSavingsMap.set('downgrade', (leverSavingsMap.get('downgrade') ?? 0) + downgradeSavings);
    }

    // === STEP 2: Prompt Caching ===
    // Apply only on selected model, never on discarded model
    const cachingSavings = calculateCachingSavings(
      selectedModel,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.repeatedPrefixShare,
    );
    currentCost -= cachingSavings;
    if (cachingSavings > 0.01) {
      appliedLevers.push('caching');
      leverSavingsMap.set('caching', (leverSavingsMap.get('caching') ?? 0) + cachingSavings);
    }

    // === STEP 3: Batch Pricing ===
    // Apply on remaining non-cached/eligible traffic
    const batchSavings = calculateBatchSavings(
      selectedModel,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens,
      line.batchEligibleShare,
    );
    currentCost -= batchSavings;
    if (batchSavings > 0.01) {
      appliedLevers.push('batch');
      leverSavingsMap.set('batch', (leverSavingsMap.get('batch') ?? 0) + batchSavings);
    }

    // === STEP 4: Routing ===
    // Route simple requests to small model when applicable
    const { savings: routingSavings } = calculateRoutingSavings(
      selectedModel,
      line.taskType,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens,
    );
    currentCost -= routingSavings;
    if (routingSavings > 0.01) {
      appliedLevers.push('routing');
      leverSavingsMap.set('routing', (leverSavingsMap.get('routing') ?? 0) + routingSavings);
    }

    // === STEP 5: Meterline Committed Capacity ===
    // Flat 20% discount applied at the end
    const committedCapacityDiscount = currentCost * 0.2;
    currentCost -= committedCapacityDiscount;
    appliedLevers.push('committedCapacity');
    leverSavingsMap.set(
      'committedCapacity',
      (leverSavingsMap.get('committedCapacity') ?? 0) + committedCapacityDiscount,
    );

    totalOptimizedCost += currentCost;

    // Generate model options for this line
    const modelOptions = generateModelOptions(
      line,
      selectedModel,
      currentCost,
      baselineCost,
    );

    lineBreakdowns.push({
      lineId: line.id,
      lineName: line.name,
      baselineCost,
      optimizedCost: currentCost,
      savings: baselineCost - currentCost,
      selectedModel: modelOptions[0] ?? {
        modelId: selectedModel.id,
        modelName: selectedModel.name,
        provider: selectedModel.provider,
        tier: selectedModel.tier,
        monthlyCost: currentCost,
        qualityScore: selectedModel.qualityScoreByTask[line.taskType],
        tradeOffNote: 'Selected model after optimization',
        recommendationReason: getRecommendationReason(selectedModel, line, baselineCost),
      },
      alternativeOptions: modelOptions.slice(1, 4), // Top 3 alternatives
      appliedLevers,
    });
  }

  const monthlySavings = totalBaselineCost - totalOptimizedCost;
  const annualSavings = monthlySavings * 12;
  const savingsPercentage =
    totalBaselineCost > 0 ? (monthlySavings / totalBaselineCost) * 100 : 0;

  // Build lever totals array
  const leverTotals: LeverSavings[] = [
    {
      leverName: 'Model Downgrade',
      monthlySavings: leverSavingsMap.get('downgrade') ?? 0,
      description: 'Switch to cheapest model meeting quality requirements',
    },
    {
      leverName: 'Prompt Caching',
      monthlySavings: leverSavingsMap.get('caching') ?? 0,
      description: 'Cache repeated prompt prefixes',
    },
    {
      leverName: 'Batch Pricing',
      monthlySavings: leverSavingsMap.get('batch') ?? 0,
      description: 'Apply batch discounts for eligible requests',
    },
    {
      leverName: 'Routing',
      monthlySavings: leverSavingsMap.get('routing') ?? 0,
      description: 'Route simple requests to smaller models',
    },
    {
      leverName: 'Committed Capacity',
      monthlySavings: leverSavingsMap.get('committedCapacity') ?? 0,
      description: 'Meterline assumed committed-use discount (20%)',
    },
  ];

  return {
    currentMonthlyCost: totalBaselineCost,
    optimizedMonthlyCost: totalOptimizedCost,
    monthlySavings,
    annualSavings,
    savingsPercentage,
    perLineBreakdown: lineBreakdowns,
    leverTotals,
  };
}

/**
 * Generate model options for a workload line.
 * Returns sorted list with selected model first, then alternatives.
 */
function generateModelOptions(
  line: WorkloadLine,
  selectedModel: Model,
  optimizedCost: number,
  baselineCost: number,
): ModelOption[] {
  const options: ModelOption[] = [];

  // Add selected model (will always be first)
  const selectedOption: ModelOption = {
    modelId: selectedModel.id,
    modelName: selectedModel.name,
    provider: selectedModel.provider,
    tier: selectedModel.tier,
    monthlyCost: optimizedCost,
    qualityScore: selectedModel.qualityScoreByTask[line.taskType],
    tradeOffNote: 'Selected model after optimization',
    recommendationReason: getRecommendationReason(selectedModel, line, baselineCost),
  };

  // Find alternative models (same provider, different tiers)
  const sameProviderModels = MODELS.filter(
    (m) => m.provider === selectedModel.provider && m.id !== selectedModel.id,
  );

  for (const model of sameProviderModels.slice(0, 3)) {
    if (!model.supportedTasks.includes(line.taskType)) continue;

    const cost = calculateModelCost(
      model,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens,
    );

    options.push({
      modelId: model.id,
      modelName: model.name,
      provider: model.provider,
      tier: model.tier,
      monthlyCost: cost,
      qualityScore: model.qualityScoreByTask[line.taskType],
      tradeOffNote: getTradeOffNote(model, selectedModel),
      recommendationReason: getRecommendationReason(model, line, baselineCost),
    });
  }

  // Sort alternatives by cost, then quality
  options.sort((a, b) => {
    if (a.monthlyCost !== b.monthlyCost) {
      return a.monthlyCost - b.monthlyCost;
    }
    return b.qualityScore - a.qualityScore;
  });

  // Prepend selected model as first option
  return [selectedOption, ...options];
}

/**
 * Generate a one-sentence recommendation reason for a model.
 */
function getRecommendationReason(model: Model, line: WorkloadLine, baselineCost: number): string {
  const cost = calculateModelCost(
    model,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens,
  );
  const costDiff = baselineCost - cost;
  const qualityScore = model.qualityScoreByTask[line.taskType];

  if (costDiff > 0) {
    return `Saves $${costDiff.toFixed(2)}/month with quality score ${qualityScore}.`;
  }
  return `Higher cost baseline with quality score ${qualityScore}.`;
}

/**
 * Generate a trade-off note comparing two models.
 */
function getTradeOffNote(model: Model, selectedModel: Model): string {
  if (model.tier === 'small' && selectedModel.tier !== 'small') {
    return 'Lower cost, reduced quality';
  }
  if (model.tier === 'flagship' && selectedModel.tier !== 'flagship') {
    return 'Higher cost, frontier quality';
  }
  return 'Alternative tier option';
}
