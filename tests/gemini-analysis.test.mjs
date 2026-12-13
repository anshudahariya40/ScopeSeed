import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzePromptWithGemini,
  GEMINI_MODEL,
  analysisOutputSchema,
  validatePromptAnalysis,
} from "../server/analysis.mjs";

const input = "Please build a booking website. Ship by June, ideally ASAP.";
const modelAnalysis = {
  original_request: input,
  intent_summary:
    "The user wants a booking website delivered by a preferred June date.",
  counts: { confirmed: 1, unclear: 1, missing: 1 },
  confirmed: [
    {
      id: "booking-site",
      title: "Build a booking website",
      detail: "The requested deliverable is a booking website.",
      evidence: [
        { source: "request", quote: "Please build a booking website." },
      ],
    },
  ],
  unclear: [
    {
      id: "delivery-date",
      title: "Delivery timing",
      explanation: "June is not a precise date and ASAP is subjective.",
      question: "What exact delivery date should be used?",
      priority: "high",
      evidence: [
        { source: "request", quote: "Ship by June, ideally ASAP." },
      ],
    },
  ],
  missing: [
    {
      id: "project-budget",
      title: "Budget",
      explanation: "No budget or cost constraint is provided.",
      question: "What budget should be used for planning?",
      priority: "medium",
    },
  ],
  highlights: [
    {
      text: "build a booking website",
      occurrence: 1,
      category: "confirmed",
      card_id: "booking-site",
    },
    {
      text: "ASAP",
      occurrence: 1,
      category: "unclear",
      card_id: "delivery-date",
    },
  ],
  assumptions: [],
  readiness: "needs_clarification",
};

test("Gemini analysis matches the requested schema and preserves the request", () => {
  assert.deepEqual(validatePromptAnalysis(modelAnalysis, input), modelAnalysis);
});

test("analysis rejects a changed original request or unsupported evidence", () => {
  const changedRequest = structuredClone(modelAnalysis);
  changedRequest.original_request = "A paraphrase.";
  assert.throws(
    () => validatePromptAnalysis(changedRequest, input),
    /invalid analysis/u,
  );

  const inventedEvidence = structuredClone(modelAnalysis);
  inventedEvidence.confirmed[0].evidence[0].quote = "Build an app.";
  assert.throws(
    () => validatePromptAnalysis(inventedEvidence, input),
    /does not match/u,
  );
});

test("analysis rejects incorrect counts and invalid highlight occurrences", () => {
  const wrongCounts = structuredClone(modelAnalysis);
  wrongCounts.counts.missing = 2;
  assert.throws(
    () => validatePromptAnalysis(wrongCounts, input),
    /incorrect analysis counts/u,
  );

  const invalidHighlight = structuredClone(modelAnalysis);
  invalidHighlight.highlights[0].occurrence = 2;
  assert.throws(
    () => validatePromptAnalysis(invalidHighlight, input),
    /highlight that does not match/u,
  );
});

test("Gemini receives the analyst prompt and returns structured JSON", async () => {
  let requestUrl;
  let requestOptions;
  const analysis = await analyzePromptWithGemini(input, {
    apiKey: "test-key-not-a-secret",
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return {
        ok: true,
        json: async () => ({
          steps: [
            {
              type: "model_output",
              content: [{ type: "text", text: JSON.stringify(modelAnalysis) }],
            },
          ],
        }),
      };
    },
  });

  const request = JSON.parse(requestOptions.body);
  assert.equal(
    requestUrl,
    "https://generativelanguage.googleapis.com/v1beta/interactions",
  );
  assert.equal(
    requestOptions.headers["x-goog-api-key"],
    "test-key-not-a-secret",
  );
  assert.equal(requestOptions.headers["api-revision"], "2026-05-20");
  assert.equal(request.model, GEMINI_MODEL);
  assert.equal(request.response_format.mime_type, "application/json");
  assert.deepEqual(request.response_format.schema, analysisOutputSchema);
  assert.equal(request.generation_config.thinking_level, "high");
  assert.match(request.system_instruction, /You are a prompt and intent analyst/u);
  assert.match(request.system_instruction, /Return only valid JSON in this structure/u);
  assert.match(request.input, /No earlier conversation history/u);
  assert.ok(request.input.includes(input));
  assert.deepEqual(analysis, modelAnalysis);
});

test("analysis fails clearly when the API key is missing", async () => {
  await assert.rejects(
    analyzePromptWithGemini(input, { apiKey: "" }),
    /GEMINI_API_KEY/u,
  );
});

test("provider request errors include safe details but redact the API key", async () => {
  await assert.rejects(
    analyzePromptWithGemini(input, {
      apiKey: "test-secret-key",
      fetchImpl: async () => ({
        ok: false,
        status: 400,
        json: async () => ({
          error: {
            message: "Invalid schema; key test-secret-key and AQ.sensitive-value",
          },
        }),
      }),
    }),
    (error) => {
      assert.match(error.message, /Invalid schema/u);
      assert.doesNotMatch(error.message, /test-secret-key|AQ\.sensitive-value/u);
      return true;
    },
  );
});
