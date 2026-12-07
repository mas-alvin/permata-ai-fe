import React, { useEffect, useState } from 'react';

const DEFAULT_STATUS_STEPS = [
  'Sedang berpikir...',
  'Menganalisis pertanyaan...',
  'Sedang melakukan riset...',
  'Menyusun jawaban terbaik...',
];

const RESEARCH_STATUS_STEPS = [
  'Sedang melakukan riset dokumen...',
  'Menelusuri knowledge base...',
  'Menganalisis temuan riset...',
  'Menyusun jawaban terbaik...',
];

export default function TypingIndicator({ label, isResearch = false }) {
  const steps = isResearch ? RESEARCH_STATUS_STEPS : DEFAULT_STATUS_STEPS;
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    setStepIndex(0);
    if (label) return;
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % steps.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [label, steps.length]);

  const currentLabel = label || steps[stepIndex];

  return (
    <div
      className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white/85 dark:bg-[#19151d]/90 border border-slate-200/80 dark:border-[#2a222c] shadow-xs select-none animate-in fade-in duration-200"
      role="status"
      aria-label={currentLabel}
    >
      {/* Typing Dots Animation */}
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-slate-500 dark:bg-slate-400 animate-typing-dot-1" />
        <span className="w-2 h-2 rounded-full bg-slate-500 dark:bg-slate-400 animate-typing-dot-2" />
        <span className="w-2 h-2 rounded-full bg-slate-500 dark:bg-slate-400 animate-typing-dot-3" />
      </div>

      {/* Natural AI Thinking / Research Status */}
      <span className="text-xs font-medium text-slate-600 dark:text-slate-300 transition-opacity duration-300">
        {currentLabel}
      </span>
    </div>
  );
}
