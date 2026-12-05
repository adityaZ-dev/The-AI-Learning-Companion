import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import { CONCEPT_CARD } from "@/lib/conceptCard";
import { RunState, UnderstandingLabel } from "@/lib/tutorEngine";

interface SummaryPanelProps {
  runState: RunState;
  onNewRun: () => void;
}

function getUnderstandingBadgeStyle(label: UnderstandingLabel) {
  switch (label) {
    case "Demonstrated Understanding":
      return "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700/70";
    case "Developing":
      return "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700/70";
    case "Getting Started":
      return "bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700/70";
  }
}

export function SummaryPanel({ runState, onNewRun }: SummaryPanelProps) {
  const [activeTraceStep, setActiveTraceStep] = useState(0);

  if (runState.status !== "completed" || !runState.understandingLabel) {
    return null;
  }

  const currentTrace = CONCEPT_CARD.referenceAnswer.iterations[activeTraceStep];

  return (
    <div
      aria-label="Understanding Summary"
      className="bg-white dark:bg-slate-900 rounded-xl border-2 border-slate-300 dark:border-slate-700 shadow-sm p-5 space-y-4 transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Understanding Summary
        </h2>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold border ${getUnderstandingBadgeStyle(
            runState.understandingLabel
          )}`}
        >
          {runState.understandingLabel}
        </span>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          Assessment Evidence
        </h3>
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          {runState.summaryExplanation}
        </p>
      </div>

      <div className="bg-indigo-50/70 border border-indigo-200 dark:bg-indigo-950/40 dark:border-indigo-800/70 rounded-lg p-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
          Recommended Next Step
        </h3>
        <p className="text-sm text-indigo-950 dark:text-indigo-100 leading-relaxed">
          {runState.nextStepRecommendation}
        </p>
      </div>

      {/* Interactive Step-by-Step Visual Trace (Rendered when Worked Solution is revealed) */}
      {runState.workedSolutionRevealed && (
        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Visual Boundary Trace (Reference Solution)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Step through iterations to inspect active{" "}
                <span className="font-mono">LOW</span>,{" "}
                <span className="font-mono">MID</span>, and{" "}
                <span className="font-mono">HIGH</span> boundaries.
              </p>
            </div>
            <div className="flex gap-1.5">
              {CONCEPT_CARD.referenceAnswer.iterations.map((iter, i) => (
                <button
                  key={iter.iteration}
                  type="button"
                  onClick={() => setActiveTraceStep(i)}
                  className={`px-2.5 py-1 rounded text-xs font-medium border transition ${
                    activeTraceStep === i
                      ? "bg-slate-900 text-white border-slate-900 dark:bg-indigo-600 dark:text-white dark:border-indigo-500"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"
                  }`}
                >
                  Iter {iter.iteration}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-9 gap-1.5">
            {CONCEPT_CARD.practiceProblem.array.map((val, idx) => {
              const inRange =
                idx >= currentTrace.low && idx <= currentTrace.high;
              const isMid = idx === currentTrace.mid;
              const isLow = idx === currentTrace.low;
              const isHigh = idx === currentTrace.high;
              const roleLabel = isMid
                ? isLow && isHigh
                  ? "L·M·H"
                  : "MID"
                : isLow
                ? "LOW"
                : isHigh
                ? "HIGH"
                : "";

              return (
                <div
                  key={idx}
                  className={`flex flex-col items-center rounded-lg border py-2 transition-all ${
                    isMid
                      ? "bg-indigo-600 text-white border-indigo-700 ring-2 ring-indigo-300 font-bold shadow-sm dark:bg-indigo-500 dark:border-indigo-400 dark:ring-indigo-400/30"
                      : isLow || isHigh
                      ? "bg-sky-50 text-slate-900 border-sky-300 dark:bg-sky-950/60 dark:text-sky-100 dark:border-sky-700"
                      : inRange
                      ? "bg-indigo-50/70 text-slate-900 border-indigo-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700"
                      : "bg-slate-100 text-slate-400 border-slate-200 opacity-50 dark:bg-slate-950/70 dark:text-slate-600 dark:border-slate-800/80 dark:opacity-45"
                  }`}
                >
                  <span className="text-[10px] font-mono opacity-80">
                    [{idx}]
                  </span>
                  <span className="text-sm font-mono">{val}</span>
                  <span className="text-[9px] font-mono font-semibold tracking-tight mt-0.5 h-3">
                    {roleLabel}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="text-xs font-mono bg-slate-50 border border-slate-200 dark:bg-slate-950/70 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200">
            Iteration {currentTrace.iteration}: low={currentTrace.low}, high=
            {currentTrace.high}, mid={currentTrace.mid} (Array[
            {currentTrace.mid}]={currentTrace.arrayMid}) →{" "}
            {currentTrace.decision}
          </p>
        </div>
      )}

      <div className="pt-2 flex justify-end">
        <button
          type="button"
          onClick={onNewRun}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition"
        >
          <RotateCcw className="w-4 h-4" />
          Start New Run
        </button>
      </div>
    </div>
  );
}
