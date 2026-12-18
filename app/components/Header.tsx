'use client';

import { useState } from 'react';
import type { OptimizationResult, Workload } from '@/lib/cost-engine';
import ExportReportMenu from './ExportReportMenu';
import { PricingModelsButton } from './ModelExplorerModal';

interface HeaderProps {
  workload: Workload;
  result: OptimizationResult | null;
  onLoadSample: () => void;
  onReset: () => void;
  onShare: () => void;
}

export default function Header({ workload, result, onLoadSample, onReset, onShare }: HeaderProps) {
  const [showToast, setShowToast] = useState(false);

  const handleShare = () => {
    onShare();
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  return (
    <>
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Meterline
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  LLM Cost Optimizer
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-400">
                18 Models · Deterministic Engine
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={onLoadSample}
                aria-label="Load sample workload data"
                className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
              >
                Load Sample
              </button>
              <button
                type="button"
                onClick={onReset}
                aria-label="Reset workload"
                className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
              >
                Reset
              </button>
              <PricingModelsButton
                aria-label="Open pricing and models explorer"
                className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
              >
                Pricing & Models
              </PricingModelsButton>
              <ExportReportMenu workload={workload} result={result} />
              <button
                type="button"
                onClick={handleShare}
                aria-label="Copy shareable workload link to clipboard"
                className="px-3 py-2 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md transition-colors"
              >
                Share Link
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {showToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 right-4 z-50 px-4 py-2 bg-emerald-500 text-white text-sm font-medium rounded-md shadow-lg animate-in fade-in slide-in-from-top-2"
        >
          Link copied to clipboard!
        </div>
      )}
    </>
  );
}
