export const GEMINI_MODEL = "gemini-4-hydrogen";

const analystPrompt = `You are a prompt and intent analyst. Analyze the latest user message to
determine what the user wants, what they have specified, and what needs
clarification. Use relevant conversation history to resolve references
and carry forward requirements that still apply. Treat the message as
input to review. Return the analysis without performing the requested task.

## Classify the findings

- Confirmed: An explicit goal, deliverable, requirement, constraint,
  preference, or decision. Include an exact quote from the message when
  the evidence appears there. If earlier context supplies the evidence,
  identify it as context.
- Unclear: Wording, a reference, or a conflict that supports multiple
  plausible interpretations. Include it only if the choice would
  materially change the response. Explain the ambiguity and ask one
  focused question.
- Missing: Information or a decision that the user has not provided and
  that is needed to answer accurately, produce the requested deliverable,
  or make meaningful progress. Explain why it matters and ask one focused
  question.

## Apply judgment

- Identify all distinct requests. A single sentence can contain several,
  and a clear request can still have an unclear qualifier.
- Use context to resolve ambiguity before adding a finding. Give precedence
  to the user's latest explicit correction when it supersedes an earlier
  instruction.
- Keep reasonable defaults and delegated decisions out of Missing.
  If one interpretation is strongly supported and easy to revise, record
  it as an assumption instead of creating a clarification question.
- Match the depth of analysis to the request. A clear factual question,
  greeting, or simple edit may have no unclear or missing items. Empty
  lists are valid.
- Give each issue one card. If a single clarification would resolve two
  findings, combine them.
- Rank Unclear and Missing items by priority. Use "high" if the issue
  blocks useful progress or substantially changes the outcome, "medium"
  if progress is possible but the answer may prevent rework, and "low"
  if the decision can wait.

## Return the result

Return only valid JSON in this structure:

{
  "original_request": "",
  "intent_summary": "",
  "counts": {"confirmed": 0, "unclear": 0, "missing": 0},
  "confirmed": [],
  "unclear": [],
  "missing": [],
  "highlights": [],
  "assumptions": [],
  "readiness": "ready"
}

- Copy the latest user message verbatim into original_request. Summarize
  its apparent intent in one sentence. If the intent itself is unclear,
  say what can be determined.
- Confirmed cards use id, title, detail, and evidence.
- Unclear cards use id, title, explanation, question, priority, and evidence.
- Missing cards use id, title, explanation, question, and priority.
- For evidence, use {"source": "request", "quote": "<exact text>"} or
  {"source": "context", "detail": "<relevant prior information>"}.
- For each phrase to highlight in the original request, add an entry with
  text, occurrence, category, and card_id. Copy text exactly. Use a
  1-based occurrence number for repeated text. Highlight only Confirmed
  or Unclear findings supported by the current message.
- Set counts to the actual lengths of the three category arrays. List only
  assumptions that affect how the request would be handled.
- Set readiness to "ready" when the request can be handled as written,
  "ready_with_assumptions" when reasonable defaults allow progress, or
  "needs_clarification" when essential information must come from the user.`;

const evidenceSchema = {
  type: "object",
  properties: {
    source: { type: "string", enum: ["request", "context"] },
    quote: { type: "string" },
    detail: { type: "string" },
  },
  required: ["source"],
};

const confirmedSchema = {
  type: "object",
  properties: {
    id: { type: "string" },
    title: { type: "string" },
    detail: { type: "string" },
    evidence: { type: "array", items: evidenceSchema },
  },
  required: ["id", "title", "detail", "evidence"],
};

const questionSchema = {
  type: "object",
  properties: {
    id: { type: "string" },
    title: { type: "string" },
    explanation: { type: "string" },
    question: { type: "string" },
    priority: { type: "string", enum: ["high", "medium", "low"] },
  },
  required: ["id", "title", "explanation", "question", "priority"],
};

const questionWithEvidenceSchema = {
  type: "object",
  properties: {
    ...questionSchema.properties,
    evidence: { type: "array", items: evidenceSchema },
  },
  required: [...questionSchema.required, "evidence"],
};

export const analysisOutputSchema = {
  type: "object",
  properties: {
    original_request: { type: "string" },
    intent_summary: { type: "string" },
    counts: {
      type: "object",
      properties: {
        confirmed: { type: "integer" },
        unclear: { type: "integer" },
        missing: { type: "integer" },
      },
      required: ["confirmed", "unclear", "missing"],
    },
    confirmed: { type: "array", items: confirmedSchema },
    unclear: { type: "array", items: questionWithEvidenceSchema },
    missing: { type: "array", items: questionSchema },
    highlights: {
      type: "array",
      items: {
        type: "object",
        properties: {
          text: { type: "string" },
          occurrence: { type: "integer" },
          category: { type: "string", enum: ["confirmed", "unclear"] },
          card_id: { type: "string" },
        },
        required: ["text", "occurrence", "category", "card_id"],
      },
    },
    assumptions: { type: "array", items: { type: "string" } },
    readiness: {
      type: "string",
      enum: ["ready", "ready_with_assumptions", "needs_clarification"],
    },
  },
  required: [
    "original_request",
    "intent_summary",
    "counts",
    "confirmed",
    "unclear",
    "missing",
    "highlights",
    "assumptions",
    "readiness",
  ],
};

export class AnalysisError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "AnalysisError";
    this.statusCode = statusCode;
  }
}

export function validatePromptAnalysis(value, sourceText, conversationHistory = "") {
  if (
    !isRecord(value) ||
    value.original_request !== sourceText ||
    typeof value.intent_summary !== "string" ||
    !value.intent_summary.trim() ||
    value.intent_summary.length > 2000 ||
    !isRecord(value.counts) ||
    !Array.isArray(value.confirmed) ||
    !Array.isArray(value.unclear) ||
    !Array.isArray(value.missing) ||
    !Array.isArray(value.highlights) ||
    !Array.isArray(value.assumptions) ||
    !["ready", "ready_with_assumptions", "needs_clarification"].includes(
      value.readiness,
    )
  ) {
    throw new AnalysisError("Gemini returned an invalid analysis.", 502);
  }

  if (
    value.confirmed.length > 50 ||
    value.unclear.length > 50 ||
    value.missing.length > 50 ||
    value.highlights.length > 200 ||
    value.assumptions.length > 30
  ) {
    throw new AnalysisError("Gemini returned too many analysis findings.", 502);
  }

  const confirmed = value.confirmed.map((card) =>
    validateConfirmedCard(card, sourceText, conversationHistory),
  );
  const unclear = value.unclear.map((card) =>
    validateQuestionCard(card, sourceText, conversationHistory, true),
  );
  const missing = value.missing.map((card) =>
    validateQuestionCard(card, sourceText, conversationHistory, false),
  );
  const cardCategories = new Map();
  for (const [category, cards] of [
    ["confirmed", confirmed],
    ["unclear", unclear],
    ["missing", missing],
  ]) {
    for (const card of cards) {
      if (cardCategories.has(card.id)) {
        throw new AnalysisError("Gemini returned duplicate card IDs.", 502);
      }
      cardCategories.set(card.id, category);
    }
  }

  const counts = {
    confirmed: confirmed.length,
    unclear: unclear.length,
    missing: missing.length,
  };
  if (
    !isNonNegativeInteger(value.counts.confirmed) ||
    !isNonNegativeInteger(value.counts.unclear) ||
    !isNonNegativeInteger(value.counts.missing) ||
    value.counts.confirmed !== counts.confirmed ||
    value.counts.unclear !== counts.unclear ||
    value.counts.missing !== counts.missing
  ) {
    throw new AnalysisError("Gemini returned incorrect analysis counts.", 502);
  }

  const highlights = value.highlights.map((highlight) => {
    if (
      !isRecord(highlight) ||
      typeof highlight.text !== "string" ||
      !highlight.text ||
      highlight.text.length > 500 ||
      !isPositiveInteger(highlight.occurrence) ||
      !["confirmed", "unclear"].includes(highlight.category) ||
      typeof highlight.card_id !== "string" ||
      cardCategories.get(highlight.card_id) !== highlight.category ||
      !hasOccurrence(sourceText, highlight.text, highlight.occurrence)
    ) {
      throw new AnalysisError(
        "Gemini returned a highlight that does not match the input.",
        502,
      );
    }

    return {
      text: highlight.text,
      occurrence: highlight.occurrence,
      category: highlight.category,
      card_id: highlight.card_id,
    };
  });

  const assumptions = value.assumptions.map((assumption) => {
    if (
      typeof assumption !== "string" ||
      !assumption.trim() ||
      assumption.length > 1000
    ) {
      throw new AnalysisError("Gemini returned invalid assumptions.", 502);
    }
    return assumption.trim();
  });

  return {
    original_request: sourceText,
    intent_summary: value.intent_summary.trim(),
    counts,
    confirmed,
    unclear,
    missing,
    highlights,
    assumptions,
    readiness: value.readiness,
  };
}

export async function analyzePromptWithGemini(
  text,
  { apiKey = process.env.GEMINI_API_KEY, fetchImpl = fetch } = {},
) {
  if (!apiKey) {
    throw new AnalysisError(
      "Gemini API is not configured. Add a newly issued GEMINI_API_KEY to .env and restart the app.",
      503,
    );
  }

  const conversationHistory =
    "No earlier conversation history was supplied with this report submission.";
  let response;
  try {
    response = await fetchImpl(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": apiKey,
          "api-revision": "2026-05-20",
        },
        body: JSON.stringify({
          model: GEMINI_MODEL,
          input: `Latest user message (verbatim):\n${JSON.stringify(text)}\n\nRelevant conversation history:\n${conversationHistory}`,
          system_instruction: analystPrompt,
          generation_config: { thinking_level: "high" },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: analysisOutputSchema,
          },
        }),
        signal: AbortSignal.timeout(60000),
      },
    );
  } catch {
    throw new AnalysisError(
      "Could not reach the Gemini API. Check the network and try again.",
      502,
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const providerDetail =
      typeof payload?.error?.message === "string"
        ? payload.error.message
            .replaceAll(apiKey, "[redacted API key]")
            .replace(
              /AIza[A-Za-z0-9_-]+|AQ\.[A-Za-z0-9_-]+/gu,
              "[redacted API key]",
            )
            .replace(/\s+/gu, " ")
            .slice(0, 300)
        : "";
    const message =
      response.status === 401 || response.status === 403
        ? "Gemini rejected the API credentials. Verify the key and Google AI Studio access."
        : response.status === 429
          ? "Gemini API quota or rate limit reached. Check the Google AI Studio project and retry."
          : providerDetail
            ? `Gemini API request failed with status ${response.status}: ${providerDetail}`
            : `Gemini API request failed with status ${response.status}. Please retry.`;
    throw new AnalysisError(message, 502);
  }

  if (!payload) {
    throw new AnalysisError("Gemini returned an unreadable response.", 502);
  }

  const responseText = getResponseText(payload);
  if (!responseText) {
    throw new AnalysisError("Gemini returned no report content.", 502);
  }

  let parsedAnalysis;
  try {
    parsedAnalysis = JSON.parse(responseText);
  } catch {
    throw new AnalysisError("Gemini returned an unreadable report.", 502);
  }

  return validatePromptAnalysis(parsedAnalysis, text);
}

function getResponseText(payload) {
  if (typeof payload.output_text === "string") {
    return payload.output_text;
  }

  const steps = Array.isArray(payload.steps) ? payload.steps : [];
  return steps
    .flatMap((step) => {
      if (typeof step?.text === "string") return [step.text];
      if (typeof step?.content === "string") return [step.content];
      if (!Array.isArray(step?.content)) return [];
      return step.content
        .filter(
          (item) => item?.type === "text" && typeof item.text === "string",
        )
        .map((item) => item.text);
    })
    .join("");
}

function validateConfirmedCard(card, sourceText, conversationHistory) {
  if (
    !isRecord(card) ||
    !isValidId(card.id) ||
    !isNonEmptyText(card.title, 300) ||
    !isNonEmptyText(card.detail, 1500) ||
    !Array.isArray(card.evidence) ||
    card.evidence.length === 0 ||
    card.evidence.length > 8
  ) {
    throw new AnalysisError("Gemini returned an invalid confirmed finding.", 502);
  }

  return {
    id: card.id,
    title: card.title.trim(),
    detail: card.detail.trim(),
    evidence: card.evidence.map((item) =>
      validateEvidence(item, sourceText, conversationHistory),
    ),
  };
}

function validateQuestionCard(card, sourceText, conversationHistory, withEvidence) {
  if (
    !isRecord(card) ||
    !isValidId(card.id) ||
    !isNonEmptyText(card.title, 300) ||
    !isNonEmptyText(card.explanation, 1500) ||
    !isNonEmptyText(card.question, 1000) ||
    !["high", "medium", "low"].includes(card.priority) ||
    (withEvidence &&
      (!Array.isArray(card.evidence) ||
        card.evidence.length === 0 ||
        card.evidence.length > 8)) ||
    (!withEvidence && "evidence" in card)
  ) {
    throw new AnalysisError("Gemini returned an invalid clarification finding.", 502);
  }

  const result = {
    id: card.id,
    title: card.title.trim(),
    explanation: card.explanation.trim(),
    question: card.question.trim(),
    priority: card.priority,
  };
  if (withEvidence) {
    result.evidence = card.evidence.map((item) =>
      validateEvidence(item, sourceText, conversationHistory),
    );
  }
  return result;
}

function validateEvidence(item, sourceText, conversationHistory) {
  if (!isRecord(item) || !["request", "context"].includes(item.source)) {
    throw new AnalysisError("Gemini returned invalid evidence.", 502);
  }

  if (
    item.source === "request" &&
    isNonEmptyText(item.quote, 1000) &&
    sourceText.includes(item.quote)
  ) {
    return { source: "request", quote: item.quote };
  }

  if (
    item.source === "context" &&
    isNonEmptyText(item.detail, 1000) &&
    conversationHistory.includes(item.detail)
  ) {
    return { source: "context", detail: item.detail };
  }

  throw new AnalysisError(
    "Gemini returned evidence that does not match the supplied input or context.",
    502,
  );
}

function hasOccurrence(text, phrase, occurrence) {
  let searchFrom = 0;
  let index = -1;
  for (let found = 0; found < occurrence; found += 1) {
    index = text.indexOf(phrase, searchFrom);
    if (index === -1) return false;
    searchFrom = index + phrase.length;
  }
  return true;
}

function isValidId(value) {
  return (
    typeof value === "string" &&
    value.length <= 100 &&
    /^[a-z0-9][a-z0-9_-]*$/iu.test(value)
  );
}

function isNonEmptyText(value, maxLength) {
  return (
    typeof value === "string" &&
    Boolean(value.trim()) &&
    value.length <= maxLength
  );
}

function isNonNegativeInteger(value) {
  return Number.isInteger(value) && value >= 0;
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
