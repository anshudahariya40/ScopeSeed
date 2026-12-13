export type WorkingIdentity =
  | "freelancer"
  | "developer"
  | "agency"
  | "client"
  | "general";

export interface WorkspacePreferences {
  role: WorkingIdentity;
  displayName: string;
  onboardingCompleted: boolean;
  reducedMotion: boolean;
  readingSize: "comfortable" | "large" | "larger";
  clearFocus: boolean;
  comfortableTouch: boolean;
}

export type WorkspaceCapability =
  | "editOwnRequest"
  | "editProfessionalBrief"
  | "editProfessionalDeliverables"
  | "createClarificationQuestions"
  | "answerClarificationQuestions"
  | "recordProjectQuestion"
  | "requestScopeChange"
  | "reviewScopeChange"
  | "copyProfessionalPackage"
  | "copyClientSummary";
