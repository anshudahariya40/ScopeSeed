import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type {
  WorkingIdentity,
  WorkspacePreferences,
} from "../types/preferences";
import { authAvailable, getAuthSession, type AuthUser } from "../utils/auth";

interface PreferencesContextValue {
  canSwitchRole: boolean;
  identityStatus: "ready" | "loading" | "error";
  refreshIdentity: () => Promise<void>;
  preferences: WorkspacePreferences;
  setRole: (role: WorkingIdentity) => void;
  setDisplayName: (displayName: string) => void;
  completeOnboarding: () => void;
  resetPreferences: () => void;
  setAccessibilityPreference: (
    preference:
      "reducedMotion" | "readingSize" | "clearFocus" | "comfortableTouch",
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

export function PreferencesProvider({
  children,
  isolated = false,
  initialRole = "general",
  onSampleRoleChange,
}: {
  children: ReactNode;
  isolated?: boolean;
  initialRole?: WorkingIdentity;
  onSampleRoleChange?: (role: WorkingIdentity) => void;
}) {
  const [session, setSession] = useState<AuthUser | null>(null);
  const [identityStatus, setIdentityStatus] = useState<
    "ready" | "loading" | "error"
  >(!isolated && authAvailable ? "loading" : "ready");
  const refreshIdentity = useCallback(async () => {
    if (isolated || !authAvailable) return;
    try {
      const user = await getAuthSession();
      setSession(user);
      setIdentityStatus("ready");
    } catch {
      setIdentityStatus("error");
    }
  }, [isolated]);
  useEffect(() => {
    if (isolated || !authAvailable) return;
    let active = true;
    getAuthSession()
      .then((user) => {
        if (active) {
          setSession(user);
          setIdentityStatus("ready");
        }
      })
      .catch(() => {
        if (active) setIdentityStatus("error");
      });
    return () => {
      active = false;
    };
  }, [isolated]);
  const [preferences, setPreferences] = useState<WorkspacePreferences>(() =>
    isolated
      ? {
          role: initialRole,
          displayName: "",
          onboardingCompleted: true,
          reducedMotion: false,
          readingSize: "comfortable",
          clearFocus: false,
          comfortableTouch: false,
        }
      : readPreferences(),
  );

  useEffect(() => {
    if (isolated) return;
    const root = document.documentElement;
    root.dataset.reducedMotion = preferences.reducedMotion ? "true" : "false";
    root.dataset.readingSize = preferences.readingSize;
    root.dataset.clearFocus = preferences.clearFocus ? "true" : "false";
    root.dataset.comfortableTouch = preferences.comfortableTouch
      ? "true"
      : "false";
  }, [preferences, isolated]);

  const update = (next: WorkspacePreferences) => {
    setPreferences(next);
    if (isolated) return;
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
    canSwitchRole: isolated,
    identityStatus,
    refreshIdentity,
    preferences: {
      ...preferences,
      role:
        session?.role ??
        (identityStatus !== "ready" ? "general" : preferences.role),
    },
    setRole: (role) => {
      if (isolated && onSampleRoleChange) {
        onSampleRoleChange(role);
        return;
      }
      if (!session && identityStatus === "ready")
        update({ ...preferences, role });
    },
    setDisplayName: (displayName) =>
      update({ ...preferences, displayName: displayName.slice(0, 40) }),
    completeOnboarding: () =>
      update({ ...preferences, onboardingCompleted: true }),
    resetPreferences: () =>
      update({
        role: isolated ? initialRole : (session?.role ?? preferences.role),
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
