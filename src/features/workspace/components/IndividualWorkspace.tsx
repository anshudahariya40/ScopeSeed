import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useProject } from "../../../shared/context/ProjectContext";
import "../styles/individual.css";

export function IndividualWorkspace({ children }: { children: ReactNode }) {
  const page = useLocation().pathname.split("/")[2] ?? "";
  const {
    project,
    analysisResult,
    sourceAnalysis,
    clarificationAnswers,
    requestDetails,
    clientQuestions,
    deliverables,
    isSample,
  } = useProject();
  const pending = clientQuestions.filter(
    (q) => q.active && q.resolution !== "resolved",
  ).length;
  const items = deliverables.filter((d) => d.active);
  const checked = items.filter((d) => d.checked).length;
  const allowed = [
    "",
    "new",
    "analyze",
    "requirements",
    "questions",
    "brief",
    "deliverables",
    "review",
    "settings",
  ];
  return (
    <div className="individual-workspace">
      {!allowed.includes(page) ? (
        <section className="individual-current">
          <h1>Your personal workspace</h1>
          <p>This view does not use collaboration or assignment controls.</p>
          <Link to="/workspace">Return to Overview</Link>
        </section>
      ) : !analysisResult &&
        [
          "requirements",
          "questions",
          "brief",
          "deliverables",
          "review",
        ].includes(page) ? (
        <section className="individual-current">
          <h1>
            {project
              ? "No findings for this request yet"
              : "Start with something to clarify"}
          </h1>
          <p>
            {isSample
              ? "The shared sample request was changed. Reset the demo to explore its prepared findings."
              : "Analyze your own text to create requirements, questions, a brief and a checklist. No sample results have been loaded."}
          </p>
          <Link className="workspace-secondary-action" to="/workspace/analyze">
            New Analysis
          </Link>
        </section>
      ) : page ? (
        children
      ) : (
        <>
          <header className="client-heading">
            <div>
              <h1>What would you like to clarify?</h1>
            </div>
            <Link className="workspace-new-button" to="/workspace/analyze">
              New analysis
            </Link>
          </header>
          <section className="individual-current">
            <h2>
              {project ? "Your current request" : "A little context is enough"}
            </h2>
            {project ? (
              <>
                <h3>{project.title}</h3>
                <p>
                  {pending} clarification{pending === 1 ? "" : "s"} still open.
                  Recorded answers do not automatically confirm requirements.
                </p>
                {items.length > 0 && (
                  <>
                    <label htmlFor="personal-checklist">
                      {checked} of {items.length} checklist items checked
                    </label>
                    <progress
                      id="personal-checklist"
                      value={checked}
                      max={items.length}
                    />
                  </>
                )}
                <div className="individual-actions">
                  <Link
                    className="workspace-secondary-action"
                    to="/workspace/requirements"
                  >
                    Continue Review
                  </Link>
                  {!isSample && sourceAnalysis && (
                    <Link
                      className="workspace-secondary-action"
                      to="/report"
                      state={{
                        requestText: sourceAnalysis.original_request,
                        references: requestDetails.references,
                        sourceFileName: null,
                        clarificationAnswers,
                        analysis: sourceAnalysis,
                      }}
                    >
                      Open existing report
                    </Link>
                  )}
                </div>
              </>
            ) : (
              <p>
                Start an analysis with an idea, a note, or a rough requirement.
                You can also load an existing example without submitting it
                automatically.
              </p>
            )}
            <p>
              {isSample
                ? "Sample edits stay in this tab across refreshes until you reset or exit. No analysis API calls are made."
                : "Your work stays available while navigating this tab. Copy it before reloading or closing; saved request history is not connected."}
            </p>
          </section>
        </>
      )}
    </div>
  );
}
