import test from "node:test";
import assert from "node:assert/strict";
import { isUsableSampleSnapshot } from "../src/shared/utils/sampleSnapshot.ts";
import { projectExamples } from "../src/shared/data/projectExamples.ts";
import { extractPdfText } from "../src/shared/utils/extractPdfText.ts";
import { extractDocxText } from "../src/shared/utils/extractDocxText.ts";

test("sample recovery accepts intact state and rejects malformed nested values", () => {
  const saved = {
    version: 1,
    clientWorkspace: {
      connected: false,
      draft: {
        title: "",
        description: "",
        deadline: "",
        budget: "",
        references: "",
      },
      submitted: null,
      answersSubmitted: false,
      scopeConfirmed: false,
    },
    requestDetails: {
      title: "",
      clientName: "",
      clientEmail: "",
      references: [],
    },
    draftRequest: "",
    reviewedFindingIds: [],
    humanReviewItems: [],
    demoRequestStatus: "pending",
    project: null,
    briefDraft: null,
    analysisResult: projectExamples[0],
    clientQuestions: [],
    deliverables: [],
    changeRequests: [],
  };
  assert.equal(isUsableSampleSnapshot(saved), true);
  for (const value of [
    null,
    {},
    { ...saved, clientQuestions: [null] },
    { ...saved, reviewedFindingIds: 1 },
    {
      ...saved,
      clientWorkspace: { ...saved.clientWorkspace, questionDrafts: { q1: 12 } },
    },
    {
      ...saved,
      analysisResult: { ...saved.analysisResult, findings: [{ id: "broken" }] },
    },
  ]) {
    assert.equal(isUsableSampleSnapshot(value), false);
  }
});

test("oversized documents are rejected before parsing or loading parser dependencies", async () => {
  const file = {
    size: 10 * 1024 * 1024 + 1,
    arrayBuffer: () => {
      throw new Error("Must not read");
    },
  };
  await assert.rejects(extractPdfText(file), /under 10 MB/);
  await assert.rejects(extractDocxText(file), /under 10 MB/);
});
