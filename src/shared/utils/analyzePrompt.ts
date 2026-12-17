import {
  isPromptAnalysis,
  type ClarificationAnswer,
  type PromptAnalysis,
} from "./promptReport.ts";

export async function analyzePrompt(
  text: string,
  clarificationAnswers: ClarificationAnswer[] = [],
): Promise<PromptAnalysis> {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, clarificationAnswers }),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The analysis server returned an unreadable response.");
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "Gemini analysis failed. Please try again.";
    throw new Error(message);
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("analysis" in payload) ||
    !isPromptAnalysis(payload.analysis, clarificationAnswers)
  ) {
    throw new Error("Gemini returned an invalid report. Please try again.");
  }

  const analysis = payload.analysis;
  if (analysis.original_request !== text) {
    throw new Error(
      "Gemini did not preserve the original request exactly. Please retry.",
    );
  }

  return analysis;
}
