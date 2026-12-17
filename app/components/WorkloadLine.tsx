'use client';

import { useState } from 'react';
import { MODELS, Provider, TaskType, QualityRequirement } from '@/data/models';
import TokenEstimatorModal from './TokenEstimatorModal';

interface WorkloadLineProps {
  id: string;
  name: string;
  provider: Provider;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
  onChange: (field: string, value: string | number) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

const PROVIDER_LABELS: Record<Provider, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google',
  mistral: 'Mistral',
  deepseek: 'DeepSeek',
  groq: 'Groq',
};

const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: 'Chat',
  classification: 'Classification',
  summarisation: 'Summarisation',
  code: 'Code',
  rag: 'RAG',
  agentic: 'Agentic',
};

const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: 'Frontier (Best Quality)',
  good_enough: 'Balanced (Good Enough)',
  cheapest: 'Aggressive (Max Savings)',
};

export default function WorkloadLine({
  name,
  provider,
  modelId,
  requestsPerMonth,
  avgInputTokens,
  avgOutputTokens,
  taskType,
  qualityRequirement,
  repeatedPrefixShare,
  batchEligibleShare,
  onChange,
  onDuplicate,
  onRemove,
}: WorkloadLineProps) {
  const providerModels = MODELS.filter((m) => m.provider === provider);
  const [estimatorOpen, setEstimatorOpen] = useState(false);

  const handleQuickRequestPreset = (value: number) => {
    onChange('requestsPerMonth', value);
  };

  return (
    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <input
          type="text"
          value={name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="Workload Name"
          className="text-sm font-medium text-slate-900 dark:text-slate-100 bg-transparent border-none focus:outline-none focus:ring-0 w-48"
        />
        <div className="flex items-center gap-1">
          <button
            onClick={onDuplicate}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Duplicate"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
          <button
            onClick={onRemove}
            className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Remove"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* First Row: Task Type, Provider, Model */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Task Type
          </label>
          <select
            value={taskType}
            onChange={(e) => onChange('taskType', e.target.value)}
            className="w-full px-2 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 dark:focus:ring-slate-400"
          >
            {Object.entries(TASK_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Provider
          </label>
          <select
            value={provider}
            onChange={(e) => onChange('provider', e.target.value)}
            className="w-full px-2 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 dark:focus:ring-slate-400"
          >
            {Object.entries(PROVIDER_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Model
          </label>
          <select
            value={modelId}
            onChange={(e) => onChange('modelId', e.target.value)}
            className="w-full px-2 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 dark:focus:ring-slate-400"
          >
            {providerModels.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name} (${model.inputPricePer1M.toFixed(2)} / ${model.outputPricePer1M.toFixed(2)} per 1M)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Second Row: Daily Requests, Quality Requirement */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Monthly Requests
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={requestsPerMonth}
              onChange={(e) => onChange('requestsPerMonth', Number(e.target.value))}
              min="0"
              className="flex-1 px-2 py-1.5 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 dark:focus:ring-slate-400"
            />
            <div className="flex gap-1">
              {[1000, 10000, 100000].map((preset) => (
                <button
                  key={preset}
                  onClick={() => handleQuickRequestPreset(preset)}
                  className="px-2 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors"
                >
                  {preset >= 1000 ? `${preset / 1000}K` : preset}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Quality Floor
          </label>
          <select
            value={qualityRequirement}
            onChange={(e) => onChange('qualityRequirement', e.target.value)}
            className="w-full px-2 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 dark:focus:ring-slate-400"
          >
            {Object.entries(QUALITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Third Row: Input/Output Tokens */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Average tokens
          </span>
          <button
            type="button"
            onClick={() => setEstimatorOpen(true)}
            aria-label="Estimate tokens"
            className="px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-md transition-colors"
          >
            Estimate Tokens
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Avg Input Tokens
            </label>
            <input
              type="number"
              value={avgInputTokens}
              onChange={(e) => onChange('avgInputTokens', Number(e.target.value))}
              min="0"
              className="w-full px-2 py-1.5 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 dark:focus:ring-slate-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Avg Output Tokens
            </label>
            <input
              type="number"
              value={avgOutputTokens}
              onChange={(e) => onChange('avgOutputTokens', Number(e.target.value))}
              min="0"
              className="w-full px-2 py-1.5 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 dark:focus:ring-slate-400"
            />
          </div>
        </div>
      </div>

      <TokenEstimatorModal
        open={estimatorOpen}
        onClose={() => setEstimatorOpen(false)}
        onApplyInput={(tokens) => onChange('avgInputTokens', tokens)}
        onApplyOutput={(tokens) => onChange('avgOutputTokens', tokens)}
      />

      {/* Fourth Row: Sliders */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Cacheable System Prompt: {(repeatedPrefixShare * 100).toFixed(0)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={repeatedPrefixShare}
            onChange={(e) => onChange('repeatedPrefixShare', Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-slate-900 dark:accent-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Batch-Eligible Traffic: {(batchEligibleShare * 100).toFixed(0)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={batchEligibleShare}
            onChange={(e) => onChange('batchEligibleShare', Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-slate-900 dark:accent-slate-100"
          />
        </div>
      </div>
    </div>
  );
}
