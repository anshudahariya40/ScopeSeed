import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type {
  WorkingIdentity,
  WorkspacePreferences,
} from "../types/preferences";

interface PreferencesContextValue {
  preferences: WorkspacePreferences;
  setRole: (role: WorkingIdentity) => void;
  setDisplayName: (displayName: string) => void;
  completeOnboarding: () => void;
  resetPreferences: () => void;
  setAccessibilityPreference: (
    preference:
      | "reducedMotion"
      | "readingSize"
      | "clearFocus"
      | "comfortableTouch",
    value: boolean | WorkspacePreferences["readingSize"],
  ) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function readPreferences(): WorkspacePreferences {
  try {
    const saved = sessionStorage.getItem("briefready-workspace-preferences");
    if (saved) {
      const value = JSON.parse(saved) as Partial<WorkspacePreferences>;
      const allowedRoles: WorkingIdentity[] = [
        "freelancer",
        "developer",
        "agency",
        "client",
        "general",
      ];
      if (
        typeof value.role === "string" &&
        allowedRoles.includes(value.role as WorkingIdentity)
      ) {
        return {
          role: value.role as WorkingIdentity,
          displayName:
            typeof value.displayName === "string"
              ? value.displayName.slice(0, 40)
              : "",
          onboardingCompleted: value.onboardingCompleted === true,
          reducedMotion: value.reducedMotion === true,
          readingSize:
            value.readingSize === "large" || value.readingSize === "larger"
              ? value.readingSize
              : "comfortable",
          clearFocus: value.clearFocus === true,
          comfortableTouch: value.comfortableTouch === true,
        };
      }
    }
  } catch {
    /* Session state remains available in React even without storage. */
  }
  return {
    role: "general",
    displayName: "",
    onboardingCompleted: false,
    reducedMotion: false,
    readingSize: "comfortable",
    clearFocus: false,
    comfortableTouch: false,
  };
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] =
    useState<WorkspacePreferences>(readPreferences);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.reducedMotion =
      preferences.reducedMotion ? "true" : "false";
    root.dataset.readingSize = preferences.readingSize;
    root.dataset.clearFocus = preferences.clearFocus ? "true" : "false";
    root.dataset.comfortableTouch = preferences.comfortableTouch
      ? "true"
      : "false";
  }, [preferences]);

  const update = (next: WorkspacePreferences) => {
    setPreferences(next);
    try {
      sessionStorage.setItem(
        "briefready-workspace-preferences",
        JSON.stringify(next),
      );
    } catch {
      /* Session state remains usable without storage. */
    }
  };

  const value: PreferencesContextValue = {
    preferences,
    setRole: (role) => update({ ...preferences, role }),
    setDisplayName: (displayName) =>
      update({ ...preferences, displayName: displayName.slice(0, 40) }),
    completeOnboarding: () =>
      update({ ...preferences, onboardingCompleted: true }),
    resetPreferences: () =>
      update({
        role: "general",
        displayName: "",
        onboardingCompleted: true,
        reducedMotion: false,
        readingSize: "comfortable",
        clearFocus: false,
        comfortableTouch: false,
      }),
    setAccessibilityPreference: (preference, value) =>
      update({ ...preferences, [preference]: value }),
  };

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

// Kept beside its provider to keep shared preference access in one place.
// eslint-disable-next-line react-refresh/only-export-components
export function useWorkspacePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("PreferencesProvider is required");
  return context;
}
