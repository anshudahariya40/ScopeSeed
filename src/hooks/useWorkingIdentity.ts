import { useWorkspacePreferences } from "../context/PreferencesContext";
import { adaptiveWorkspace } from "../config/adaptiveWorkspace";
import type { WorkspaceCapability } from "../types/preferences";

export function useWorkingIdentity() {
  const { preferences, setRole } = useWorkspacePreferences();
  return {
    role: preferences.role,
    displayName: preferences.displayName,
    config: adaptiveWorkspace[preferences.role],
    setRole,
    can: (capability: WorkspaceCapability) =>
      adaptiveWorkspace[preferences.role].capabilities.includes(capability),
  };
}
