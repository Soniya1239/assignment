'use client';

import { useEffect, useId, useState } from 'react';
import { estimateTokens } from '@/lib/token-estimator';

interface TokenEstimatorModalProps {
  open: boolean;
  onClose: () => void;
  onApplyInput: (tokens: number) => void;
  onApplyOutput: (tokens: number) => void;
}

export default function TokenEstimatorModal({
  open,
  onClose,
  onApplyInput,
  onApplyOutput,
}: TokenEstimatorModalProps) {
  const titleId = useId();
  const noteId = useId();
  const [text, setText] = useState('');
  const estimate = estimateTokens(text);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const apply = (target: 'input' | 'output') => {
    const tokens = estimate.estimatedTokens;
    if (target === 'input') onApplyInput(tokens);
    else onApplyOutput(tokens);
    onClose();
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
        aria-describedby={noteId}
        className="w-full max-w-xl rounded-xl border border-slate-800 bg-slate-950 text-slate-100 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3 border-b border-slate-800">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-slate-100">
              Estimate Tokens
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Paste a sample prompt, system message, or response.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close token estimator"
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-md transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <label htmlFor={`${titleId}-sample`} className="sr-only">
            Sample prompt or response
          </label>
          <textarea
            id={`${titleId}-sample`}
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={7}
            autoFocus
            placeholder="Paste a sample prompt or response…"
            className="w-full resize-y px-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-lg border border-slate-800 bg-slate-900">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Estimated tokens</p>
              <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-emerald-400">
                {estimate.estimatedTokens.toLocaleString('en-US')}
              </p>
            </div>
            <div className="p-3 rounded-lg border border-slate-800 bg-slate-900">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Characters</p>
              <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-100">
                {estimate.characters.toLocaleString('en-US')}
              </p>
            </div>
            <div className="p-3 rounded-lg border border-slate-800 bg-slate-900">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Words</p>
              <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-100">
                {estimate.words.toLocaleString('en-US')}
              </p>
            </div>
          </div>

          <p id={noteId} className="text-xs leading-relaxed text-slate-400">
            {estimate.note} Word heuristic for this sample:{' '}
            <span className="font-mono tabular-nums text-slate-300">{estimate.wordEstimatedTokens}</span> tokens.
            Apply uses the character estimate.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 rounded-md transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => apply('output')}
            className="px-3 py-2 text-sm font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors"
          >
            Apply to Output Tokens
          </button>
          <button
            type="button"
            onClick={() => apply('input')}
            className="px-3 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-md transition-colors"
          >
            Apply to Input Tokens
          </button>
        </div>
      </div>
    </div>
  );
}
