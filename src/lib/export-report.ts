/**
 * Formatting helpers for client-side optimization reports.
 * All dollar figures are copied from the cost engine result. This module does not recompute costs.
 */

import { getModelById } from '@/data/models';
import type { LeverSavings, OptimizationResult, Workload, WorkloadLine } from '@/lib/cost-engine';

export const JSON_REPORT_FILENAME = 'meterline-optimization-report.json';
export const CSV_REPORT_FILENAME = 'meterline-optimization-report.csv';

/**
 * Documented engine assumptions included in the JSON report.
 * These describe the cost engine; they are not a second calculator.
 */
export const REPORT_ASSUMPTIONS = {
  pricingUnit: 'USD per 1M tokens',
  leverOrder: [
    'model downgrade',
    'prompt caching',
    'batch pricing',
    'routing',
    'committed capacity',
  ],
  qualityThresholds: {
    frontier: 90,
    good_enough: 75,
    cheapest: 0,
  },
  promptCaching:
    'Cached token fraction is 50% of the workload repeated-prefix share. Cache write and read prices apply only when the selected model supports caching.',
  batchPricing:
    'Batch discount applies to the batch-eligible share of cost remaining after caching.',
  routing:
    'For chat, classification, and summarisation, 60% of remaining cost is priced as the provider small model when the selected model is not already small.',
  committedCapacity: 'A flat 20% Meterline committed-capacity discount is applied last.',
  doubleCounting:
    'Levers are applied in order to the remaining cost so savings are not double-counted.',
} as const;

const LEVER_LABELS: Record<string, string> = {
  downgrade: 'Model Downgrade',
  caching: 'Prompt Caching',
  batch: 'Batch Pricing',
  routing: 'Routing',
  committedCapacity: 'Committed Capacity',
};

export const CSV_HEADERS = [
  'workload',
  'task_type',
  'quality_requirement',
  'provider',
  'current_model',
  'recommended_model',
  'requests_per_month',
  'avg_input_tokens',
  'avg_output_tokens',
  'cacheable_prefix_share',
  'batch_eligible_share',
  'before_monthly_usd',
  'after_monthly_usd',
  'savings_monthly_usd',
  'applied_levers',
] as const;

export interface WorkloadRecommendationRow {
  lineId: string;
  workload: string;
  taskType: string;
  qualityRequirement: string;
  provider: string;
  currentModelId: string;
  currentModelName: string;
  recommendedModelId: string;
  recommendedModelName: string;
  qualityScore: number | null;
  beforeMonthly: number;
  afterMonthly: number;
  savingsMonthly: number;
  appliedLevers: string[];
  recommendationReason: string;
}

export interface OptimizationReport {
  generatedAt: string;
  product: 'Meterline LLM Cost Optimizer';
  assumptions: typeof REPORT_ASSUMPTIONS;
  summary: {
    currentMonthlySpend: number;
    optimizedMonthlySpend: number;
    monthlySavings: number;
    annualizedSavings: number;
    savingsPercentage: number;
  };
  inputWorkloads: WorkloadLine[];
  leverBreakdowns: LeverSavings[];
  recommendations: WorkloadRecommendationRow[];
}

export function formatReportCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function leverLabel(id: string): string {
  return LEVER_LABELS[id] ?? id;
}

function markdownCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function csvCell(value: string | number): string {
  const text = String(value).replace(/\r?\n/g, ' ');
  if (/[",]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function moneyCell(value: number): string {
  if (!Number.isFinite(value)) return '';
  return value.toFixed(2);
}

function topLevers(levers: LeverSavings[]): LeverSavings[] {
  return levers
    .map((lever, index) => ({ lever, index }))
    .filter(({ lever }) => lever.monthlySavings > 0.01)
    .sort((a, b) => b.lever.monthlySavings - a.lever.monthlySavings || a.index - b.index)
    .map(({ lever }) => lever);
}

function recommendationFor(line: WorkloadLine, result: OptimizationResult): WorkloadRecommendationRow {
  const current = getModelById(line.modelId);
  const breakdown = result.perLineBreakdown.find((entry) => entry.lineId === line.id);
  const recommended = breakdown?.selectedModel;

  return {
    lineId: line.id,
    workload: line.name,
    taskType: line.taskType,
    qualityRequirement: line.qualityRequirement,
    provider: line.provider,
    currentModelId: line.modelId,
    currentModelName: current?.name ?? line.modelId,
    recommendedModelId: recommended?.modelId ?? '',
    recommendedModelName: recommended?.modelName ?? '',
    qualityScore: recommended?.qualityScore ?? null,
    beforeMonthly: breakdown?.baselineCost ?? 0,
    afterMonthly: breakdown?.optimizedCost ?? 0,
    savingsMonthly: breakdown?.savings ?? 0,
    appliedLevers: breakdown?.appliedLevers ?? [],
    recommendationReason: recommended?.recommendationReason ?? '',
  };
}

export function buildOptimizationReport(
  workload: Workload,
  result: OptimizationResult,
  generatedAt: string = new Date().toISOString(),
): OptimizationReport {
  return {
    generatedAt,
    product: 'Meterline LLM Cost Optimizer',
    assumptions: REPORT_ASSUMPTIONS,
    summary: {
      currentMonthlySpend: result.currentMonthlyCost,
      optimizedMonthlySpend: result.optimizedMonthlyCost,
      monthlySavings: result.monthlySavings,
      annualizedSavings: result.annualSavings,
      savingsPercentage: result.savingsPercentage,
    },
    inputWorkloads: workload.lines.map((line) => ({ ...line })),
    leverBreakdowns: result.leverTotals.map((lever) => ({ ...lever })),
    recommendations: workload.lines.map((line) => recommendationFor(line, result)),
  };
}

export function formatExecutiveSummaryMarkdown(report: OptimizationReport): string {
  const { summary } = report;
  const levers = topLevers(report.leverBreakdowns);
  const leverSection =
    levers.length === 0
      ? 'No lever produced material savings above $0.01.'
      : levers
          .map(
            (lever, index) =>
              `${index + 1}. **${lever.leverName}** — ${formatReportCurrency(lever.monthlySavings)}/mo — ${lever.description}`,
          )
          .join('\n');

  const tableRows = report.recommendations
    .map((row) => {
      const shift = `${row.currentModelName} -> ${row.recommendedModelName || 'n/a'}`;
      return `| ${markdownCell(row.workload)} | ${markdownCell(shift)} | ${formatReportCurrency(row.beforeMonthly)} | ${formatReportCurrency(row.afterMonthly)} | ${formatReportCurrency(row.savingsMonthly)} |`;
    })
    .join('\n');

  const percentage = Number.isFinite(summary.savingsPercentage)
    ? summary.savingsPercentage.toFixed(1)
    : '0.0';

  return [
    '# Meterline optimization report',
    '',
    `**Current monthly spend:** ${formatReportCurrency(summary.currentMonthlySpend)}`,
    `**Optimized monthly spend:** ${formatReportCurrency(summary.optimizedMonthlySpend)}`,
    `**Monthly savings:** ${formatReportCurrency(summary.monthlySavings)} (${percentage}%)`,
    `**Annualized savings:** ${formatReportCurrency(summary.annualizedSavings)}`,
    '',
    '## Top optimization levers',
    '',
    leverSection,
    '',
    '## Per-workload recommendations',
    '',
    '| Workload | Current -> Recommended | Before | After | Savings |',
    '| --- | --- | --- | --- | --- |',
    tableRows,
    '',
    `_Generated ${report.generatedAt} by Meterline. Figures come from the deterministic cost engine; levers are applied in non-overlapping order._`,
    '',
  ].join('\n');
}

export function formatReportJson(report: OptimizationReport): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}

export function formatReportCsv(report: OptimizationReport): string {
  const header = CSV_HEADERS.join(',');
  const rows = report.recommendations.map((row) => {
    const source = report.inputWorkloads.find((line) => line.id === row.lineId);
    const cells = [
      row.workload,
      row.taskType,
      row.qualityRequirement,
      row.provider,
      row.currentModelName,
      row.recommendedModelName,
      source?.requestsPerMonth ?? '',
      source?.avgInputTokens ?? '',
      source?.avgOutputTokens ?? '',
      source?.repeatedPrefixShare ?? '',
      source?.batchEligibleShare ?? '',
      moneyCell(row.beforeMonthly),
      moneyCell(row.afterMonthly),
      moneyCell(row.savingsMonthly),
      row.appliedLevers.map(leverLabel).join('; '),
    ];
    return cells.map((cell) => csvCell(cell)).join(',');
  });

  return [header, ...rows].join('\n');
}
