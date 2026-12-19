'use client';

import { useState, useEffect, useRef } from 'react';
import { optimizeWorkload, type Workload } from '@/lib/cost-engine';
import Header from './components/Header';
import WorkloadBuilder, { WorkloadLineData } from './components/WorkloadBuilder';
import OptimizationDashboard from './components/OptimizationDashboard';
import PlainEnglishIntake from './components/PlainEnglishIntake';

const STORAGE_KEY = 'meterline-workload';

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

// Sample SaaS workload for preset (IDs will be generated on load)
const SAMPLE_WORKLOAD_TEMPLATE: Omit<WorkloadLineData, 'id'>[] = [
  {
    name: 'Support Chatbot',
    provider: 'openai',
    modelId: 'openai-gpt-4o',
    requestsPerMonth: 500000,
    avgInputTokens: 1500,
    avgOutputTokens: 800,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 0.4,
    batchEligibleShare: 0.6,
  },
  {
    name: 'Doc Summarizer',
    provider: 'anthropic',
    modelId: 'anthropic-claude-3.7-sonnet',
    requestsPerMonth: 100000,
    avgInputTokens: 8000,
    avgOutputTokens: 500,
    taskType: 'summarisation',
    qualityRequirement: 'frontier',
    repeatedPrefixShare: 0.2,
    batchEligibleShare: 0.8,
  },
  {
    name: 'PR Code Reviewer',
    provider: 'google',
    modelId: 'google-gemini-2.5-pro',
    requestsPerMonth: 50000,
    avgInputTokens: 12000,
    avgOutputTokens: 1500,
    taskType: 'code',
    qualityRequirement: 'frontier',
    repeatedPrefixShare: 0.1,
    batchEligibleShare: 0.9,
  },
];

export default function Home() {
  const [workloadLines, setWorkloadLines] = useState<WorkloadLineData[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<ReturnType<typeof optimizeWorkload> | null>(null);
  const isInitialLoad = useRef(true);

  // Load from localStorage on mount (SSR-safe)
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWorkloadLines(parsed);
      } catch (e) {
        console.error('Failed to parse stored workload', e);
      }
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage whenever workload changes
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloadLines));
    }
  }, [workloadLines, isHydrated]);

  // Load from URL query string on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && isHydrated && isInitialLoad.current) {
      const params = new URLSearchParams(window.location.search);
      const w = params.get('w');
      if (w) {
        try {
          const decoded = JSON.parse(atob(w));
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setWorkloadLines(decoded);
          // Clear URL params after loading
          window.history.replaceState({}, '', window.location.pathname);
        } catch (e) {
          console.error('Failed to parse workload from URL', e);
        }
      }
      isInitialLoad.current = false;
    }
  }, [isHydrated]);

  // Run optimization whenever workload changes
  useEffect(() => {
    if (isHydrated && workloadLines.length > 0) {
      const workload: Workload = {
        lines: workloadLines.map((line) => ({
          id: line.id,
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
        })),
      };
      try {
        const result = optimizeWorkload(workload);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setOptimizationResult(result);
      } catch (e) {
        console.error('Optimization failed', e);
        setOptimizationResult(null);
      }
    } else {
      setOptimizationResult(null);
    }
  }, [workloadLines, isHydrated]);

  const handleLoadSample = () => {
    const sampleWithIds = SAMPLE_WORKLOAD_TEMPLATE.map((line) => ({
      ...line,
      id: generateUniqueId(),
    }));
    setWorkloadLines(sampleWithIds);
  };

  const handleReset = () => {
    setWorkloadLines([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleShare = () => {
    const encoded = btoa(JSON.stringify(workloadLines));
    const url = `${window.location.origin}${window.location.pathname}?w=${encoded}`;
    navigator.clipboard.writeText(url);
  };

  // Don't render until hydrated to avoid SSR mismatch
  if (!isHydrated) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        workload={{ lines: workloadLines }}
        result={optimizationResult}
        onLoadSample={handleLoadSample}
        onReset={handleReset}
        onShare={handleShare}
      />

      <main className="flex-1 max-w-[1800px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Workload Builder */}
          <div className="space-y-6">
            <PlainEnglishIntake
              onAddLines={(lines) =>
                setWorkloadLines((prev) => [
                  ...prev,
                  ...lines.map((line) => ({ ...line, id: generateUniqueId() })),
                ])
              }
            />
            <WorkloadBuilder lines={workloadLines} onChange={setWorkloadLines} />
          </div>

          {/* Right Panel - Optimization Dashboard */}
          <div className="space-y-6">
            <OptimizationDashboard
              result={optimizationResult}
              onAddWorkload={() => document.getElementById('add-workload-button')?.click()}
              onLoadSample={handleLoadSample}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
