import type { ClientQuestion } from "../../../shared/types/project.ts";
import type { ClarificationAnswer } from "../../../shared/utils/promptReport.ts";

// Keep original answer IDs so evidence remains traceable when answers are edited.
export function workspaceAnswers(
  existing: ClarificationAnswer[],
  questions: ClientQuestion[],
): ClarificationAnswer[] {
  const answers = new Map(
    existing.map((answer) => [answer.question_id, { ...answer }]),
  );
  for (const question of questions) {
    if (!question.active) continue;
    const recorded = existing.find(
      (answer) => `recorded-${answer.answer_id}` === question.id,
    );
    const key = recorded?.question_id ?? question.id;
    if (!question.response.trim()) {
      if (recorded) answers.delete(key);
      continue;
    }
    answers.set(key, {
      answer_id:
        recorded?.answer_id ??
        answers.get(key)?.answer_id ??
        `workspace-${question.id}`,
      question_id: key,
      question: question.wording,
      text: question.response,
    });
  }
  return [...answers.values()];
}
