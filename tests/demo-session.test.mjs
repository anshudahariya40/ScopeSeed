import test from "node:test";
import assert from "node:assert/strict";
import {
  sampleKeyFor,
  clearSampleWorkspace,
} from "../src/features/workspace/utils/clientWorkspace.ts";

test("professional demos share one namespace, separate from Individual and previews", () => {
  const professional = sampleKeyFor("demo", "freelancer");
  assert.equal(sampleKeyFor("demo", "client"), professional);
  assert.equal(sampleKeyFor("demo", "developer"), professional);
  assert.notEqual(sampleKeyFor("demo", "general"), professional);
  assert.notEqual(sampleKeyFor("preview", "freelancer"), professional);
});

test("reset clears only its sample group; exit never removes guest or real state", () => {
  const original = Object.getOwnPropertyDescriptor(
    globalThis,
    "sessionStorage",
  );
  const professional = sampleKeyFor("demo", "client");
  const personal = sampleKeyFor("demo", "general");
  const values = new Map([
    [professional, "sample"],
    [personal, "personal"],
    ["real-draft", "keep"],
    ["scopeseed-guest-analysis-v1", "keep"],
  ]);
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: { removeItem: (key) => values.delete(key) },
  });
  try {
    clearSampleWorkspace(professional);
    assert.equal(values.has(professional), false);
    assert.equal(values.get(personal), "personal");
    clearSampleWorkspace();
    assert.deepEqual(
      [...values.keys()],
      ["real-draft", "scopeseed-guest-analysis-v1"],
    );
  } finally {
    if (original) Object.defineProperty(globalThis, "sessionStorage", original);
    else delete globalThis.sessionStorage;
  }
});
