import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzePromptWithProviders,
  analyzePromptWithGemini,
  GEMINI_MODEL,
  OPENAI_FALLBACK_MODEL,
  OPENAI_PRIMARY_MODEL,
  validatePromptAnalysis,
} from "../server/analysis.mjs";

const input = "Please build a booking website. Ship by June, ideally ASAP.";
const clarificationAnswers = [
  {
    answer_id: "answer-1",
    question_id: "delivery-year",
    question: "Which year should the June launch date use?",
    text: "Launch on June 15.",
  },
];
const modelAnalysis = {
  original_request: input,
  goal: "Prepare a verifiable brief for a booking website.",
  readiness: "needs_answers",
  counts: { confirmed: 1, unclear: 1, missing: 1 },
  confirmed: [
    {
      id: "booking-site",
      title: "Build a booking website",
      detail: "The requested deliverable is a booking website.",
      evidence: [
        {
          source: "request",
          quote: "Please build a booking website.",
          occurrence: 1,
        },
      ],
    },
  ],
  unclear: [
    {
      id: "delivery-timing",
      title: "Delivery timing",
      detail: "June lacks a year, and ASAP has no measurable target.",
      evidence: [
        { source: "request", quote: "ideally ASAP.", occurrence: 1 },
        {
          source: "answer",
          answer_id: "answer-1",
          quote: "June 15.",
          occurrence: 1,
        },
      ],
      question_ids: ["delivery-year"],
    },
  ],
  missing: [
    {
      id: "project-budget",
      title: "Project budget",
      detail: "A budget is needed to verify the proposed project scope.",
      evidence: [],
      question_ids: ["budget-needed"],
    },
  ],
  questions: [
    {
      id: "delivery-year",
      finding_ids: ["delivery-timing"],
      question: "Which year should the June launch date use?",
      required: true,
      priority: "high",
      options: [],
      condition: null,
    },
    {
      id: "budget-needed",
      finding_ids: ["project-budget"],
      question: "What budget should be used for planning?",
      required: false,
      priority: "medium",
      options: ["Provide a range", "Developer can choose"],
      condition: null,
    },
  ],
  brief: [
    {
      label: "Delivery timing",
      value: "June 15; year is To be confirmed.",
      finding_ids: ["delivery-timing"],
      question_ids: ["delivery-year"],
    },
  ],
  deliverables: [
    {
      title: "Booking website",
      detail: "A website that supports booking.",
      status: "Confirmed",
      finding_ids: ["booking-site"],
      acceptance_criteria: [
        {
          check: "A user can complete a booking.",
          status: "Confirmed",
          finding_ids: ["booking-site"],
          question_ids: [],
        },
      ],
    },
  ],
  developer_defaults: [
    {
      decision: "Implementation details",
      default: "The developer chooses appropriate tools.",
    },
  ],
};

test("analysis validates the build brief, references, and exact source evidence", () => {
  assert.deepEqual(
    validatePromptAnalysis(modelAnalysis, input, clarificationAnswers),
    modelAnalysis,
  );
});

test("analysis rejects changed requests and request or answer evidence not in its source", () => {
  const changedRequest = structuredClone(modelAnalysis);
  changedRequest.original_request = "A paraphrase.";
  assert.throws(
    () => validatePromptAnalysis(changedRequest, input, clarificationAnswers),
    /invalid analysis/u,
  );

  const inventedRequestEvidence = structuredClone(modelAnalysis);
  inventedRequestEvidence.confirmed[0].evidence[0].quote = "Build an app.";
  assert.throws(
    () =>
      validatePromptAnalysis(
        inventedRequestEvidence,
        input,
        clarificationAnswers,
      ),
    /does not match/u,
  );

  const inventedAnswerEvidence = structuredClone(modelAnalysis);
  inventedAnswerEvidence.unclear[0].evidence[1].quote = "June 31.";
  assert.throws(
    () =>
      validatePromptAnalysis(
        inventedAnswerEvidence,
        input,
        clarificationAnswers,
      ),
    /does not match/u,
  );
});

test("analysis rejects incorrect counts, unresolved references, and readiness", () => {
  const wrongCounts = structuredClone(modelAnalysis);
  wrongCounts.counts.missing = 2;
  assert.throws(
    () => validatePromptAnalysis(wrongCounts, input, clarificationAnswers),
    /incorrect analysis counts/u,
  );

  const invalidReference = structuredClone(modelAnalysis);
  invalidReference.brief[0].question_ids = ["unknown-question"];
  assert.throws(
    () => validatePromptAnalysis(invalidReference, input, clarificationAnswers),
    /unknown question/u,
  );

  const invalidReadiness = structuredClone(modelAnalysis);
  invalidReadiness.readiness = "ready";
  assert.throws(
    () => validatePromptAnalysis(invalidReadiness, input, clarificationAnswers),
    /readiness that does not match/u,
  );

  const fabricatedMissingEvidence = structuredClone(modelAnalysis);
  fabricatedMissingEvidence.missing[0].evidence = [
    { source: "request", quote: "Ship by June", occurrence: 1 },
  ];
  assert.throws(
    () =>
      validatePromptAnalysis(
        fabricatedMissingEvidence,
        input,
        clarificationAnswers,
      ),
    /evidence in an invalid category/u,
  );
});

test("Gemini receives the build-brief prompt and both input sources", async () => {
  let requestUrl;
  let requestOptions;
  const analysis = await analyzePromptWithGemini(input, {
    clarificationAnswers,
    apiKey: "test-key-not-a-secret",
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return {
        ok: true,
        json: async () => ({
          outputs: [{ type: "text", text: JSON.stringify(modelAnalysis) }],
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
  assert.equal(GEMINI_MODEL, "gemini-flash-latest");
  assert.equal(request.model, GEMINI_MODEL);
  assert.equal(request.response_format.mime_type, "application/json");
  assert.equal(request.response_format.schema.type, "object");
  assert.equal(request.store, false);
  assert.match(request.system_instruction, /You are ScopeSeed/u);
  assert.match(request.system_instruction, /Return valid JSON only/u);
  assert.ok(!request.system_instruction.includes("{{USER_REQUEST}}"));
  assert.ok(!request.system_instruction.includes("{{CLARIFICATION_ANSWERS}}"));
  assert.deepEqual(JSON.parse(request.input), {
    original_request: input,
    clarification_answers: clarificationAnswers,
  });
  assert.deepEqual(analysis, modelAnalysis);
});

test("Gemini reads report text from Interactions API model-output steps", async () => {
  const analysis = await analyzePromptWithGemini(input, {
    clarificationAnswers,
    apiKey: "test-key-not-a-secret",
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({
        status: "completed",
        steps: [
          {
            type: "model_output",
            content: {
              parts: [{ text: JSON.stringify(modelAnalysis) }],
            },
          },
        ],
      }),
    }),
  });

  assert.deepEqual(analysis, modelAnalysis);
});

test("analysis retries the same prompt with the fallback OpenAI model after a timeout", async () => {
  const requests = [];
  const result = await analyzePromptWithProviders(input, {
    clarificationAnswers,
    openAIApiKey: "test-openai-key",
    geminiApiKey: "test-gemini-key",
    openAITimeoutMs: 100_000,
    fetchImpl: async (url, options) => {
      requests.push({ url, options, body: JSON.parse(options.body) });
      if (requests.length === 1) {
        const error = new Error("The request timed out.");
        error.name = "TimeoutError";
        throw error;
      }
      return {
        ok: true,
        json: async () => ({
          output: [
            {
              type: "message",
              content: [
                { type: "output_text", text: JSON.stringify(modelAnalysis) },
              ],
            },
          ],
        }),
      };
    },
  });

  assert.equal(result.provider, "openai");
  assert.equal(result.model, OPENAI_FALLBACK_MODEL);
  assert.deepEqual(result.analysis, modelAnalysis);
  assert.deepEqual(
    requests.map(({ body }) => body.model),
    [OPENAI_PRIMARY_MODEL, OPENAI_FALLBACK_MODEL],
  );
  assert.ok(
    requests.every(({ url }) => url === "https://api.openai.com/v1/responses"),
  );
  assert.ok(
    requests.every(
      ({ body }) =>
        body.input ===
        JSON.stringify({
          original_request: input,
          clarification_answers: clarificationAnswers,
        }),
    ),
  );
  assert.ok(requests.every(({ body }) => body.store === false));
});

test("analysis falls back to Gemini when both OpenAI models fail", async () => {
  const requestedUrls = [];
  const result = await analyzePromptWithProviders(input, {
    clarificationAnswers,
    openAIApiKey: "test-openai-key",
    geminiApiKey: "test-gemini-key",
    fetchImpl: async (url) => {
      requestedUrls.push(url);
      if (url === "https://api.openai.com/v1/responses") {
        return {
          ok: false,
          status: 503,
          json: async () => ({ error: { message: "Unavailable." } }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          steps: [
            {
              type: "model_output",
              content: { parts: [{ text: JSON.stringify(modelAnalysis) }] },
            },
          ],
        }),
      };
    },
  });

  assert.deepEqual(requestedUrls, [
    "https://api.openai.com/v1/responses",
    "https://api.openai.com/v1/responses",
    "https://generativelanguage.googleapis.com/v1beta/interactions",
  ]);
  assert.deepEqual(result, {
    provider: "gemini",
    model: GEMINI_MODEL,
    analysis: modelAnalysis,
  });
});

test("Gemini retries a transient service overload before returning analysis", async () => {
  let attempts = 0;
  const analysis = await analyzePromptWithGemini(input, {
    clarificationAnswers,
    apiKey: "test-key-not-a-secret",
    fetchImpl: async () => {
      attempts += 1;
      if (attempts === 1) {
        return {
          ok: false,
          status: 503,
          body: { cancel: async () => {} },
        };
      }
      return {
        ok: true,
        json: async () => ({
          outputs: [{ type: "text", text: JSON.stringify(modelAnalysis) }],
        }),
      };
    },
  });

  assert.equal(attempts, 2);
  assert.deepEqual(analysis, modelAnalysis);
});

test("Gemini analysis fails clearly when the API key is missing", async () => {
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
            message:
              "Invalid schema; key test-secret-key and AQ.sensitive-value",
          },
        }),
      }),
    }),
    (error) => {
      assert.match(error.message, /Invalid schema/u);
      assert.doesNotMatch(
        error.message,
        /test-secret-key|AQ\.sensitive-value/u,
      );
      return true;
    },
  );
});

test("Gemini request timeouts return an explicit timeout error", async () => {
  await assert.rejects(
    analyzePromptWithGemini(input, {
      apiKey: "test-key-not-a-secret",
      fetchImpl: async () => {
        const error = new Error("The request timed out.");
        error.name = "TimeoutError";
        throw error;
      },
    }),
    (error) => {
      assert.match(error.message, /timed out after 2 minutes/u);
      assert.equal(error.statusCode, 504);
      return true;
    },
  );
});
