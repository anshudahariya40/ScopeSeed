import type { Finding } from "../data/projectExamples";

export type EvidenceVerification =
  | { state: "verified"; indices: number[] }
  | { state: "ambiguous"; indices: number[] }
  | { state: "mismatch"; indices: [] }
  | { state: "unavailable"; indices: [] }
  | { state: "not-expected"; indices: [] };

export function verifyEvidence(
  request: string,
  finding: Finding,
): EvidenceVerification {
  if (finding.status === "missing" || finding.quote === null) {
    return { state: "not-expected", indices: [] };
  }

  if (!finding.quote) {
    return { state: "unavailable", indices: [] };
  }

  request = finding.evidenceSource ?? request;
  const indices: number[] = [];
  let position = request.indexOf(finding.quote);
  while (position >= 0) {
    indices.push(position);
    position = request.indexOf(finding.quote, position + finding.quote.length);
  }

  if (indices.length === 0) {
    return { state: "mismatch", indices: [] };
  }
  const occurrence = finding.evidence?.[0]?.occurrence;
  if (occurrence)
    return indices[occurrence - 1] === undefined
      ? { state: "mismatch", indices: [] }
      : { state: "verified", indices: [indices[occurrence - 1]] };
  if (indices.length > 1) {
    return { state: "ambiguous", indices };
  }
  return { state: "verified", indices };
}
