/**
 * Unit tests for the cost engine.
 * Covers baseline calculation, model selection, lever interactions, and edge cases.
 */

import { describe, it, expect } from 'vitest';
import { optimizeWorkload, type Workload } from '@/lib/cost-engine';
import { MODELS } from '@/data/models';

describe('Cost Engine - Baseline Calculation', () => {
  it('should accurately calculate baseline monthly cost for a single workload line', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Chat Bot',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);

    // Manual calculation:
    // Input: 100,000 * 1,000 * $2.50 / 1,000,000 = $250
    // Output: 100,000 * 500 * $10.00 / 1,000,000 = $500
    // Total: $750
    expect(result.currentMonthlyCost).toBeCloseTo(750, 2);
    expect(result.perLineBreakdown[0]?.baselineCost).toBeCloseTo(750, 2);
  });

  it('should handle zero requests correctly', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'No Traffic',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 0,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    expect(result.currentMonthlyCost).toBe(0);
    expect(result.optimizedMonthlyCost).toBe(0);
  });
});

describe('Cost Engine - Model Downgrade Selection', () => {
  it('should select cheapest model meeting frontier quality requirement', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Frontier Task',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const selectedModel = result.perLineBreakdown[0]?.selectedModel;

    // Frontier requires quality score >= 90
    // The engine searches across ALL providers for the cheapest model meeting this threshold
    expect(selectedModel?.qualityScore).toBeGreaterThanOrEqual(90);
  });

  it('should select cheapest model meeting cheapest quality requirement', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Simple Task',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'cheapest',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const selectedModel = result.perLineBreakdown[0]?.selectedModel;

    // Cheapest requirement allows any model that supports the task
    // Should select the cheapest option
    expect(selectedModel?.tier).toBe('small');
  });

  it('should respect task support when downgrading', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Code Task',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'code',
          qualityRequirement: 'cheapest',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const selectedModel = result.perLineBreakdown[0]?.selectedModel;

    // Should select a model that supports code tasks
    const model = MODELS.find((m) => m.id === selectedModel?.modelId);
    expect(model?.supportedTasks).toContain('code');
  });
});

describe('Cost Engine - Lever Double-Counting Prevention', () => {
  it('should ensure sum of lever savings equals baseline minus optimized cost', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Multi-Lever Test',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0.5,
          batchEligibleShare: 0.5,
        },
      ],
    };

    const result = optimizeWorkload(workload);

    const totalLeverSavings = result.leverTotals.reduce(
      (sum, lever) => sum + lever.monthlySavings,
      0,
    );

    const expectedSavings = result.currentMonthlyCost - result.optimizedMonthlyCost;

    // Due to floating point precision, use close comparison
    expect(totalLeverSavings).toBeCloseTo(expectedSavings, 2);
  });

  it('should not apply caching on discarded model', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Caching After Downgrade',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'cheapest',
          repeatedPrefixShare: 0.8,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const lineBreakdown = result.perLineBreakdown[0];

    // Caching should be applied to the selected (downgraded) model
    const selectedModel = MODELS.find((m) => m.id === lineBreakdown?.selectedModel.modelId);

    // If selected model doesn't support caching, savings should be 0
    if (!selectedModel?.cacheWritePricePer1M) {
      const cachingSavings = result.leverTotals.find((l) => l.leverName === 'Prompt Caching');
      expect(cachingSavings?.monthlySavings).toBe(0);
    }
  });
});

describe('Cost Engine - Already-Optimal Workload', () => {
  it('should return near-zero savings for already-optimal workload', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Already Optimal',
          provider: 'deepseek',
          modelId: 'deepseek-deepseek-coder',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'code',
          qualityRequirement: 'cheapest',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);

    // DeepSeek Coder is already the cheapest for code with cheapest requirement
    // Main savings would come from committed capacity (20%)
    const nonCommittedSavings = result.leverTotals
      .filter((l) => l.leverName !== 'Committed Capacity')
      .reduce((sum, l) => sum + l.monthlySavings, 0);

    expect(nonCommittedSavings).toBeLessThan(1); // Less than $1 in other savings
  });

  it('should not fabricate reductions when no optimizations possible', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'No Optimization Possible',
          provider: 'deepseek',
          modelId: 'deepseek-deepseek-coder',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'code',
          qualityRequirement: 'cheapest',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);

    // Only committed capacity should provide savings
    // DeepSeek Coder is already small, has no cache, no batch discount, and code is not routable
    const committedSavings = result.leverTotals.find((l) => l.leverName === 'Committed Capacity');
    const otherSavings = result.leverTotals
      .filter((l) => l.leverName !== 'Committed Capacity')
      .reduce((sum, l) => sum + l.monthlySavings, 0);

    expect(otherSavings).toBe(0);
    expect(committedSavings?.monthlySavings).toBeGreaterThan(0);
  });
});

describe('Cost Engine - Multi-Line Workload Aggregation', () => {
  it('should correctly aggregate costs across multiple workload lines', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Chat Bot',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
        {
          id: 'line-2',
          name: 'Classification',
          provider: 'anthropic',
          modelId: 'anthropic-claude-3.7-sonnet',
          requestsPerMonth: 50000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: 'classification',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);

    // Sum of individual line baseline costs should equal total
    const sumOfLineBaselines = result.perLineBreakdown.reduce(
      (sum, line) => sum + line.baselineCost,
      0,
    );

    expect(result.currentMonthlyCost).toBeCloseTo(sumOfLineBaselines, 2);
  });

  it('should calculate per-line breakdowns correctly', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'First Line',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
        {
          id: 'line-2',
          name: 'Second Line',
          provider: 'openai',
          modelId: 'openai-gpt-4o-mini',
          requestsPerMonth: 50000,
          avgInputTokens: 800,
          avgOutputTokens: 400,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);

    expect(result.perLineBreakdown).toHaveLength(2);
    expect(result.perLineBreakdown[0]?.lineId).toBe('line-1');
    expect(result.perLineBreakdown[1]?.lineId).toBe('line-2');

    // Each line should have a valid breakdown
    for (const line of result.perLineBreakdown) {
      expect(line.baselineCost).toBeGreaterThan(0);
      expect(line.optimizedCost).toBeGreaterThanOrEqual(0);
      expect(line.savings).toBeGreaterThanOrEqual(0);
      expect(line.selectedModel).toBeDefined();
      expect(line.alternativeOptions).toBeDefined();
      expect(line.appliedLevers).toContain('committedCapacity');
    }
  });
});

describe('Cost Engine - Batch + Prompt Caching Edge Cases', () => {
  it('should handle batch pricing when selected model has no batch discount', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'No Batch Discount',
          provider: 'deepseek',
          modelId: 'deepseek-deepseek-coder',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'code',
          qualityRequirement: 'cheapest',
          repeatedPrefixShare: 0,
          batchEligibleShare: 1.0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const batchSavings = result.leverTotals.find((l) => l.leverName === 'Batch Pricing');

    // DeepSeek Coder has batchDiscountRate of 0 and is already cheapest for code
    expect(batchSavings?.monthlySavings).toBe(0);
  });

  it('should handle prompt caching when selected model has no cache support', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'No Cache Support',
          provider: 'deepseek',
          modelId: 'deepseek-deepseek-coder',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'code',
          qualityRequirement: 'cheapest',
          repeatedPrefixShare: 1.0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const cachingSavings = result.leverTotals.find((l) => l.leverName === 'Prompt Caching');

    // DeepSeek Coder has no cache pricing and is already cheapest for code
    expect(cachingSavings?.monthlySavings).toBe(0);
  });

  it('should correctly apply both batch and caching when supported', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Both Supported',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0.5,
          batchEligibleShare: 0.5,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const cachingSavings = result.leverTotals.find((l) => l.leverName === 'Prompt Caching');
    const batchSavings = result.leverTotals.find((l) => l.leverName === 'Batch Pricing');

    // Both should have savings since GPT-4o supports both
    expect(cachingSavings?.monthlySavings).toBeGreaterThan(0);
    expect(batchSavings?.monthlySavings).toBeGreaterThan(0);
  });

  it('should not double-count cached traffic in batch pricing', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Interaction Test',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0.5,
          batchEligibleShare: 0.5,
        },
      ],
    };

    const result = optimizeWorkload(workload);

    // Verify that total savings don't exceed possible maximum
    const baselineCost = result.currentMonthlyCost;
    const totalSavings = result.monthlySavings;

    // Savings should be less than baseline (can't save more than you spend)
    expect(totalSavings).toBeLessThan(baselineCost);

    // And specifically, the interaction should be accounted for correctly
    // by ensuring lever sum equals total savings
    const leverSum = result.leverTotals.reduce((sum, l) => sum + l.monthlySavings, 0);
    expect(leverSum).toBeCloseTo(totalSavings, 2);
  });
});

describe('Cost Engine - Routing Edge Cases', () => {
  it('should not apply routing when selected model is already small', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Already Small',
          provider: 'openai',
          modelId: 'openai-gpt-4.1-mini',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'cheapest',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const routingSavings = result.leverTotals.find((l) => l.leverName === 'Routing');

    expect(routingSavings?.monthlySavings).toBe(0);
  });

  it('should not apply routing for non-routable task types', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Agentic Task',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'agentic',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const routingSavings = result.leverTotals.find((l) => l.leverName === 'Routing');

    // Agentic tasks are not routable
    expect(routingSavings?.monthlySavings).toBe(0);
  });

  it('should apply routing for routable tasks with non-small selected model', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Chat Task',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0,
          batchEligibleShare: 0,
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const routingSavings = result.leverTotals.find((l) => l.leverName === 'Routing');

    // Chat is routable and GPT-4o is not small
    expect(routingSavings?.monthlySavings).toBeGreaterThan(0);
  });
});

describe('Cost Engine - High Cache + High Batch Edge Cases', () => {
  it('should ensure optimizedCost is never negative with high cache and batch percentages', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Doc Summarizer',
          provider: 'anthropic',
          modelId: 'anthropic-claude-3.7-sonnet',
          requestsPerMonth: 100000,
          avgInputTokens: 8000,
          avgOutputTokens: 500,
          taskType: 'summarisation',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 0.2, // 20% cacheable system prompt
          batchEligibleShare: 0.8, // 80% batch-eligible traffic
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const lineBreakdown = result.perLineBreakdown[0];

    // Optimized cost must never be negative
    expect(lineBreakdown?.optimizedCost).toBeGreaterThanOrEqual(0);

    // Sum of lever savings must equal baseline minus optimized cost
    const totalLeverSavings = result.leverTotals.reduce(
      (sum, lever) => sum + lever.monthlySavings,
      0,
    );
    const expectedSavings = result.currentMonthlyCost - result.optimizedMonthlyCost;
    expect(totalLeverSavings).toBeCloseTo(expectedSavings, 2);

    // Per-workload card's Before - After should match Saves
    const perLineSavings = (lineBreakdown?.baselineCost ?? 0) - (lineBreakdown?.optimizedCost ?? 0);
    expect(perLineSavings).toBeCloseTo(lineBreakdown?.savings ?? 0, 2);
  });

  it('should handle extreme cache and batch percentages without negative costs', () => {
    const workload: Workload = {
      lines: [
        {
          id: 'line-1',
          name: 'Extreme Case',
          provider: 'openai',
          modelId: 'openai-gpt-4o',
          requestsPerMonth: 50000,
          avgInputTokens: 10000,
          avgOutputTokens: 1000,
          taskType: 'chat',
          qualityRequirement: 'frontier',
          repeatedPrefixShare: 1.0, // 100% cacheable
          batchEligibleShare: 1.0, // 100% batch-eligible
        },
      ],
    };

    const result = optimizeWorkload(workload);
    const lineBreakdown = result.perLineBreakdown[0];

    // Even with 100% cache and batch, cost should not be negative
    expect(lineBreakdown?.optimizedCost).toBeGreaterThanOrEqual(0);

    // Lever sum should still equal baseline minus optimized
    const totalLeverSavings = result.leverTotals.reduce(
      (sum, lever) => sum + lever.monthlySavings,
      0,
    );
    const expectedSavings = result.currentMonthlyCost - result.optimizedMonthlyCost;
    expect(totalLeverSavings).toBeCloseTo(expectedSavings, 2);
  });
});
