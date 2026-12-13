import test from "node:test";
import assert from "node:assert/strict";
import {
  createEmptyPromptAnalysis,
  findHighlightRanges,
  isPromptAnalysis,
} from "../src/utils/promptReport.ts";

test("category highlights use exact 1-based occurrences from the request", () => {
  const text = "Build a booking website. Build a booking website. ASAP.";
  const highlights = [
    {
      text: "Build a booking website.",
      occurrence: 1,
      category: "confirmed",
      card_id: "deliverable",
    },
    {
      text: "Build a booking website.",
      occurrence: 2,
      category: "confirmed",
      card_id: "deliverable",
    },
    {
      text: "ASAP",
      occurrence: 1,
      category: "unclear",
      card_id: "deadline",
    },
  ];

  assert.deepEqual(findHighlightRanges(text, highlights, "confirmed"), [
    { start: 0, end: 24, category: "confirmed" },
    { start: 25, end: 49, category: "confirmed" },
  ]);
  assert.deepEqual(findHighlightRanges(text, highlights, "unclear"), [
    { start: 50, end: 54, category: "unclear" },
  ]);
});

test("overlapping evidence phrases merge into one visual highlight", () => {
  const highlights = [
    {
      text: "Ship by June",
      occurrence: 1,
      category: "confirmed",
      card_id: "delivery",
    },
    {
      text: "by June",
      occurrence: 1,
      category: "confirmed",
      card_id: "delivery",
    },
  ];

  assert.deepEqual(
    findHighlightRanges("Ship by June.", highlights, "confirmed"),
    [{ start: 0, end: 12, category: "confirmed" }],
  );
});

test("missing category has no source highlights and explains absent input", () => {
  assert.deepEqual(findHighlightRanges("Build a website.", [], "confirmed"), []);
  const analysis = createEmptyPromptAnalysis("");
  assert.equal(analysis.readiness, "needs_clarification");
  assert.equal(analysis.counts.missing, 1);
  assert.deepEqual(analysis.highlights, []);
  assert.ok(isPromptAnalysis(analysis));
});
