export const demoFreelancer = { code: "DEMO-FREELANCER", name: "Sample freelancer", description: "ScopeSeed demonstration workspace" };

export interface ClientRequestDraft {
  title: string;
  description: string;
  deadline: string;
  budget: string;
  references: string;
}

export interface ClientWorkspaceState {
  connected: boolean;
  draft: ClientRequestDraft;
  submitted: ClientRequestDraft | null;
  answersSubmitted: boolean;
  scopeConfirmed: boolean;
  questionDrafts?: Record<string, string>;
}

export function validateClientRequest(draft: ClientRequestDraft): string {
  if (!draft.description.trim()) return "Tell us a little about your idea. A sentence is enough to start.";
  if (draft.description.length > 50000) return "Keep your description under 50,000 characters.";
  if (draft.references.split("\n").some(value => {
    if (!value.trim()) return false;
    try { return !["https:", "http:"].includes(new URL(value.trim()).protocol); } catch { return true; }
  })) return "Use a complete http:// or https:// address for each reference, one per line.";
  return "";
}

export const sampleWorkspaceKey = "scopeseed-sample-project-v1";
export function clearSampleWorkspace() {
  try { sessionStorage.removeItem(sampleWorkspaceKey); } catch { /* Optional tab storage. */ }
}
