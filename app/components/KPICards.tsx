interface KPICardsProps {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
}

export default function KPICards({
  currentMonthlyCost,
  optimizedMonthlyCost,
  monthlySavings,
  annualSavings,
  savingsPercentage,
}: KPICardsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Current Monthly Spend */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
          Current Monthly Spend
        </p>
        <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
          {formatCurrency(currentMonthlyCost)}
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          {formatCurrency(currentMonthlyCost * 12)}/yr
        </p>
      </div>

      {/* Optimized Monthly Spend */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
          Optimized Monthly Spend
        </p>
        <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
          {formatCurrency(optimizedMonthlyCost)}
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          {formatCurrency(optimizedMonthlyCost * 12)}/yr
        </p>
      </div>

      {/* Total Monthly Savings */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
          Total Monthly Savings
        </p>
        <div className="flex items-center gap-2">
          <p className="text-2xl font-semibold font-mono tabular-nums text-emerald-600 dark:text-emerald-500">
            {formatCurrency(monthlySavings)}
          </p>
          <span className="px-2 py-0.5 text-xs font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full">
            {formatPercentage(savingsPercentage)}
          </span>
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          Monthly reduction
        </p>
      </div>

      {/* Annualized Projected Savings */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
          Annualized Projected Savings
        </p>
        <p className="text-2xl font-semibold font-mono tabular-nums text-emerald-600 dark:text-emerald-500">
          {formatCurrency(annualSavings)}
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          12-month projection
        </p>
      </div>
    </div>
  );
}
