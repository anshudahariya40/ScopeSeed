import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
} from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  UserRound,
  Monitor,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { Logo } from "../components/shared";
import { IndividualWorkspace } from "../components/IndividualWorkspace";
import { DeveloperWorkspace } from "../components/DeveloperWorkspace";
import { ClientWorkspace } from "../components/ClientWorkspace";
import { useTheme } from "../context/ThemeContext";
import { useProject } from "../context/ProjectContext";
import { navigationForRole } from "../config/workspaceNavigation";
import { useWorkspacePreferences } from "../context/PreferencesContext";
import { useWorkingIdentity } from "../hooks/useWorkingIdentity";
import type { CSSProperties, ReactNode } from "react";
import { BRAND } from "../config/brand";
import "../styles/workspace.css";
import "../styles/freelancer.css";

const titles: Record<string, string> = {
  "/workspace": "Workspace Overview",
  "/workspace/new": "New Project",
  "/workspace/analyze": "Analyze Request",
  "/workspace/requirements": "Review Requirements",
  "/workspace/brief": "Project Brief",
  "/workspace/deliverables": "Deliverables",
  "/workspace/questions": "Client Questions",
  "/workspace/review": "Review and Copy",
  "/workspace/settings": "Settings",
  "/workspace/changes": "Change Requests",
};

export function WorkspaceLayout({ banner }: { banner?: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreDialog = useRef<HTMLDialogElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const { appearance, setAppearance } = useTheme();
  const { project, analysisResult, isSample } = useProject();
  const { role, config, setRole } = useWorkingIdentity();
  const { preferences, canSwitchRole, identityStatus, refreshIdentity } = useWorkspacePreferences();
  const groups = navigationForRole(role);
  const pageTitle = groups.flatMap(group => group.items).find(item => item.href === location.pathname)?.label ?? titles[location.pathname] ?? "Workspace";
  const roleName = role === "general" ? "Individual" : role[0].toUpperCase() + role.slice(1);
  const freelancerSteps = [
    ["Request", "analyze"], ["Requirements", "requirements"], ["Questions", "questions"],
    ["Brief", "brief"], ["Deliverables", "deliverables"], ["Review and Copy", "review"],
  ];
  const isFreelancerWork = role === "freelancer" && freelancerSteps.some(([, path]) => location.pathname === `/workspace/${path}`);
  const needsAnalysis = role === "freelancer" && !analysisResult &&
    ["requirements", "questions", "brief", "deliverables", "review", "changes"].some(path => location.pathname === `/workspace/${path}`);
  useEffect(() => {
    void refreshIdentity();
  }, [refreshIdentity]);
  const roleStyle = {
    "--role-accent": config.accent,
    "--role-accent-soft": config.accentSoft,
    "--role-surface": config.accentSurface,
    "--role-highlight": config.accentHighlight,
  } as CSSProperties;

  useEffect(() => {
    document.title = `${pageTitle} | ${BRAND.name}`;
  }, [pageTitle]);

  useEffect(() => {
    if (moreOpen) moreDialog.current?.showModal();
    else if (moreDialog.current?.open) moreDialog.current.close();
    if (!moreOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [moreOpen]);

  useEffect(() => {
    const media = matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (media.matches) setMoreOpen(false); };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  function closeMore(navigating = false) {
    setMoreOpen(false);
    requestAnimationFrame(() => navigating ? document.getElementById("workspace-main")?.focus({ preventScroll: true }) : moreButton.current?.focus());
  }

  function navigation(mobile = false) {
    return <nav className="workspace-nav" aria-label={mobile ? "Mobile workspace" : "Workspace"}>
      {groups.map(group => <div className="workspace-nav-group" key={group.label}>
        <span className="workspace-nav-label">{group.label}</span>
        {group.items.map(item => <NavLink key={item.href} to={item.href} end
          aria-label={item.label} title={item.label}
          onClick={mobile ? () => closeMore(true) : undefined}
          className={({ isActive }) => `workspace-nav-link${isActive ? " active" : ""}`}>
          <item.icon size={18} strokeWidth={1.8} aria-hidden="true" /><span>{item.label}</span>
        </NavLink>)}
      </div>)}
    </nav>;
  }

  function identity() {
    return <div className="workspace-identity"><UserRound size={19} aria-hidden="true" /><div>
      <strong>{preferences.displayName || `${roleName} workspace`}</strong>
      <span>{canSwitchRole ? "Sample workspace" : `${roleName} · Working identity`}</span>
    </div></div>;
  }

  return (
    <div
      className={`workspace-app workspace-role-${role}${collapsed ? " sidebar-collapsed" : ""}`}
      style={roleStyle}
    >
      <a className="skip-link" href="#workspace-main">
        Skip to workspace content
      </a>
      <aside className="workspace-sidebar" aria-label="Application navigation">
        <div className="workspace-brand">
          <Logo />
          <button
            className="sidebar-collapse"
            type="button"
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <ChevronRight size={18} aria-hidden="true" />
            ) : (
              <ChevronLeft size={18} aria-hidden="true" />
            )}
          </button>
        </div>
        {identity()}
        {navigation()}
      </aside>

      <div className="workspace-content">
        <header className="workspace-topbar">
          <button ref={moreButton} className="workspace-menu-button" type="button" aria-label="Open workspace navigation" aria-haspopup="dialog" aria-expanded={moreOpen} aria-controls="workspace-drawer" onClick={() => setMoreOpen(true)}><Menu size={21} aria-hidden="true" /></button>
          <div className="workspace-page-context">
            <span>{pageTitle}</span>
            <strong title={project?.title}>{project?.title ?? "No active project"}</strong>
          </div>
          <div className="workspace-topbar-actions">
            <label className="workspace-appearance">
              <span className="sr-only">Appearance</span>
              {appearance === "light" ? (
                <Sun size={16} aria-hidden="true" />
              ) : appearance === "dark" ? (
                <Moon size={16} aria-hidden="true" />
              ) : (
                <Monitor size={16} aria-hidden="true" />
              )}
              <select
                aria-label="Appearance"
                value={appearance}
                onChange={(event) =>
                  setAppearance(
                    event.target.value as "light" | "dark" | "system",
                  )
                }
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </label>
            {canSwitchRole && <label className="workspace-role-switcher">
              <span className="sr-only">Change working identity</span>
              <select
                aria-label="Change working identity"
                value={role}
                onChange={(event) =>
                  setRole(
                    event.target.value as
                      | "freelancer"
                      | "developer"
                      | "agency"
                      | "client"
                      | "general",
                  )
                }
              >
                <option value="freelancer">Freelancer</option>
                <option value="developer">Developer</option>
                <option value="agency">Agency</option>
                <option value="client">Client</option>
                <option value="general">Individual</option>
              </select>
            </label>}
            <Link className="workspace-profile" to="/workspace/settings" aria-label="Workspace preferences" title="Workspace preferences">
              <UserRound size={19} aria-hidden="true" />
            </Link>
          </div>
        </header>
        {banner}
        {identityStatus === "loading" && <p className="workspace-feedback" role="status">Checking workspace identity…</p>}
        {identityStatus === "error" && <p className="workspace-feedback" role="alert">Your account identity could not be verified. Role controls are unavailable. Reload to retry.</p>}
        <main id="workspace-main" className="workspace-main" tabIndex={-1}>
          {identityStatus === "ready" && <>
            {isFreelancerWork && <nav className="freelancer-workflow" aria-label="Freelancer project workflow">{freelancerSteps.map(([label, path]) => <NavLink key={path} to={`/workspace/${path}`}>{label}</NavLink>)}</nav>}
            {role === "general" ? <IndividualWorkspace><Outlet /></IndividualWorkspace> : role === "developer" ? <DeveloperWorkspace><Outlet /></DeveloperWorkspace> : role === "client" && location.pathname !== "/workspace/settings" ? <ClientWorkspace /> : needsAnalysis ? <section className="freelancer-empty"><h1>{isSample ? "This request is waiting for review" : "Start with your own request"}</h1><p>{isSample ? "Custom demo requests do not receive bundled sample findings. Reset the demo to explore the prepared scope." : "Analyze a client message to create this project's findings and editable documents. No sample results have been loaded."}</p><Link className="workspace-secondary-action" to={isSample ? "/workspace" : "/workspace/analyze"}>{isSample ? "View incoming request" : "Analyze a request"}</Link></section> : <Outlet />}
          </>}
        </main>
      </div>

      <dialog
        ref={moreDialog}
        id="workspace-drawer"
        className="workspace-drawer"
        aria-label="Workspace navigation"
        onClick={event => { if (event.target === event.currentTarget) closeMore(); }}
        onCancel={(event) => {
          event.preventDefault();
          closeMore();
        }}
        onClose={() => setMoreOpen(false)}
      >
        <div className="workspace-drawer-sheet">
          <div className="workspace-drawer-heading">
            <Logo />
            <button
              type="button"
              aria-label="Close workspace navigation"
              onClick={() => closeMore()}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          {identity()}
          {navigation(true)}
        </div>
      </dialog>
    </div>
  );
}
