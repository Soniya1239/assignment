'use client';

import { Provider, TaskType, QualityRequirement } from '@/data/models';
import WorkloadLine from './WorkloadLine';

export interface WorkloadLineData {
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
}

interface WorkloadBuilderProps {
  lines: WorkloadLineData[];
  onChange: (lines: WorkloadLineData[]) => void;
}

/**
 * Generate a guaranteed-unique ID using crypto.randomUUID() with fallback.
 */
function generateUniqueId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function WorkloadBuilder({ lines, onChange }: WorkloadBuilderProps) {
  const handleLineChange = (lineId: string, field: string, value: string | number) => {
    const updatedLines = lines.map((line) =>
      line.id === lineId ? { ...line, [field]: value } : line
    );
    onChange(updatedLines);
  };

  const handleAddLine = () => {
    const newLine: WorkloadLineData = {
      id: generateUniqueId(),
      name: 'New Workload',
      provider: 'openai',
      modelId: 'openai-gpt-4o',
      requestsPerMonth: 10000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0.2,
      batchEligibleShare: 0.5,
    };
    onChange([...lines, newLine]);
  };

  const handleDuplicateLine = (lineId: string) => {
    const lineToDuplicate = lines.find((l) => l.id === lineId);
    if (lineToDuplicate) {
      const newLine: WorkloadLineData = {
        ...lineToDuplicate,
        id: generateUniqueId(),
        name: `${lineToDuplicate.name} (copy)`,
      };
      onChange([...lines, newLine]);
    }
  };

  const handleRemoveLine = (lineId: string) => {
    onChange(lines.filter((l) => l.id !== lineId));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Workload Builder
        </h2>
        <button
          id="add-workload-button"
          onClick={handleAddLine}
          aria-label="Add a new workload line"
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Workload
        </button>
      </div>

      {lines.length === 0 ? (
        <div className="p-8 text-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No workload lines yet. Click &quot;Add Workload&quot; to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {lines.map((line) => (
            <WorkloadLine
              key={line.id}
              {...line}
              onChange={(field, value) => handleLineChange(line.id, field, value)}
              onDuplicate={() => handleDuplicateLine(line.id)}
              onRemove={() => handleRemoveLine(line.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
