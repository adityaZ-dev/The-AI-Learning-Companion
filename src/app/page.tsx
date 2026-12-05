"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Moon, RotateCcw, Sparkles, Sun } from "lucide-react";
import { ConceptCardPanel } from "@/components/ConceptCardPanel";
import { SummaryPanel } from "@/components/SummaryPanel";
import { TutorChatPanel } from "@/components/TutorChatPanel";
import { RunState, createInitialRunState } from "@/lib/tutorEngine";

type Theme = "light" | "dark";

export default function HomePage() {
  const [runState, setRunState] = useState<RunState>(() =>
    createInitialRunState()
  );
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>("light");
  const [themeMounted, setThemeMounted] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
    setThemeMounted(true);
  }, []);

  function handleToggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  async function submitAction(action: "submit" | "show_solution") {
    if (isLoading || runState.status === "completed") return;
    if (action === "submit" && input.trim().length === 0) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learnerInput: action === "show_solution" ? "Show Solution" : input,
          action,
          state: runState,
        }),
      });

      const rawText = await res.text();
      let data: { error?: string; state?: RunState } | null = null;
      if (rawText) {
        try {
          data = JSON.parse(rawText) as { error?: string; state?: RunState };
        } catch {
          data = null;
        }
      }

      if (!res.ok) {
        setErrorMsg(
          data?.error ||
            res.statusText ||
            `Tutor service error (HTTP ${res.status}).`
        );
      } else if (!data?.state) {
        setErrorMsg(
          "Unexpected response format from the tutor service (missing state)."
        );
      } else {
        setRunState(data.state);
        if (action === "submit") setInput("");
      }
    } catch {
      setErrorMsg("Network error while contacting the tutor service.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleNewRun() {
    setRunState(createInitialRunState());
    setInput("");
    setErrorMsg(null);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 dark:bg-slate-900/95 dark:border-slate-800 px-6 py-4 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                The AI Learning Companion
              </h1>
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800/80">
                Teach, Don&apos;t Tell
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Concept-grounded Socratic tutor for Binary Search
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {runState.fallbackUsed && (
              <div
                role="status"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 dark:bg-amber-950/50 dark:border-amber-800/80 dark:text-amber-200 text-xs font-medium"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                AI Provider Fallback Active
              </div>
            )}

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                themeMounted && theme === "dark"
                  ? "Switch to Light Mode"
                  : "Switch to Night Mode"
              }
              aria-pressed={themeMounted ? theme === "dark" : false}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700/80 transition"
            >
              {themeMounted && theme === "dark" ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Night Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNewRun}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Start New Run
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ConceptCardPanel />
        <section
          aria-label="Tutoring Session"
          className="lg:col-span-7 flex flex-col gap-5"
        >
          <TutorChatPanel
            runState={runState}
            input={input}
            isLoading={isLoading}
            errorMsg={errorMsg}
            onInputChange={setInput}
            onSubmitAttempt={() => submitAction("submit")}
            onShowSolution={() => submitAction("show_solution")}
            onNewRun={handleNewRun}
          />
          <SummaryPanel
            key={runState.runId}
            runState={runState}
            onNewRun={handleNewRun}
          />
        </section>
      </div>
    </main>
  );
}
