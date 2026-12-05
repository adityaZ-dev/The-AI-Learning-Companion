import React from "react";
import { BookOpen } from "lucide-react";
import { CONCEPT_CARD } from "@/lib/conceptCard";

const CODE_TOKEN_REGEX =
  /(mid = floor\(\(low \+ high\) \/ 2\)|low = mid \+ 1|high = mid - 1|low <= high|low > high|O\(log n\)|O\(1\)|\blow\b|\bhigh\b|\bmid\b)/g;

const CODE_TOKEN_MATCH =
  /^(mid = floor\(\(low \+ high\) \/ 2\)|low = mid \+ 1|high = mid - 1|low <= high|low > high|O\(log n\)|O\(1\)|low|high|mid)$/;

function renderWithCodePills(text: string): React.ReactNode {
  const parts = text.split(CODE_TOKEN_REGEX);
  return parts.map((part, idx) =>
    CODE_TOKEN_MATCH.test(part) ? (
      <code
        key={idx}
        className="inline-block rounded px-1.5 py-0.5 mx-0.5 font-mono text-[11px] font-medium bg-slate-100 text-indigo-700 border border-slate-200 dark:bg-slate-800 dark:text-indigo-300 dark:border-slate-700"
      >
        {part}
      </code>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export function ConceptCardPanel() {
  return (
    <section
      aria-label="Concept Card and Practice Problem"
      className="lg:col-span-5 space-y-5"
    >
      {/* Always-Visible Practice Problem Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border-2 border-indigo-200 dark:border-indigo-800/70 shadow-sm p-5 transition-colors">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            Practice Problem
          </span>
          <span className="text-xs font-mono font-semibold bg-indigo-50 text-indigo-900 border border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-800/80 px-2.5 py-1 rounded-md">
            Target = {CONCEPT_CARD.practiceProblem.target}
          </span>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">
          Consider the following zero-indexed sorted array:
        </p>

        <div
          role="group"
          aria-label="Sorted array elements with zero-based indices"
          className="grid grid-cols-9 gap-1.5 mb-4"
        >
          {CONCEPT_CARD.practiceProblem.array.map((val, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50/90 py-2 px-1 hover:-translate-y-0.5 hover:shadow-sm hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-950/70 dark:hover:border-indigo-700 transition-all"
            >
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                [{idx}]
              </span>
              <span className="text-sm font-bold font-mono text-slate-900 dark:text-slate-100 mt-1">
                {val}
              </span>
            </div>
          ))}
        </div>

        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
          Your Explanation Should Include:
        </h2>
        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
          {CONCEPT_CARD.practiceProblem.requiredElements.map((item) => (
            <li key={item} className="leading-relaxed">
              {renderWithCodePills(item)}
            </li>
          ))}
        </ul>
      </div>

      {/* Concept Card Learning Notes */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4 transition-colors">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <BookOpen className="w-4 h-4 text-slate-700 dark:text-indigo-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Concept Card — {CONCEPT_CARD.title}
          </h2>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            Learning Objective
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {CONCEPT_CARD.learningObjective}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            What is Binary Search?
          </h3>
          <div className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {CONCEPT_CARD.learningNotes.whatIsBinarySearch.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            How Binary Search Works
          </h3>
          <div className="space-y-1.5 text-xs bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 leading-relaxed">
            {CONCEPT_CARD.learningNotes.howItWorks.map((step) => {
              const isBullet = step.trimStart().startsWith("•");
              const cleanStep = isBullet ? step.trimStart().slice(1).trim() : step;
              return isBullet ? (
                <p key={step} className="pl-4 flex items-start gap-2">
                  <span className="text-indigo-500 dark:text-indigo-400 select-none">
                    •
                  </span>
                  <span>{renderWithCodePills(cleanStep)}</span>
                </p>
              ) : (
                <p key={step}>{renderWithCodePills(step)}</p>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Important Points
          </h3>
          <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {CONCEPT_CARD.learningNotes.importantPoints.map((pt) => (
              <li key={pt}>{renderWithCodePills(pt)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
