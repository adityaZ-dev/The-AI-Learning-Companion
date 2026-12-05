import React from "react";
import {
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Send,
  ShieldAlert,
} from "lucide-react";
import {
  MAX_CLARIFICATIONS,
  MAX_HINTS,
  MAX_TURNS,
  MessageBadge,
  RunState,
} from "@/lib/tutorEngine";
import { FormattedTutorMessage } from "@/components/FormattedTutorMessage";

interface TutorChatPanelProps {
  runState: RunState;
  input: string;
  isLoading: boolean;
  errorMsg: string | null;
  onInputChange: (val: string) => void;
  onSubmitAttempt: () => void;
  onShowSolution: () => void;
  onNewRun: () => void;
}

function getBadgeStyle(badge: MessageBadge) {
  switch (badge) {
    case "clarification":
      return {
        label: "Neutral Clarifying Question",
        className:
          "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800/70",
        icon: <HelpCircle className="w-3.5 h-3.5" />,
      };
    case "hint_1":
      return {
        label: "Progressive Hint 1 of 2",
        className:
          "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800/70",
        icon: <Lightbulb className="w-3.5 h-3.5" />,
      };
    case "hint_2":
      return {
        label: "Progressive Hint 2 of 2",
        className:
          "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-800/70",
        icon: <Lightbulb className="w-3.5 h-3.5" />,
      };
    case "redirect":
      return {
        label: "Guardrail Redirect (Turn Consumed, 0 Hints Used)",
        className:
          "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
        icon: <ShieldAlert className="w-3.5 h-3.5" />,
      };
    case "solution":
      return {
        label: "Worked Reference Solution",
        className:
          "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800/70",
        icon: <BookOpen className="w-3.5 h-3.5" />,
      };
    case "summary":
      return {
        label: "Tutor Assessment",
        className:
          "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800/70",
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
      };
    default:
      return null;
  }
}

export function TutorChatPanel({
  runState,
  input,
  isLoading,
  errorMsg,
  onInputChange,
  onSubmitAttempt,
  onShowSolution,
  onNewRun,
}: TutorChatPanelProps) {
  const isCompleted = runState.status === "completed";
  const isSubmitDisabled =
    isLoading || isCompleted || input.trim().length === 0;

  return (
    <>
      {/* Run State Telemetry Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3 transition-colors">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700">
            Learner Turns:{" "}
            <strong className="font-mono">
              {runState.turnCount} / {MAX_TURNS}
            </strong>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800/70">
            Hints Used:{" "}
            <strong className="font-mono">
              {runState.hintCount} / {MAX_HINTS}
            </strong>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-900 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800/70">
            Clarification:{" "}
            <strong className="font-mono">
              {runState.clarificationUsed ? 1 : 0} / {MAX_CLARIFICATIONS}
            </strong>
          </span>
        </div>

        <button
          type="button"
          disabled={isCompleted || isLoading}
          onClick={onShowSolution}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-800/80 dark:hover:bg-indigo-900/70 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          <Eye className="w-3.5 h-3.5" />
          Show Solution
        </button>
      </div>

      {/* Conversation Transcript & Input */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 flex-1 flex flex-col justify-between min-h-[380px] transition-colors">
        <div
          aria-live="polite"
          className="space-y-4 overflow-y-auto max-h-[460px] pr-1"
        >
          {runState.messages.length === 0 ? (
            <div className="text-center py-12 px-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-950/40">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                Ready for Turn 1 of 3
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 max-w-md mx-auto leading-relaxed">
                Explain how Binary Search finds{" "}
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-200">
                  31
                </span>{" "}
                in{" "}
                <span className="font-mono text-slate-800 dark:text-slate-300">
                  [3, 8, 12, 17, 23, 31, 38, 42, 56]
                </span>
                . Include initial low/high values, mid indices, boundary updates,
                final index, and total middle elements inspected.
              </p>
            </div>
          ) : (
            runState.messages.map((msg) => {
              const isLearner = msg.role === "learner";
              const badgeInfo = getBadgeStyle(msg.badge);
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isLearner ? "items-end" : "items-start"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {isLearner
                        ? `Learner • Turn ${msg.turnNumber}`
                        : `AI Companion • Turn ${msg.turnNumber}`}
                    </span>
                    {badgeInfo && (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${badgeInfo.className}`}
                      >
                        {badgeInfo.icon}
                        {badgeInfo.label}
                      </span>
                    )}
                  </div>
                  <div
                    className={`max-w-[92%] rounded-xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                      isLearner
                        ? "bg-slate-900 text-slate-50 dark:bg-indigo-600 dark:text-white whitespace-pre-line"
                        : "bg-slate-50 text-slate-800 border border-slate-200 dark:bg-slate-800/80 dark:text-slate-100 dark:border-slate-700"
                    }`}
                  >
                    {isLearner ? (
                      msg.content
                    ) : (
                      <FormattedTutorMessage content={msg.content} />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Composer or Locked State */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          {errorMsg && (
            <p
              role="alert"
              className="text-xs text-red-700 bg-red-50 border border-red-200 dark:text-red-200 dark:bg-red-950/60 dark:border-red-800/70 rounded-lg px-3 py-2 mb-3"
            >
              {errorMsg}
            </p>
          )}

          {isCompleted ? (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-100 border border-slate-200 dark:bg-slate-800/70 dark:border-slate-700 rounded-lg px-4 py-3">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                This run is complete. No additional turns are permitted.
              </span>
              <button
                type="button"
                onClick={onNewRun}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Start New Run
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!isSubmitDisabled) {
                  onSubmitAttempt();
                }
              }}
              className="space-y-2.5"
            >
              <label htmlFor="learner-input" className="sr-only">
                Your Binary Search explanation
              </label>
              <textarea
                id="learner-input"
                rows={3}
                value={input}
                onChange={(e) => onInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    if (!isSubmitDisabled) {
                      onSubmitAttempt();
                    }
                  }
                }}
                disabled={isLoading || isCompleted}
                placeholder={`Turn ${
                  runState.turnCount + 1
                } of 3: Write your step-by-step trace (low, high, mid, comparisons, final index, and middle elements inspected)...`}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-400 dark:disabled:bg-slate-900"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Every submission counts as 1 turn (max 3). Press{" "}
                  <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 border border-slate-300 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                    Cmd/Ctrl + Enter
                  </kbd>{" "}
                  to submit.
                </span>
                <button
                  type="submit"
                  disabled={isSubmitDisabled}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <Send className="w-4 h-4" />
                  {isLoading ? "Evaluating..." : "Submit Attempt"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
