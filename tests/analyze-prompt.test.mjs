import test from "node:test";
import assert from "node:assert/strict";
import { analyzePrompt } from "../src/shared/utils/analyzePrompt.ts";

test("homepage analysis request forwards the exact prompt and clarification answers", async () => {
  const prompt = "Build a portfolio website.";
  const clarificationAnswers = [
    {
      answer_id: "answer-1",
      question_id: "portfolio-content",
      question: "Who supplies the portfolio content?",
      text: "I will provide the content.",
    },
  ];
  const analysis = {
    original_request: prompt,
    goal: "Create a portfolio website brief.",
    readiness: "ready",
    counts: { confirmed: 1, unclear: 0, missing: 0 },
    confirmed: [
      {
        id: "portfolio-website",
        title: "Build a portfolio website",
        detail: "The requested deliverable is a portfolio website.",
        evidence: [
          {
            source: "request",
            quote: "Build a portfolio website.",
            occurrence: 1,
          },
        ],
      },
    ],
    unclear: [],
    missing: [],
    questions: [],
    brief: [],
    deliverables: [],
    developer_defaults: [],
  };
  const originalFetch = globalThis.fetch;
  let requestUrl;
  let requestBody;
  globalThis.fetch = async (url, options) => {
    requestUrl = url;
    requestBody = JSON.parse(options.body);
    return {
      ok: true,
      json: async () => ({ analysis }),
    };
  };

  try {
    const result = await analyzePrompt(prompt, clarificationAnswers);
    assert.equal(requestUrl, "/api/analyze");
    assert.equal(requestBody.text, prompt);
    assert.deepEqual(requestBody.clarificationAnswers, clarificationAnswers);
    assert.deepEqual(result, analysis);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
