import { OptimizationResult } from '@/lib/cost-engine';
import KPICards from './KPICards';
import { PricingModelsButton } from './ModelExplorerModal';
import SavingsBreakdown from './SavingsBreakdown';
import WorkloadRecommendations from './WorkloadRecommendations';

interface OptimizationDashboardProps {
  result: OptimizationResult | null;
  onAddWorkload?: () => void;
  onLoadSample?: () => void;
}

export default function OptimizationDashboard({
  result,
  onAddWorkload,
  onLoadSample,
}: OptimizationDashboardProps) {
  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-full min-h-[400px] border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900/50 p-6 text-center">
        <div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No workloads to optimize yet
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add a workload line or load the sample dataset to see cost optimization results.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {onAddWorkload && (
            <button
              type="button"
              onClick={onAddWorkload}
              className="px-3 py-2 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md transition-colors"
            >
              Add Workload
            </button>
          )}
          {onLoadSample && (
            <button
              type="button"
              onClick={onLoadSample}
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md transition-colors"
            >
              Load Sample Data
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        Optimization Dashboard
      </h2>

      {/* KPI Cards */}
      <KPICards
        currentMonthlyCost={result.currentMonthlyCost}
        optimizedMonthlyCost={result.optimizedMonthlyCost}
        monthlySavings={result.monthlySavings}
        annualSavings={result.annualSavings}
        savingsPercentage={result.savingsPercentage}
      />

      {/* Savings Breakdown */}
      <SavingsBreakdown
        leverTotals={result.leverTotals}
        totalSavings={result.monthlySavings}
      />

      {/* Workload Recommendations */}
      <WorkloadRecommendations perLineBreakdown={result.perLineBreakdown} />

      {/* Methodology Footer */}
      <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium">Methodology:</span> Savings are calculated using non-overlapping
          levers applied in strict order: model downgrade → prompt caching → batch pricing → routing →
          committed capacity. See{' '}
          <a
            href="/PRICING_SOURCES.md"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-700 dark:text-slate-300 underline hover:text-slate-900 dark:hover:text-slate-100"
          >
            PRICING_SOURCES.md
          </a>{' '}
          and{' '}
          <a
            href="/MODEL_TIERS.md"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-700 dark:text-slate-300 underline hover:text-slate-900 dark:hover:text-slate-100"
          >
            MODEL_TIERS.md
          </a>{' '}
          for details. Browse the live catalog in{' '}
          <PricingModelsButton className="text-slate-700 dark:text-slate-300 underline hover:text-slate-900 dark:hover:text-slate-100">
            Pricing & Models
          </PricingModelsButton>
          .
        </p>
      </div>
    </div>
  );
}
