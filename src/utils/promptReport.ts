export type Evidence =
  | { source: "request"; quote: string }
  | { source: "context"; detail: string };

export type ConfirmedFinding = {
  id: string;
  title: string;
  detail: string;
  evidence: Evidence[];
};

export type QuestionFinding = {
  id: string;
  title: string;
  explanation: string;
  question: string;
  priority: "high" | "medium" | "low";
};

export type UnclearFinding = QuestionFinding & {
  evidence: Evidence[];
};

export type AnalysisHighlight = {
  text: string;
  occurrence: number;
  category: "confirmed" | "unclear";
  card_id: string;
};

export type PromptAnalysis = {
  original_request: string;
  intent_summary: string;
  counts: {
    confirmed: number;
    unclear: number;
    missing: number;
  };
  confirmed: ConfirmedFinding[];
  unclear: UnclearFinding[];
  missing: QuestionFinding[];
  highlights: AnalysisHighlight[];
  assumptions: string[];
  readiness: "ready" | "ready_with_assumptions" | "needs_clarification";
};

export type EvidenceRange = {
  start: number;
  end: number;
  category: "confirmed" | "unclear";
};

export function isPromptAnalysis(value: unknown): value is PromptAnalysis {
  if (
    !isRecord(value) ||
    typeof value.original_request !== "string" ||
    typeof value.intent_summary !== "string" ||
    !isRecord(value.counts) ||
    !Array.isArray(value.confirmed) ||
    !Array.isArray(value.unclear) ||
    !Array.isArray(value.missing) ||
    !Array.isArray(value.highlights) ||
    !Array.isArray(value.assumptions) ||
    typeof value.readiness !== "string" ||
    !["ready", "ready_with_assumptions", "needs_clarification"].includes(value.readiness)
  ) {
    return false;
  }

  if (
    !value.confirmed.every(isConfirmedFinding) ||
    !value.unclear.every(isUnclearFinding) ||
    !value.missing.every(isQuestionFinding) ||
    !value.assumptions.every((item) => typeof item === "string")
  ) {
    return false;
  }

  const countsMatch =
    value.counts.confirmed === value.confirmed.length &&
    value.counts.unclear === value.unclear.length &&
    value.counts.missing === value.missing.length;
  const cardCategories = new Map<string, string>();
  for (const [category, findings] of [
    ["confirmed", value.confirmed],
    ["unclear", value.unclear],
    ["missing", value.missing],
  ] as const) {
    for (const finding of findings) {
      if (cardCategories.has(finding.id)) return false;
      cardCategories.set(finding.id, category);
    }
  }

  return (
    countsMatch &&
    value.highlights.every(
      (highlight) =>
        isAnalysisHighlight(highlight) &&
        cardCategories.get(highlight.card_id) === highlight.category,
    )
  );
}

export function createEmptyPromptAnalysis(
  originalRequest: string,
): PromptAnalysis {
  return {
    original_request: originalRequest,
    intent_summary:
      "There is no prompt text to analyze; links are stored as references and were not fetched.",
    counts: { confirmed: 0, unclear: 0, missing: 1 },
    confirmed: [],
    unclear: [],
    missing: [
      {
        id: "prompt-text",
        title: "Prompt text is missing",
        explanation:
          "The submitted links are references only, so their page contents are unavailable for analysis.",
        question: "Can you paste the prompt text or upload a text-based PDF or DOCX?",
        priority: "high",
      },
    ],
    highlights: [],
    assumptions: [],
    readiness: "needs_clarification",
  };
}

export function findHighlightRanges(
  text: string,
  highlights: AnalysisHighlight[],
  category: "confirmed" | "unclear",
): EvidenceRange[] {
  const ranges: EvidenceRange[] = [];

  for (const highlight of highlights) {
    if (highlight.category !== category) continue;

    let searchFrom = 0;
    let start = -1;
    for (let occurrence = 0; occurrence < highlight.occurrence; occurrence += 1) {
      start = text.indexOf(highlight.text, searchFrom);
      if (start === -1) break;
      searchFrom = start + highlight.text.length;
    }

    if (start !== -1) {
      ranges.push({
        start,
        end: start + highlight.text.length,
        category,
      });
    }
  }

  ranges.sort((left, right) => left.start - right.start || right.end - left.end);

  return ranges.reduce<EvidenceRange[]>((merged, range) => {
    const previous = merged.at(-1);
    if (previous && range.start <= previous.end) {
      previous.end = Math.max(previous.end, range.end);
    } else {
      merged.push({ ...range });
    }
    return merged;
  }, []);
}

function isConfirmedFinding(value: unknown): value is ConfirmedFinding {
  return (
    isRecord(value) &&
    isFindingIdentity(value) &&
    typeof value.detail === "string" &&
    Array.isArray(value.evidence) &&
    value.evidence.every(isEvidence)
  );
}

function isUnclearFinding(value: unknown): value is UnclearFinding {
  return (
    isQuestionFinding(value) &&
    "evidence" in value &&
    Array.isArray(value.evidence) &&
    value.evidence.every(isEvidence)
  );
}

function isQuestionFinding(value: unknown): value is QuestionFinding {
  return (
    isRecord(value) &&
    isFindingIdentity(value) &&
    typeof value.explanation === "string" &&
    typeof value.question === "string" &&
    ["high", "medium", "low"].includes(value.priority)
  );
}

function isFindingIdentity(
  value: Record<string, unknown>,
): value is Record<string, string> {
  return (
    typeof value.id === "string" &&
    typeof value.title === "string"
  );
}

function isEvidence(value: unknown): value is Evidence {
  return (
    isRecord(value) &&
    ((value.source === "request" && typeof value.quote === "string") ||
      (value.source === "context" && typeof value.detail === "string"))
  );
}

function isAnalysisHighlight(value: unknown): value is AnalysisHighlight {
  return (
    isRecord(value) &&
    typeof value.text === "string" &&
    typeof value.occurrence === "number" &&
    Number.isInteger(value.occurrence) &&
    value.occurrence > 0 &&
    (value.category === "confirmed" || value.category === "unclear") &&
    typeof value.card_id === "string"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
