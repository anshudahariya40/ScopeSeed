type RecordValue = Record<string, unknown>;
const record = (value: unknown): value is RecordValue =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");
const fields = (value: unknown, names: string[]): value is RecordValue =>
  record(value) && names.every((name) => typeof value[name] === "string");
const list = (value: unknown, check: (item: unknown) => boolean) =>
  Array.isArray(value) && value.every(check);
const draft = (value: unknown) =>
  fields(value, ["title", "description", "deadline", "budget", "references"]);
const nullable = (value: unknown, check: (item: unknown) => boolean) =>
  value === null || check(value);

// Validate browser-owned sample state before any workspace calls string/array methods.
// Real project state and server responses do not pass through this validator.
export function isUsableSampleSnapshot(value: unknown): boolean {
  if (!record(value) || value.version !== 1) return false;
  const client = value.clientWorkspace;
  if (
    !record(client) ||
    !draft(client.draft) ||
    !nullable(client.submitted, draft) ||
    !["connected", "answersSubmitted", "scopeConfirmed"].every(
      (key) => typeof client[key] === "boolean",
    ) ||
    (client.questionDrafts !== undefined &&
      (!record(client.questionDrafts) ||
        !Object.values(client.questionDrafts).every(
          (v) => typeof v === "string",
        )))
  )
    return false;
  if (
    !fields(value.requestDetails, ["title", "clientName", "clientEmail"]) ||
    !strings(value.requestDetails.references) ||
    typeof value.draftRequest !== "string" ||
    !strings(value.reviewedFindingIds) ||
    !strings(value.humanReviewItems) ||
    !["pending", "accepted", "declined", "clarification"].includes(
      String(value.demoRequestStatus),
    )
  )
    return false;
  if (
    !nullable(value.project, (p) =>
      fields(p, ["title", "originalRequest", "workflowStage", "reviewStatus"]),
    ) ||
    !nullable(
      value.briefDraft,
      (b) =>
        fields(b, ["projectTitle", "originalProjectTitle", "basedOnRequest"]) &&
        list(b.sections, (s) =>
          fields(s, ["id", "title", "text", "originalText", "origin"]),
        ),
    )
  )
    return false;
  if (
    !nullable(
      value.analysisResult,
      (a) =>
        fields(a, ["id", "title", "summary", "request", "category"]) &&
        list(
          a.findings,
          (f) =>
            fields(f, ["id", "title", "status", "explanation", "question"]) &&
            ["confirmed", "unclear", "missing"].includes(String(f.status)) &&
            (f.quote === null || typeof f.quote === "string") &&
            (f.evidence === undefined ||
              list(
                f.evidence,
                (e) =>
                  fields(e, ["source", "quote"]) &&
                  typeof e.occurrence === "number",
              )),
        ),
    )
  )
    return false;
  return (
    list(
      value.clientQuestions,
      (q) =>
        fields(q, [
          "id",
          "wording",
          "originalWording",
          "priority",
          "category",
          "explanation",
          "origin",
          "response",
          "resolution",
        ]) &&
        typeof q.active === "boolean" &&
        (q.options === undefined || strings(q.options)),
    ) &&
    list(
      value.deliverables,
      (d) =>
        fields(d, [
          "id",
          "title",
          "description",
          "originalTitle",
          "originalDescription",
          "origin",
        ]) &&
        typeof d.active === "boolean" &&
        typeof d.checked === "boolean" &&
        (d.acceptanceCriteria === undefined ||
          list(
            d.acceptanceCriteria,
            (c) =>
              fields(c, ["check", "status"]) &&
              strings(c.finding_ids) &&
              strings(c.question_ids),
          )),
    ) &&
    list(value.changeRequests, (c) =>
      fields(c, ["id", "description", "reason", "timing", "status", "origin"]),
    )
  );
}
