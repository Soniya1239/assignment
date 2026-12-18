'use client';

import { useEffect, useRef, useState } from 'react';
import type { OptimizationResult, Workload } from '@/lib/cost-engine';
import {
  buildOptimizationReport,
  CSV_REPORT_FILENAME,
  formatExecutiveSummaryMarkdown,
  formatReportCsv,
  formatReportJson,
  JSON_REPORT_FILENAME,
} from '@/lib/export-report';

interface ExportReportMenuProps {
  workload: Workload;
  result: OptimizationResult | null;
}

function downloadTextFile(filename: string, contents: string, mimeType: string) {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function ExportReportMenu({ workload, result }: ExportReportMenuProps) {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const canExport = result !== null && workload.lines.length > 0;

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (!menuRef.current?.contains(target)) setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => {
    setToast(message);
    setOpen(false);
  };

  const report = () => {
    if (!result) return null;
    return buildOptimizationReport(workload, result);
  };

  const copySummary = async () => {
    const built = report();
    if (!built) return;
    try {
      await navigator.clipboard.writeText(formatExecutiveSummaryMarkdown(built));
      showToast('Executive summary copied');
    } catch {
      showToast('Could not copy summary');
    }
  };

  const downloadJson = () => {
    const built = report();
    if (!built) return;
    downloadTextFile(JSON_REPORT_FILENAME, formatReportJson(built), 'application/json');
    showToast('JSON report downloaded');
  };

  const downloadCsv = () => {
    const built = report();
    if (!built) return;
    downloadTextFile(CSV_REPORT_FILENAME, formatReportCsv(built), 'text/csv');
    showToast('CSV report downloaded');
  };

  return (
    <>
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls="export-report-menu"
          aria-label="Export optimization report"
          disabled={!canExport}
          title={canExport ? 'Export optimization report' : 'Add a workload to export a report'}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Export Report
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
          </svg>
        </button>

        {open && canExport && (
          <div
            id="export-report-menu"
            role="menu"
            aria-label="Export report"
            className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-lg border border-slate-800 bg-slate-900 shadow-xl"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => void copySummary()}
              className="block w-full px-3 py-2.5 text-left hover:bg-slate-800 focus-visible:bg-slate-800 transition-colors"
            >
              <span className="block text-sm font-medium text-slate-100">Copy Executive Summary (Markdown)</span>
              <span className="block text-xs text-slate-400 mt-0.5">Slack, email, or PR-ready summary</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={downloadJson}
              className="block w-full px-3 py-2.5 text-left border-t border-slate-800 hover:bg-slate-800 focus-visible:bg-slate-800 transition-colors"
            >
              <span className="block text-sm font-medium text-slate-100">Download JSON Report</span>
              <span className="block text-xs text-slate-400 mt-0.5">{JSON_REPORT_FILENAME}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={downloadCsv}
              className="block w-full px-3 py-2.5 text-left border-t border-slate-800 hover:bg-slate-800 focus-visible:bg-slate-800 transition-colors"
            >
              <span className="block text-sm font-medium text-slate-100">Download CSV</span>
              <span className="block text-xs text-slate-400 mt-0.5">{CSV_REPORT_FILENAME}</span>
            </button>
          </div>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className="fixed top-16 right-4 z-[60] px-4 py-2 bg-emerald-500 text-white text-sm font-medium rounded-md shadow-lg"
        >
          {toast}
        </div>
      )}
    </>
  );
}
