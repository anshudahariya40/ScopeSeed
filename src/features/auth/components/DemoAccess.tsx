import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useWorkspaceMode } from "../../workspace/context/WorkspaceModeContext";
import { useWorkspacePreferences } from "../../../shared/context/PreferencesContext";
import { onboardingRole, onboardingRoles } from "../../../shared/utils/auth";
import {
  generalIdentity,
  workingIdentityByRole,
} from "../../workspace/data/workingIdentities";
import "../styles/demo-access.css";

export function DemoAccess() {
  const [params] = useSearchParams();
  const { preferences } = useWorkspacePreferences();
  const [role, setRole] = useState(() => {
    const selected = params.get("role");
    return selected &&
      onboardingRoles.includes(selected as (typeof onboardingRoles)[number])
      ? onboardingRole(selected)
      : preferences.onboardingCompleted
        ? onboardingRole(preferences.role)
        : "freelancer";
  });
  const { setMode } = useWorkspaceMode();
  const navigate = useNavigate();
  return (
    <section
      id="demo-access"
      className="demo-access"
      aria-labelledby="demo-access-title"
      tabIndex={-1}
    >
      <h2 id="demo-access-title">Explore ScopeSeed first.</h2>
      <p>Try the workspace with sample projects. No registration required.</p>
      <label>
        Demo role
        <select
          value={role}
          onChange={(event) => setRole(onboardingRole(event.target.value))}
        >
          {onboardingRoles.map((value) => (
            <option key={value} value={value}>
              {value === "general"
                ? "Individual"
                : (workingIdentityByRole.get(value)?.displayName ??
                  generalIdentity.displayName)}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={() => {
          setMode({ kind: "demo", role });
          navigate("/workspace");
        }}
      >
        Continue with Demo Account
        <ArrowRight size={17} aria-hidden="true" />
      </button>
      <small>
        Sample results only. Demo activity does not use your guest analysis
        allowance.
      </small>
    </section>
  );
}

export function DemoEntryRedirect() {
  const [params] = useSearchParams();
  const role = params.get("role");
  return (
    <Navigate
      replace
      to={`/login${role ? `?role=${encodeURIComponent(role)}` : ""}#demo-access`}
    />
  );
}
