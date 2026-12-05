import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "../route";
import { evaluateWithGemini } from "@/lib/geminiTutor";
import { createInitialRunState } from "@/lib/tutorEngine";

describe("POST /api/tutor Integration & Provider Failure Tests", () => {
  it("activates clearly labelled rule-based fallback when GEMINI_API_KEY is unavailable", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const initialState = createInitialRunState();

    const req = new NextRequest("http://localhost:3000/api/tutor", {
      method: "POST",
      body: JSON.stringify({
        learnerInput: "It checks 3, 8, 12, 17, 23, 31 one by one",
        action: "submit",
        state: initialState,
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.state.fallbackUsed).toBe(true);
    expect(data.state.turnCount).toBe(1);
    expect(data.state.hintCount).toBe(1);

    vi.unstubAllEnvs();
  });

  it("rejects submissions on an already completed run with HTTP 400", async () => {
    const completedState = {
      ...createInitialRunState(),
      turnCount: 3,
      status: "completed" as const,
    };

    const req = new NextRequest("http://localhost:3000/api/tutor", {
      method: "POST",
      body: JSON.stringify({
        learnerInput: "Turn 4 attempt",
        action: "submit",
        state: completedState,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns structured HTTP 400 for malformed JSON and invalid payloads", async () => {
    const malformedReq = new NextRequest("http://localhost:3000/api/tutor", {
      method: "POST",
      body: "{not valid json",
    });
    const malformedRes = await POST(malformedReq);
    const malformedData = await malformedRes.json();
    expect(malformedRes.status).toBe(400);
    expect(malformedData.error).toBe("Malformed JSON request body.");

    const invalidReq = new NextRequest("http://localhost:3000/api/tutor", {
      method: "POST",
      body: JSON.stringify({ action: "submit" }),
    });
    const invalidRes = await POST(invalidReq);
    const invalidData = await invalidRes.json();
    expect(invalidRes.status).toBe(400);
    expect(invalidData.error).toBe("Invalid request payload.");
    expect(invalidData.details).toBeDefined();
  });

  it("falls back cleanly when Gemini provider exceeds timeout budget", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    const state = createInitialRunState();

    const result = await evaluateWithGemini(
      "It checks 3, 8, 12, 17, 23, 31 one by one",
      state,
      1
    );

    expect(result.fallbackUsed).toBe(true);
    expect(result.aiOutput.classification).toBe("incorrect");
    vi.unstubAllEnvs();
  });
});
