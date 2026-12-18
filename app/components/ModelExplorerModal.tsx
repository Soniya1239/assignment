'use client';

import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { MODELS, type Model, type Provider, type Tier } from '@/data/models';

interface ModelExplorerModalProps {
  open: boolean;
  onClose: () => void;
}

type SortKey = 'input' | 'output' | 'quality' | 'tier';
type SortDir = 'asc' | 'desc';

const PROVIDER_LABELS: Record<Provider, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google',
  mistral: 'Mistral',
  deepseek: 'DeepSeek',
  groq: 'Groq',
};

const TIER_RANK: Record<Tier, number> = {
  flagship: 0,
  mid: 1,
  small: 2,
};

const SORT_OPTIONS: { id: string; key: SortKey; dir: SortDir; label: string }[] = [
  { id: 'input-asc', key: 'input', dir: 'asc', label: 'Input $/1M (low to high)' },
  { id: 'input-desc', key: 'input', dir: 'desc', label: 'Input $/1M (high to low)' },
  { id: 'output-asc', key: 'output', dir: 'asc', label: 'Output $/1M (low to high)' },
  { id: 'output-desc', key: 'output', dir: 'desc', label: 'Output $/1M (high to low)' },
  { id: 'quality-desc', key: 'quality', dir: 'desc', label: 'Quality Score (high to low)' },
  { id: 'quality-asc', key: 'quality', dir: 'asc', label: 'Quality Score (low to high)' },
  { id: 'tier-asc', key: 'tier', dir: 'asc', label: 'Tier (flagship first)' },
  { id: 'tier-desc', key: 'tier', dir: 'desc', label: 'Tier (small first)' },
];

function providerLabel(provider: string): string {
  if (provider in PROVIDER_LABELS) return PROVIDER_LABELS[provider as Provider];
  return provider.charAt(0).toUpperCase() + provider.slice(1);
}

function peakQuality(model: Model): number {
  let peak = 0;
  for (const task of model.supportedTasks) {
    const score = model.qualityScoreByTask[task];
    if (score > peak) peak = score;
  }
  return peak;
}

function formatPrice(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

function tierBadgeClass(tier: Tier): string {
  if (tier === 'flagship') return 'bg-purple-500/15 text-purple-300 ring-1 ring-purple-500/30';
  if (tier === 'mid') return 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30';
  return 'bg-slate-500/15 text-slate-300 ring-1 ring-slate-600/40';
}

function sortOptionId(key: SortKey, dir: SortDir): string {
  return SORT_OPTIONS.find((option) => option.key === key && option.dir === dir)?.id ?? 'input-asc';
}

export function PricingModelsButton({
  className,
  children,
  'aria-label': ariaLabel,
}: {
  className?: string;
  children?: ReactNode;
  'aria-label'?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        className={className}
      >
        {children ?? 'Pricing & Models'}
      </button>
      <ModelExplorerModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export default function ModelExplorerModal({ open, onClose }: ModelExplorerModalProps) {
  const titleId = useId();
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [provider, setProvider] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('input');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const providers = useMemo(() => {
    const seen: string[] = [];
    for (const model of MODELS) {
      if (!seen.includes(model.provider)) seen.push(model.provider);
    }
    return seen;
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = MODELS.filter((model) => {
      if (provider !== 'all' && model.provider !== provider) return false;
      if (!needle) return true;
      const label = providerLabel(model.provider).toLowerCase();
      return (
        model.name.toLowerCase().includes(needle) ||
        model.provider.toLowerCase().includes(needle) ||
        model.id.toLowerCase().includes(needle) ||
        label.includes(needle)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'input') cmp = a.inputPricePer1M - b.inputPricePer1M;
      else if (sortKey === 'output') cmp = a.outputPricePer1M - b.outputPricePer1M;
      else if (sortKey === 'quality') cmp = peakQuality(a) - peakQuality(b);
      else cmp = TIER_RANK[a.tier] - TIER_RANK[b.tier];
      if (cmp === 0) cmp = a.name.localeCompare(b.name);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [provider, query, sortDir, sortKey]);

  if (!open) return null;

  const setSort = (key: SortKey, dir: SortDir) => {
    setSortKey(key);
    setSortDir(dir);
  };

  const toggleColumn = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'));
      return;
    }
    const preferDesc = key === 'quality';
    setSort(key, preferDesc ? 'desc' : 'asc');
  };

  const ariaSort = (key: SortKey): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== key) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex w-full max-w-5xl max-h-[85vh] flex-col rounded-xl border border-slate-800 bg-slate-950 text-slate-100 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3 border-b border-slate-800">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-slate-100">
              Pricing & Models
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {MODELS.length} models from the Meterline catalog. Prices are USD per 1M tokens. Quality is the peak score across supported tasks.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pricing and models"
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-md transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-5 py-4 space-y-3 border-b border-slate-800">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor={searchId} className="sr-only">
                Search models
              </label>
              <input
                id={searchId}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search model or provider"
                autoFocus
                className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label htmlFor={`${searchId}-sort`} className="sr-only">
                Sort models
              </label>
              <select
                id={`${searchId}-sort`}
                aria-label="Sort models"
                value={sortOptionId(sortKey, sortDir)}
                onChange={(event) => {
                  const option = SORT_OPTIONS.find((item) => item.id === event.target.value);
                  if (option) setSort(option.key, option.dir);
                }}
                className="w-full sm:w-64 px-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded-md text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by provider">
            <button
              type="button"
              aria-pressed={provider === 'all'}
              onClick={() => setProvider('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-colors ${
                provider === 'all'
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-transparent border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              All
            </button>
            {providers.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={provider === id}
                onClick={() => setProvider(id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-colors ${
                  provider === id
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : 'bg-transparent border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {providerLabel(id)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-900 text-left text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th scope="col" className="px-5 py-2 font-medium">Model</th>
                <th scope="col" className="px-3 py-2 font-medium">Provider</th>
                <th scope="col" className="px-3 py-2 font-medium" aria-sort={ariaSort('tier')}>
                  <button type="button" onClick={() => toggleColumn('tier')} className="hover:text-slate-100">
                    Tier
                  </button>
                </th>
                <th scope="col" className="px-3 py-2 font-medium text-right" aria-sort={ariaSort('input')}>
                  <button type="button" onClick={() => toggleColumn('input')} className="hover:text-slate-100">
                    Input $/1M
                  </button>
                </th>
                <th scope="col" className="px-3 py-2 font-medium text-right" aria-sort={ariaSort('output')}>
                  <button type="button" onClick={() => toggleColumn('output')} className="hover:text-slate-100">
                    Output $/1M
                  </button>
                </th>
                <th scope="col" className="px-5 py-2 font-medium text-right" aria-sort={ariaSort('quality')}>
                  <button type="button" onClick={() => toggleColumn('quality')} className="hover:text-slate-100">
                    Quality Score
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    No models match this search.
                  </td>
                </tr>
              ) : (
                rows.map((model) => (
                  <tr key={model.id} className="border-t border-slate-800/80 hover:bg-slate-900/80">
                    <td className="px-5 py-2.5 font-medium text-slate-100">{model.name}</td>
                    <td className="px-3 py-2.5 text-slate-300">{providerLabel(model.provider)}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex px-2 py-0.5 text-[11px] font-medium rounded-full ${tierBadgeClass(model.tier)}`}>
                        {model.tier}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-100">
                      {formatPrice(model.inputPricePer1M)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-100">
                      {formatPrice(model.outputPricePer1M)}
                    </td>
                    <td className="px-5 py-2.5 text-right font-mono tabular-nums text-emerald-400">
                      {peakQuality(model)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-800 text-xs text-slate-400">
          Showing <span className="font-mono tabular-nums text-slate-200">{rows.length}</span> of{' '}
          <span className="font-mono tabular-nums text-slate-200">{MODELS.length}</span> models
        </div>
      </div>
    </div>
  );
}
