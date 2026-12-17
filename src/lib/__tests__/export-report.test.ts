import { describe, expect, it } from 'vitest';
import { optimizeWorkload, type OptimizationResult, type Workload } from '@/lib/cost-engine';
import {
  buildOptimizationReport,
  CSV_HEADERS,
  formatExecutiveSummaryMarkdown,
  formatReportCsv,
  formatReportCurrency,
  formatReportJson,
  REPORT_ASSUMPTIONS,
} from '@/lib/export-report';

const GENERATED_AT = '2026-12-17T00:00:00.000Z';

function fixtureWorkload(): Workload {
  return {
    lines: [
      {
        id: 'line-1',
        name: 'Support, Chat',
        provider: 'openai',
        modelId: 'openai-gpt-4o',
        requestsPerMonth: 10000,
        avgInputTokens: 1000,
        avgOutputTokens: 500,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixShare: 0.4,
        batchEligibleShare: 0.5,
      },
    ],
  };
}

function fixtureResult(): OptimizationResult {
  return {
    currentMonthlyCost: 1000,
    optimizedMonthlyCost: 400,
    monthlySavings: 600,
    annualSavings: 7200,
    savingsPercentage: 60,
    perLineBreakdown: [
      {
        lineId: 'line-1',
        lineName: 'Support, Chat',
        baselineCost: 1000,
        optimizedCost: 400,
        savings: 600,
        selectedModel: {
          modelId: 'google-gemini-1.5-flash',
          modelName: 'Gemini 1.5 Flash',
          provider: 'google',
          tier: 'small',
          monthlyCost: 400,
          qualityScore: 78,
          tradeOffNote: 'Selected model after optimization',
          recommendationReason: 'Saves $600.00/month with quality score 78.',
        },
        alternativeOptions: [],
        appliedLevers: ['downgrade', 'committedCapacity'],
      },
    ],
    leverTotals: [
      {
        leverName: 'Model Downgrade',
        monthlySavings: 100,
        description: 'Switch to cheapest model meeting quality requirements',
      },
      {
        leverName: 'Prompt Caching',
        monthlySavings: 300,
        description: 'Cache repeated prompt prefixes',
      },
      {
        leverName: 'Batch Pricing',
        monthlySavings: 0,
        description: 'Apply batch discounts for eligible requests',
      },
      {
        leverName: 'Routing',
        monthlySavings: 0,
        description: 'Route simple requests to smaller models',
      },
      {
        leverName: 'Committed Capacity',
        monthlySavings: 50,
        description: 'Meterline assumed committed-use discount (20%)',
      },
    ],
  };
}

describe('export report', () => {
  it('copies engine summary figures without recomputing them', () => {
    const workload = fixtureWorkload();
    const result = optimizeWorkload(workload);
    const report = buildOptimizationReport(workload, result, GENERATED_AT);

    expect(report.summary.currentMonthlySpend).toBe(result.currentMonthlyCost);
    expect(report.summary.optimizedMonthlySpend).toBe(result.optimizedMonthlyCost);
    expect(report.summary.monthlySavings).toBe(result.monthlySavings);
    expect(report.summary.annualizedSavings).toBe(result.annualSavings);
    expect(report.summary.savingsPercentage).toBe(result.savingsPercentage);
    expect(report.inputWorkloads).toEqual(workload.lines);
    expect(report.leverBreakdowns).toEqual(result.leverTotals);
    expect(report.recommendations).toHaveLength(workload.lines.length);
  });

  it('formats a slack-ready markdown summary with levers sorted by savings', () => {
    const report = buildOptimizationReport(fixtureWorkload(), fixtureResult(), GENERATED_AT);
    const markdown = formatExecutiveSummaryMarkdown(report);

    expect(markdown).toContain(`**Current monthly spend:** ${formatReportCurrency(1000)}`);
    expect(markdown).toContain(`**Optimized monthly spend:** ${formatReportCurrency(400)}`);
    expect(markdown).toContain(`**Monthly savings:** ${formatReportCurrency(600)} (60.0%)`);
    expect(markdown).toContain(`**Annualized savings:** ${formatReportCurrency(7200)}`);
    expect(markdown).toContain('| Workload | Current -> Recommended | Before | After | Savings |');
    expect(markdown).toContain('| Support, Chat | GPT-4o -> Gemini 1.5 Flash |');
    expect(markdown).not.toContain('Batch Pricing');

    const caching = markdown.indexOf('Prompt Caching');
    const downgrade = markdown.indexOf('Model Downgrade');
    const committed = markdown.indexOf('Committed Capacity');
    expect(caching).toBeGreaterThan(-1);
    expect(caching).toBeLessThan(downgrade);
    expect(downgrade).toBeLessThan(committed);
  });

  it('falls back to the model id when the current model is unknown', () => {
    const workload = fixtureWorkload();
    const line = workload.lines[0];
    if (!line) throw new Error('expected fixture line');
    line.modelId = 'missing-model';
    const markdown = formatExecutiveSummaryMarkdown(
      buildOptimizationReport(workload, fixtureResult(), GENERATED_AT),
    );
    expect(markdown).toContain('missing-model -> Gemini 1.5 Flash');
  });

  it('serializes workloads, assumptions, levers, and recommendations as JSON', () => {
    const report = buildOptimizationReport(fixtureWorkload(), fixtureResult(), GENERATED_AT);
    const parsed = JSON.parse(formatReportJson(report)) as {
      generatedAt: string;
      assumptions: typeof REPORT_ASSUMPTIONS;
      inputWorkloads: Array<{ name: string }>;
      leverBreakdowns: Array<{ leverName: string }>;
      recommendations: Array<{ recommendedModelName: string; appliedLevers: string[] }>;
      summary: { monthlySavings: number };
    };

    expect(parsed.generatedAt).toBe(GENERATED_AT);
    expect(parsed.assumptions).toEqual(REPORT_ASSUMPTIONS);
    expect(parsed.assumptions.committedCapacity).toContain('20%');
    expect(parsed.inputWorkloads[0]?.name).toBe('Support, Chat');
    expect(parsed.leverBreakdowns.map((lever) => lever.leverName)).toEqual(
      fixtureResult().leverTotals.map((lever) => lever.leverName),
    );
    expect(parsed.recommendations[0]?.recommendedModelName).toBe('Gemini 1.5 Flash');
    expect(parsed.recommendations[0]?.appliedLevers).toEqual(['downgrade', 'committedCapacity']);
    expect(parsed.summary.monthlySavings).toBe(600);
  });

  it('writes one CSV row per workload and quotes commas', () => {
    const report = buildOptimizationReport(fixtureWorkload(), fixtureResult(), GENERATED_AT);
    const csv = formatReportCsv(report);
    const lines = csv.split('\n').filter((line) => line.length > 0);

    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe(CSV_HEADERS.join(','));
    expect(lines[1]).toContain('"Support, Chat"');
    expect(lines[1]).toContain('GPT-4o');
    expect(lines[1]).toContain('Gemini 1.5 Flash');
    expect(lines[1]).toContain('1000.00');
    expect(lines[1]).toContain('400.00');
    expect(lines[1]).toContain('600.00');
    expect(lines[1]).toContain('Model Downgrade; Committed Capacity');
  });
});
