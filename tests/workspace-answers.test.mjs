import test from "node:test";
import assert from "node:assert/strict";
import { workspaceAnswers } from "../src/features/workspace/utils/workspaceAnswers.ts";

test("workspace answers preserve source IDs and exact response text when reanalyzing", () => {
  const original = [
    {
      answer_id: "answer-1",
      question_id: "q1",
      question: "Deadline?",
      text: "June",
    },
  ];
  const result = workspaceAnswers(original, [
    {
      id: "recorded-answer-1",
      wording: "Deadline?",
      response: " July 3 ",
      active: true,
    },
    { id: "q2", wording: "Pages?", response: "Home and Contact", active: true },
    {
      id: "q3",
      wording: "Ignored?",
      response: "Do not include",
      active: false,
    },
  ]);
  assert.deepEqual(result, [
    {
      answer_id: "answer-1",
      question_id: "q1",
      question: "Deadline?",
      text: " July 3 ",
    },
    {
      answer_id: "workspace-q2",
      question_id: "q2",
      question: "Pages?",
      text: "Home and Contact",
    },
  ]);
  assert.equal(original[0].text, "June");
});
test("cleared recorded answers are not resubmitted and repeated edits keep one answer", () => {
  const original = [
    {
      answer_id: "answer-1",
      question_id: "q1",
      question: "Deadline?",
      text: "June",
    },
  ];
  assert.deepEqual(
    workspaceAnswers(original, [
      { id: "recorded-answer-1", response: " ", active: true },
    ]),
    [],
  );
  const question = {
    id: "q2",
    wording: "Pages?",
    response: "Home",
    active: true,
  };
  const first = workspaceAnswers([], [question]);
  assert.deepEqual(
    workspaceAnswers(first, [{ ...question, response: "Home and Contact" }]),
    [{ ...first[0], text: "Home and Contact" }],
  );
});
