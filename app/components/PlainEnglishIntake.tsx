'use client';

import { useState } from 'react';
import { IntakeResponseSchema, MAX_DESCRIPTION_LENGTH, type IntakeLine } from '@/lib/intake';
import type { WorkloadLineData } from './WorkloadBuilder';

interface PlainEnglishIntakeProps {
  onAddLines: (lines: Omit<WorkloadLineData, 'id'>[]) => void;
}

type IntakeStatus = 'idle' | 'loading' | 'error';

const INTAKE_ENDPOINT = '/api/intake';

function formatTokens(value: number): string {
  return value.toLocaleString('en-US');
}

export default function PlainEnglishIntake({ onAddLines }: PlainEnglishIntakeProps) {
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<IntakeStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [preview, setPreview] = useState<IntakeLine[] | null>(null);

  const reset = () => {
    setPreview(null);
    setErrorMessage(null);
    setStatus('idle');
  };

  const handleExtract = async () => {
    if (!description.trim()) return;
    setStatus('loading');
    setErrorMessage(null);
    setPreview(null);

    try {
      const response = await fetch(INTAKE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: description.trim() }),
      });
      const data: unknown = await response.json();

      if (
        typeof data === 'object' &&
        data !== null &&
        'ok' in data &&
        (data as { ok: boolean }).ok === true &&
        'lines' in data
      ) {
        const parsed = (data as { lines: unknown }).lines;
        const result = zArraySafeParse(parsed);
        if (result && result.length > 0) {
          setPreview(result);
          setStatus('idle');
          return;
        }
        setErrorMessage('The AI returned data we could not use. Please try rephrasing or use the manual form below.');
      } else {
        const message =
          typeof data === 'object' &&
          data !== null &&
          'error' in data &&
          typeof (data as { error: unknown }).error === 'string'
            ? (data as { error: string }).error
            : 'Extraction failed. Please use the manual form below.';
        setErrorMessage(message);
      }
      setStatus('error');
    } catch {
      setErrorMessage('Network error while contacting the intake service. Please use the manual form below.');
      setStatus('error');
    }
  };

  const handleAdd = () => {
    if (!preview) return;
    const lines = preview.map((line) => ({
      name: line.name,
      provider: line.provider,
      modelId: line.modelId,
      requestsPerMonth: line.requestsPerMonth,
      avgInputTokens: line.avgInputTokens,
      avgOutputTokens: line.avgOutputTokens,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixShare: line.repeatedPrefixShare,
      batchEligibleShare: line.batchEligibleShare,
    }));
    onAddLines(lines);
    setDescription('');
    reset();
  };

  return (
    <section
      aria-labelledby="plain-english-intake-heading"
      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
    >
      <div>
        <h2 id="plain-english-intake-heading" className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Plain-English Intake
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Describe your LLM workload in plain English and we&apos;ll draft workload lines for you.
        </p>
      </div>

      <label htmlFor="intake-description" className="sr-only">
        Describe your LLM workload
      </label>
      <textarea
        id="intake-description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        rows={3}
        maxLength={MAX_DESCRIPTION_LENGTH}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month with ~2k input and ~500 output tokens each…"
        className="w-full resize-y px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      <p className="text-right text-[11px] text-slate-400 dark:text-slate-500">
        {description.length}/{MAX_DESCRIPTION_LENGTH}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void handleExtract()}
          disabled={status === 'loading' || !description.trim()}
          className="px-3 py-2 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'loading' ? 'Extracting…' : 'Extract Workload'}
        </button>
        {status === 'loading' && (
          <span className="text-xs text-slate-500 dark:text-slate-400" role="status">
            Analyzing your description…
          </span>
        )}
      </div>

      {status === 'error' && errorMessage && (
        <p role="alert" className="text-sm text-amber-600 dark:text-amber-400">
          {errorMessage}
        </p>
      )}

      {preview && preview.length > 0 && (
        <div className="space-y-3 pt-1">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Review extracted workloads — fields marked <span className="text-amber-500">inferred</span> were estimated, not stated.
          </p>
          {preview.map((line, index) => {
            const inferred = new Set(line.inferredFields ?? []);
            const badge = (field: string) =>
              inferred.has(field) ? (
                <span className="ml-1.5 inline-flex px-1.5 py-0.5 text-[10px] font-medium rounded bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  inferred
                </span>
              ) : null;
            return (
              <div
                key={`${line.name}-${index}`}
                className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {line.name}
                    {badge('name')}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {line.provider} · {line.modelId}
                  </p>
                </div>
                <dl className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <div>
                    <dt className="inline">Requests/mo: </dt>
                    <dd className="inline font-mono tabular-nums">{formatTokens(line.requestsPerMonth)}</dd>
                    {badge('requestsPerMonth')}
                  </div>
                  <div>
                    <dt className="inline">In tokens: </dt>
                    <dd className="inline font-mono tabular-nums">{formatTokens(line.avgInputTokens)}</dd>
                    {badge('avgInputTokens')}
                  </div>
                  <div>
                    <dt className="inline">Out tokens: </dt>
                    <dd className="inline font-mono tabular-nums">{formatTokens(line.avgOutputTokens)}</dd>
                    {badge('avgOutputTokens')}
                  </div>
                  <div>
                    <dt className="inline">Task: </dt>
                    <dd className="inline">{line.taskType}</dd>
                    {badge('taskType')}
                  </div>
                  <div>
                    <dt className="inline">Quality: </dt>
                    <dd className="inline">{line.qualityRequirement}</dd>
                    {badge('qualityRequirement')}
                  </div>
                  <div>
                    <dt className="inline">Cache share: </dt>
                    <dd className="inline font-mono tabular-nums">{Math.round(line.repeatedPrefixShare * 100)}%</dd>
                    {badge('repeatedPrefixShare')}
                  </div>
                  <div>
                    <dt className="inline">Batch share: </dt>
                    <dd className="inline font-mono tabular-nums">{Math.round(line.batchEligibleShare * 100)}%</dd>
                    {badge('batchEligibleShare')}
                  </div>
                </dl>
              </div>
            );
          })}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAdd}
              className="px-3 py-2 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md transition-colors"
            >
              Add {preview.length} workload{preview.length === 1 ? '' : 's'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
            >
              Discard
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

// Re-validate the API payload client-side before showing the preview.
function zArraySafeParse(lines: unknown): IntakeLine[] | null {
  const result = IntakeResponseSchema.safeParse({ lines });
  return result.success ? result.data.lines : null;
}
