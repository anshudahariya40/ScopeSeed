import type { Finding } from "../../../shared/data/projectExamples";
import type { PromptAnalysis } from "../../../shared/utils/promptReport";
import type { ClientQuestion } from "../../../shared/types/project";

export function hasCondition(
  finding: Finding,
  analysis: PromptAnalysis | null,
) {
  return (
    Boolean(
      analysis?.questions.some(
        (q) => q.condition && q.finding_ids.includes(finding.id),
      ),
    ) ||
    /\b(if|unless|only when|optional|optionally|depending on)\b/i.test(
      finding.quote ?? "",
    )
  );
}

export function implementationReadiness(
  findings: Finding[],
  questions: ClientQuestion[],
  analysis: PromptAnalysis | null,
) {
  if (!findings.length) return "No scope available";
  if (
    findings.some(
      (f) =>
        !f.exclusion && (f.status !== "confirmed" || hasCondition(f, analysis)),
    ) ||
    questions.some((q) => q.active && q.resolution !== "resolved")
  )
    return "Decisions remain open";
  if (analysis?.readiness === "needs_answers")
    return "Analysis requires answers";
  if (analysis?.readiness === "ready_with_defaults")
    return "Review suggested defaults";
  return analysis?.readiness === "ready"
    ? "Analysis ready · human review required"
    : "Review required · no analysis readiness supplied";
}

export function formatDeveloperInputs(analysis: PromptAnalysis | null) {
  return [
    "ANALYSIS READINESS",
    analysis?.readiness ?? "Not supplied for this sample",
    "TECHNICAL INPUTS — source analysis, not later agreement",
    ...(analysis?.brief
      .filter((b) =>
        /constraint|integrat|dependenc|prerequis|technical|platform|hosting|security|performance/i.test(
          b.label,
        ),
      )
      .map(
        (b) =>
          `${b.label}: ${b.value}\nLinked findings: ${b.finding_ids.join(", ") || "None"}; open questions: ${b.question_ids.join(", ") || "None"}`,
      ) ?? []),
    "DEVELOPER DEFAULTS — AI suggestions, not confirmed requirements",
    ...(analysis?.developer_defaults.length
      ? analysis.developer_defaults.map((d) => `${d.decision}: ${d.default}`)
      : ["No defaults supplied."]),
  ].join("\n\n");
}
