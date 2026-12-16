import { LineBreakdown } from '@/lib/cost-engine';

interface WorkloadRecommendationsProps {
  perLineBreakdown: LineBreakdown[];
}

export default function WorkloadRecommendations({ perLineBreakdown }: WorkloadRecommendationsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getQualityBadgeColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400';
    if (score >= 75) return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400';
    return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400';
  };

  const getTierBadgeColor = (tier: string) => {
    if (tier === 'flagship') return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400';
    if (tier === 'mid') return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
    return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400';
  };

  return (
    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
        Per-Workload Recommendations
      </h3>

      <div className="space-y-4">
        {perLineBreakdown.map((breakdown) => (
          <div
            key={breakdown.lineId}
            className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {breakdown.lineName}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {breakdown.selectedModel.provider} · {breakdown.selectedModel.modelName}
                </p>
              </div>
              <div className="flex gap-2">
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${getTierBadgeColor(
                    breakdown.selectedModel.tier
                  )}`}
                >
                  {breakdown.selectedModel.tier}
                </span>
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${getQualityBadgeColor(
                    breakdown.selectedModel.qualityScore
                  )}`}
                >
                  Q{breakdown.selectedModel.qualityScore}
                </span>
              </div>
            </div>

            {/* Cost Comparison */}
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Before</p>
                <p className="text-sm font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  {formatCurrency(breakdown.baselineCost)}/mo
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">After</p>
                <p className="text-sm font-mono tabular-nums text-emerald-600 dark:text-emerald-500 font-semibold">
                  {formatCurrency(breakdown.optimizedCost)}/mo
                </p>
              </div>
            </div>

            {/* Applied Levers */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {breakdown.appliedLevers.map((lever) => {
                const leverLabels: Record<string, string> = {
                  downgrade: 'Model Downgrade',
                  caching: 'Prompt Caching',
                  batch: 'Batch Pricing',
                  routing: 'Routing',
                  committedCapacity: 'Committed Capacity',
                };
                return (
                  <span
                    key={lever}
                    className="px-2 py-0.5 text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded"
                  >
                    {leverLabels[lever] || lever}
                  </span>
                );
              })}
            </div>

            {/* Recommendation Reason */}
            <p className="text-xs text-slate-600 dark:text-slate-400 italic">
              {breakdown.selectedModel.recommendationReason}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
