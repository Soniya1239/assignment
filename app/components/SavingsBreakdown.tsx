import { LeverSavings } from '@/lib/cost-engine';

interface SavingsBreakdownProps {
  leverTotals: LeverSavings[];
  totalSavings: number;
}

export default function SavingsBreakdown({ leverTotals, totalSavings }: SavingsBreakdownProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number, total: number) => {
    if (total === 0) return '0.0%';
    return `${((value / total) * 100).toFixed(1)}%`;
  };

  const leverColors = [
    'bg-blue-500',
    'bg-purple-500',
    'bg-amber-500',
    'bg-cyan-500',
    'bg-emerald-500',
  ];

  return (
    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
        Savings Breakdown by Lever
      </h3>

      {/* Stacked Bar */}
      <div className="h-8 rounded-md overflow-hidden flex mb-4 bg-slate-100 dark:bg-slate-800">
        {leverTotals.map((lever, index) => {
          const barPercentage = totalSavings > 0 ? (lever.monthlySavings / totalSavings) * 100 : 0;
          if (barPercentage < 0.5) return null;
          return (
            <div
              key={lever.leverName}
              className={`${leverColors[index % leverColors.length]} transition-all`}
              style={{ width: `${barPercentage}%` }}
              title={`${lever.leverName}: ${formatCurrency(lever.monthlySavings)}`}
            />
          );
        })}
      </div>

      {/* Breakdown List */}
      <div className="space-y-3">
        {leverTotals.map((lever, index) => {
          return (
            <div key={lever.leverName} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-sm ${leverColors[index % leverColors.length]}`}
                />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {lever.leverName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {lever.description}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCurrency(lever.monthlySavings)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {formatPercentage(lever.monthlySavings, totalSavings)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
