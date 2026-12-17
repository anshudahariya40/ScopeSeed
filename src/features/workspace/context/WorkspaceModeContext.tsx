import { clearSampleWorkspace, sampleKeyFor } from "../utils/clientWorkspace";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ProjectProvider } from "../../../shared/context/ProjectContext";
import { PreferencesProvider } from "../../../shared/context/PreferencesContext";
import { WorkspaceLayout } from "../layouts/WorkspaceLayout";
import { projectExamples } from "../../../shared/data/projectExamples";
import { onboardingRole } from "../../../shared/utils/auth";
import type { WorkingIdentity } from "../../../shared/types/preferences";

type Mode = { kind: "demo" | "preview"; role: WorkingIdentity } | null;
const key = "scopeseed-workspace-mode";
function readMode(): Mode {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (
      saved?.kind === "demo" ||
      (import.meta.env.DEV && saved?.kind === "preview")
    )
      return { kind: saved.kind, role: onboardingRole(saved.role) };
  } catch {
    /* Optional tab state. */
  }
  return null;
}
const ModeContext = createContext<{
  mode: Mode;
  setMode: (mode: Mode) => void;
} | null>(null);
export function WorkspaceModeProvider({ children }: { children: ReactNode }) {
  const [mode, update] = useState<Mode>(readMode);
  const setMode = (next: Mode) => {
    if (next?.kind === "preview" && !import.meta.env.DEV) return;
    if (!next) clearSampleWorkspace();
    update(next);
    try {
      if (next) sessionStorage.setItem(key, JSON.stringify(next));
      else sessionStorage.removeItem(key);
    } catch {
      /* Memory-only fallback. */
    }
  };
  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      {children}
    </ModeContext.Provider>
  );
}
// eslint-disable-next-line react-refresh/only-export-components
export function useWorkspaceMode() {
  const context = useContext(ModeContext);
  if (!context) throw new Error("WorkspaceModeProvider is required");
  return context;
}
export function WorkspaceBoundary() {
  const { mode, setMode } = useWorkspaceMode();
  const [revision, setRevision] = useState(0);
  const navigate = useNavigate();
  if (!mode) return <WorkspaceLayout />;
  const sampleStorageKey = sampleKeyFor(mode.kind, mode.role);
  return (
    <PreferencesProvider
      key={`${mode.kind}-${mode.role}-${revision}`}
      isolated
      initialRole={mode.role}
      onSampleRoleChange={(role) => {
        setMode({ ...mode, role: onboardingRole(role) });
        navigate("/workspace");
      }}
    >
      <ProjectProvider
        initialExample={projectExamples[0]}
        sampleStorageKey={sampleStorageKey}
      >
        <WorkspaceLayout
          banner={
            <div
              className="workspace-mode-banner"
              role="region"
              aria-label="Sample workspace controls"
            >
              <strong>
                {mode.kind === "demo"
                  ? "Demo Mode · sample data only"
                  : "Development preview: sample data only"}
              </strong>
              <span>
                Edits are separate from your real project. No analysis API
                calls.
              </span>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Reset this sample project? Your real project and other demo group will not change.",
                    )
                  ) {
                    clearSampleWorkspace(sampleStorageKey);
                    setRevision((value) => value + 1);
                    navigate("/workspace");
                  }
                }}
              >
                Reset {mode.kind === "demo" ? "Demo" : "Preview"}
              </button>
              <Link
                to={
                  mode.kind === "demo"
                    ? `/login?role=${mode.role}#demo-access`
                    : "/preview"
                }
                onClick={() => setMode(null)}
              >
                Exit {mode.kind === "demo" ? "Demo" : "Preview"}
              </Link>
              {mode.kind === "demo" && (
                <Link
                  to={`/register?role=${mode.role}`}
                  onClick={() => setMode(null)}
                >
                  Create Account
                </Link>
              )}
            </div>
          }
        />
      </ProjectProvider>
    </PreferencesProvider>
  );
}
