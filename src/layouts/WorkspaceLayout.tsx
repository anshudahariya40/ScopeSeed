import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Monitor,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { Logo } from "../components/shared";
import { useTheme } from "../context/ThemeContext";
import { useProject } from "../context/ProjectContext";
import {
  mobileDestinations,
  workspaceNavigation,
} from "../config/workspaceNavigation";
import { useWorkingIdentity } from "../hooks/useWorkingIdentity";
import type { CSSProperties } from "react";
import { BRAND } from "../config/brand";
import "../styles/workspace.css";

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

export function WorkspaceLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreDialog = useRef<HTMLDialogElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { appearance, setAppearance } = useTheme();
  const { project } = useProject();
  const { role, config, setRole } = useWorkingIdentity();
  const roleStyle = {
    "--role-accent": config.accent,
    "--role-accent-soft": config.accentSoft,
    "--role-surface": config.accentSurface,
    "--role-highlight": config.accentHighlight,
  } as CSSProperties;

  useEffect(() => {
    document.title = `${titles[location.pathname] ?? "Workspace"} | ${BRAND.name}`;
  }, [location.pathname]);

  useEffect(() => {
    if (moreOpen) moreDialog.current?.showModal();
    else if (moreDialog.current?.open) moreDialog.current.close();
  }, [moreOpen]);

  function closeMore() {
    setMoreOpen(false);
    requestAnimationFrame(() => moreButton.current?.focus());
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
        <nav className="workspace-nav" aria-label="Workspace">
          {workspaceNavigation.map((group) => (
            <div className="workspace-nav-group" key={group.label}>
              <span className="workspace-nav-label">{group.label}</span>
              {group.items.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  end={item.href === "/workspace"}
                  className={({ isActive }) =>
                    isActive ? "workspace-nav-link active" : "workspace-nav-link"
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  <span>{config.navigationLabels[item.href] ?? item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="workspace-content">
        <header className="workspace-topbar">
          <div className="workspace-page-context">
            <span>{titles[location.pathname] ?? "Workspace"}</span>
            {project ? <strong>{project.title}</strong> : null}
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
            <label className="workspace-role-switcher">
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
                <option value="general">General</option>
              </select>
            </label>
            <Link className="workspace-return" to="/">
              Return to Website
            </Link>
          </div>
        </header>
        <main id="workspace-main" className="workspace-main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>

      <nav className="mobile-task-dock" aria-label="Mobile workspace navigation">
        {mobileDestinations.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            end={item.href === "/workspace"}
            className={({ isActive }) =>
              isActive ? "mobile-dock-item active" : "mobile-dock-item"
            }
          >
            <item.icon size={20} strokeWidth={1.8} aria-hidden="true" />
            <span>
              {role === "client"
                ? item.href === "/workspace"
                  ? "Overview"
                  : item.href === "/workspace/analyze"
                    ? "My Request"
                    : item.href === "/workspace/brief"
                      ? "Summary"
                      : item.href === "/workspace/deliverables"
                        ? "Deliverables"
                        : item.label
                : item.label}
            </span>
          </NavLink>
        ))}
        <button
          ref={moreButton}
          className={moreOpen ? "mobile-dock-item active" : "mobile-dock-item"}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen(true)}
        >
          <Ellipsis size={20} aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      <dialog
        ref={moreDialog}
        className="mobile-more-dialog"
        aria-labelledby="mobile-more-title"
        onCancel={(event) => {
          event.preventDefault();
          closeMore();
        }}
        onClose={() => setMoreOpen(false)}
      >
        <div className="mobile-more-sheet">
          <div className="mobile-more-heading">
            <h2 id="mobile-more-title">More</h2>
            <button
              type="button"
              aria-label="Close More menu"
              onClick={closeMore}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="More workspace destinations">
            <Link
              to="/workspace/requirements"
              onClick={closeMore}
            >
              Review Requirements
            </Link>
            <Link to="/workspace/questions" onClick={closeMore}>
              Client Questions
            </Link>
            <Link to="/workspace/review" onClick={closeMore}>
              Review and Copy
            </Link>
            <Link to="/workspace/settings" onClick={closeMore}>
              Settings
            </Link>
            <Link to="/examples" onClick={closeMore}>
              Examples
            </Link>
            <Link to="/help" onClick={closeMore}>
              Help and Privacy
            </Link>
            <button type="button" onClick={() => navigate("/")}>
              Return to Website
            </button>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
