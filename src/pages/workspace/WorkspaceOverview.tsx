import { Link } from "react-router-dom";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  Check,
  CircleDashed,
  FileText,
  FolderPlus,
  Sparkles,
} from "lucide-react";
import { useWorkspacePreferences } from "../../context/PreferencesContext";
import { useProject } from "../../context/ProjectContext";
import {
  generalIdentity,
  workingIdentityByRole,
} from "../../data/workingIdentities";
import type { WorkingIdentity } from "../../types/preferences";

export function WorkspaceOverview() {
  const { preferences } = useWorkspacePreferences();
  const { project } = useProject();
  const roleConfig =
    preferences.role === "general"
      ? generalIdentity
      : workingIdentityByRole.get(preferences.role as WorkingIdentity) ??
        generalIdentity;
  const welcomeName = preferences.displayName.trim();
  const stageIndex = {
    request: 0,
    requirements: 1,
    brief: 2,
    review: 3,
  };
  const accentStyle = {
    "--workspace-accent": roleConfig.accent,
  } as CSSProperties;

  const shortcuts =
    preferences.role === "developer"
      ? [
          { label: "Analyze a request", href: "/workspace/analyze" },
          { label: "Review source evidence", href: "/workspace/requirements" },
        ]
      : preferences.role === "freelancer"
        ? [
            { label: "Clarify project scope", href: "/workspace/analyze" },
            { label: "Prepare client questions", href: "/workspace/questions" },
          ]
        : preferences.role === "agency"
          ? [
              { label: "Review deliverables", href: "/workspace/deliverables" },
              { label: "Set approval criteria", href: "/workspace/brief" },
            ]
          : preferences.role === "client"
            ? [
                { label: "Explain a project", href: "/workspace/analyze" },
                { label: "Understand open decisions", href: "/workspace/requirements" },
              ]
            : [
                { label: "Start a project", href: "/workspace/new" },
                { label: "Explore examples", href: "/examples" },
              ];

  return (
    <div className="workspace-overview" style={accentStyle}>
      <section className="workspace-welcome" aria-labelledby="workspace-title">
        <div>
          <span className="workspace-eyebrow">
            {welcomeName
              ? `Welcome, ${welcomeName}`
              : "Welcome to BriefReady"}
          </span>
          <h1 id="workspace-title">Make your next project clear.</h1>
          <p>Start with a client message. Build with better understanding.</p>
        </div>
        <Link className="workspace-new-button" to="/workspace/new">
          <FolderPlus size={19} aria-hidden="true" />
          New Project
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>

      <div className="workspace-guidance">
        <Sparkles size={17} aria-hidden="true" />
        <p>{roleConfig.guidance}</p>
      </div>

      <section className="workspace-grid" aria-label="Workspace overview">
        <article className="workspace-panel current-project">
          <div className="workspace-panel-heading">
            <div>
              <span className="workspace-section-label">Current project</span>
              <h2>{project ? project.title : "No active project."}</h2>
            </div>
            {project ? (
              <span className="project-review-status">{project.reviewStatus}</span>
            ) : null}
          </div>
          {project ? (
            <>
              <p className="project-state">
                Workflow stage: <strong>{project.workflowStage}</strong>
              </p>
              <dl className="project-counts">
                <div>
                  <dt>Confirmed</dt>
                  <dd>{project.confirmedCount}</dd>
                </div>
                <div>
                  <dt>Unclear</dt>
                  <dd>{project.unclearCount}</dd>
                </div>
                <div>
                  <dt>Missing</dt>
                  <dd>{project.missingCount}</dd>
                </div>
              </dl>
              <Link className="workspace-text-action" to="/workspace/analyze">
                Continue Project
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </>
          ) : (
            <>
              <p>Start a new project or explore an example.</p>
              <div className="workspace-inline-actions">
                <Link className="workspace-secondary-action" to="/workspace/new">
                  Start a project
                </Link>
                <Link className="workspace-text-action" to="/examples">
                  Try an Example
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </>
          )}
        </article>

        <article className="workspace-panel workflow-panel">
          <span className="workspace-section-label">Project workflow</span>
          <h2>From message to shared direction</h2>
          <ol className="project-workflow">
            {[
              ["Request", "Paste", "/workspace/analyze"],
              ["Requirements", "Review", "/workspace/requirements"],
              ["Brief", "Create", "/workspace/brief"],
              ["Review", "Copy", "/workspace/review"],
            ].map(([label, action, href], index) => (
              <li
                key={label}
                className={
                  project && index === stageIndex[project.workflowStage]
                    ? "workflow-active"
                    : "workflow-available"
                }
              >
                <Link to={href}>
                  <span className="workflow-icon" aria-hidden="true">
                    {project ? (
                      <Check size={15} />
                    ) : (
                      <CircleDashed size={15} />
                    )}
                  </span>
                  <span>
                    <strong>{label}</strong>
                    <small>{action}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </article>

        <article className="workspace-panel recommended-panel">
          <span className="workspace-section-label">Recommended actions</span>
          <h2>Next useful step</h2>
          <div className="workspace-shortcuts">
            {shortcuts.map((shortcut) => (
              <Link key={shortcut.label} to={shortcut.href}>
                <span>{shortcut.label}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </article>

        <article className="workspace-panel example-panel">
          <div className="example-icon" aria-hidden="true">
            <FileText size={21} />
          </div>
          <div>
            <span className="workspace-section-label">Example request</span>
            <h2>See how a brief starts to take shape.</h2>
            <p>Explore predefined requests and sample outputs.</p>
          </div>
          <Link className="workspace-text-action" to="/examples">
            Try an Example
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </article>
      </section>
    </div>
  );
}
