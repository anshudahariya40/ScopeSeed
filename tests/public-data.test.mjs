import test from "node:test";
import assert from "node:assert/strict";
import { projectExamples } from "../src/shared/data/projectExamples.ts";
import {
  searchHelp,
  helpContent,
  helpTopics,
} from "../src/features/public/data/helpContent.ts";

test("all non-missing findings have exact source evidence, missing findings never fabricate it", () => {
  assert.equal(projectExamples.length, 4);
  const expectedCounts = [
    [3, 4, 5],
    [2, 2, 3],
    [2, 2, 3],
    [3, 1, 3],
  ];
  projectExamples.forEach((project, index) => {
    assert.equal(
      new Set(project.findings.map((item) => item.id)).size,
      project.findings.length,
    );
    assert.deepEqual(
      ["confirmed", "unclear", "missing"].map(
        (status) =>
          project.findings.filter((item) => item.status === status).length,
      ),
      expectedCounts[index],
    );
    for (const item of project.findings) {
      if (item.status === "missing")
        assert.equal(item.quote, null, `${project.id}: ${item.id}`);
      else
        assert.ok(
          item.quote && project.request.includes(item.quote),
          `${project.id}: ${item.id} must quote the original request`,
        );
      assert.ok(item.question.trim().length > 0);
    }
  });
});
test("blog exclusion remains separate from deliverable requirements", () => {
  const excluded = projectExamples[0].findings.filter((item) => item.exclusion);
  assert.deepEqual(
    excluded.map((item) => item.id),
    ["blog"],
  );
  assert.equal(excluded[0].status, "confirmed");
});
test("FAQ search handles whitespace, case, multiple terms, topic filters and no matches", () => {
  assert.equal(searchHelp("   ", "All topics").length, helpContent.length);
  assert.ok(
    searchHelp("  PAYMENT provider  ", "All topics").some(
      (article) => article.id === "confirmed",
    ),
  );
  assert.ok(
    searchHelp("", "Privacy").every((article) => article.topic === "Privacy"),
  );
  assert.deepEqual(searchHelp("zzzz-no-such-topic", "All topics"), []);
  assert.deepEqual(searchHelp("clipboard", "Understanding requirements"), []);
  for (const topic of helpTopics) assert.ok(searchHelp("", topic).length > 0);
  assert.equal(
    new Set(helpContent.map((item) => item.id)).size,
    helpContent.length,
  );
});
