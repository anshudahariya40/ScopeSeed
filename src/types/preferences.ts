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
