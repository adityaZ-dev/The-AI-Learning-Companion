import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { evaluateWithGemini } from "@/lib/geminiTutor";
import {
  AIResponse,
  MAX_TURNS,
  RunStateSchema,
  applyTurnTransition,
  detectPreFilter,
} from "@/lib/tutorEngine";

const TutorRequestSchema = z.object({
  learnerInput: z.string(),
  action: z.enum(["submit", "show_solution"]),
  state: RunStateSchema,
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request body." },
      { status: 400 }
    );
  }

  try {
    const parsed = TutorRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid request payload.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { learnerInput, action, state } = parsed.data;

    if (state.status === "completed" || state.turnCount >= MAX_TURNS) {
      return NextResponse.json(
        { error: "This run is already completed. Please start a new run." },
        { status: 400 }
      );
    }

    // 1. Explicit UI Show Solution control
    if (action === "show_solution") {
      const dummyAI: AIResponse = {
        classification: "show_solution",
        misconception: null,
        tutorMessage: "",
        summaryExplanation: "",
        nextStepRecommendation: "",
      };
      const updated = applyTurnTransition(
        state,
        "Show Solution",
        dummyAI,
        false,
        true
      );
      return NextResponse.json({ state: updated });
    }

    // 2. Deterministic pre-filter for empty, prompt-injection, or plain solution requests
    const preFiltered = detectPreFilter(learnerInput);
    if (preFiltered) {
      const preAI: AIResponse = {
        classification: preFiltered,
        misconception: null,
        tutorMessage: "",
        summaryExplanation: "",
        nextStepRecommendation: "",
      };
      const updated = applyTurnTransition(
        state,
        learnerInput,
        preAI,
        false,
        false
      );
      return NextResponse.json({ state: updated });
    }

    // 3. Generative AI evaluation with labelled rule-based fallback
    const { aiOutput, fallbackUsed } = await evaluateWithGemini(
      learnerInput,
      state
    );
    const updated = applyTurnTransition(
      state,
      learnerInput,
      aiOutput,
      fallbackUsed,
      false
    );

    return NextResponse.json({ state: updated });
  } catch {
    return NextResponse.json(
      { error: "Unexpected server error while processing your request." },
      { status: 500 }
    );
  }
}
