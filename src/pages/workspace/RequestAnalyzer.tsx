import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Clipboard,
  Eraser,
  FlaskConical,
  FileText,
  RotateCcw,
  X,
} from "lucide-react";
import { projectExamples, type ProjectExample } from "../../data/projectExamples";
import { useProject } from "../../context/ProjectContext";
import { useWorkspacePreferences } from "../../context/PreferencesContext";
import type { WorkingIdentity } from "../../types/preferences";
import { useWorkingIdentity } from "../../hooks/useWorkingIdentity";
import "../../styles/analyzer.css";

const guidanceByRole: Partial<Record<WorkingIdentity, string>> = {
  freelancer:
    "Include the client's requested features, timeline and scope expectations.",
  developer:
    "Include functional requirements, integrations and technical constraints.",
  agency:
    "Include deliverables, responsibilities and approval expectations.",
  client:
    "Describe what you want to build and what you expect from the project.",
  general: "Paste the original client message or project description.",
};

export function RequestAnalyzer() {
  const { config } = useWorkingIdentity();
  const { draftRequest, setDraftRequest, project } = useProject();
  const { preferences } = useWorkspacePreferences();
  const [validation, setValidation] = useState("");
  const [status, setStatus] = useState("");
  const [clipboardStatus, setClipboardStatus] = useState("");
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [pendingExample, setPendingExample] = useState<ProjectExample | null>(
    null,
  );
  const replaceDialog = useRef<HTMLDialogElement>(null);
  const examplesButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pendingExample) replaceDialog.current?.showModal();
  }, [pendingExample]);

  useEffect(() => {
    if (!draftRequest && project) setDraftRequest(project.originalRequest);
  }, [draftRequest, project, setDraftRequest]);

  const characterCount = draftRequest.length;
  const wordCount = draftRequest.trim()
    ? draftRequest.trim().split(/\s+/u).length
    : 0;
  const roleGuidance =
    guidanceByRole[preferences.role] ?? guidanceByRole.general;
  const requestChangedFromProject =
    project !== null && draftRequest !== project.originalRequest;

  function updateRequest(next: string) {
    setDraftRequest(next);
    setValidation("");
    setStatus("");
    setClipboardStatus("");
  }

  async function pasteFromClipboard() {
    setClipboardStatus("");
    try {
      if (!navigator.clipboard?.readText) throw new Error("Unsupported");
      const text = await navigator.clipboard.readText();
      updateRequest(text);
      setClipboardStatus("Request pasted from your clipboard.");
    } catch {
      setClipboardStatus(
        "Clipboard access is unavailable. Paste manually using Ctrl+V, Cmd+V or your device paste menu.",
      );
    }
  }

  function requestExample(example: ProjectExample) {
    setExamplesOpen(false);
    examplesButton.current?.focus();
    if (draftRequest.trim() && draftRequest !== example.request) {
      setPendingExample(example);
      return;
    }
    setDraftRequest(example.request);
    setValidation("");
    setStatus("");
  }

  function closeReplacementDialog() {
    replaceDialog.current?.close();
    setPendingExample(null);
  }

  function confirmExampleReplacement() {
    if (!pendingExample) return;
    setDraftRequest(pendingExample.request);
    setValidation("");
    setStatus("");
    closeReplacementDialog();
  }

  function clearRequest() {
    if (!draftRequest && !project) return;
    setDraftRequest("");
    setValidation("");
    setStatus("");
    setClipboardStatus("Request cleared.");
  }

  function analyzeRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftRequest.trim()) {
      setValidation("Enter a client request before continuing.");
      setStatus("");
      return;
    }
    if (project && project.originalRequest !== draftRequest) {
      setStatus(
        "The edited request is not associated with the existing analysis. Reanalysis is required, but no live engine is connected.",
      );
      return;
    }
    setStatus(
      "Analysis could not start. The browser analysis integration is not connected yet. Your original request is preserved.",
    );
  }

  return (
    <div className="request-analyzer">
      <ol className="analyzer-workflow" aria-label="Project workflow">
        {["Request", "Requirements", "Brief", "Review"].map((stage, index) => (
          <li
            key={stage}
            className={stage === "Request" ? "current" : ""}
            aria-current={stage === "Request" ? "step" : undefined}
          >
            <span>{stage}</span>
            {index < 3 ? <ChevronDown size={14} aria-hidden="true" /> : null}
          </li>
        ))}
      </ol>

      <div className="analyzer-heading">
        <span className="workspace-eyebrow">Request Analyzer</span>
        <h1>Understand before you build.</h1>
        <p>Turn your client's words into clear project requirements.</p>
        <p className="role-page-guidance">{config.pageGuidance.analyze}</p>
      </div>

      <div className="analyzer-layout">
        <form className="request-composer" onSubmit={analyzeRequest} noValidate>
          <div className="composer-label-row">
            <label htmlFor="original-request">Original client request</label>
            {requestChangedFromProject ? (
              <span className="edited-project-note">
                <AlertCircle size={15} aria-hidden="true" />
                Edited after analysis
              </span>
            ) : null}
          </div>
          <p id="request-help" className="request-help">
            Include the original wording so ScopeSeed can identify requirements
            and their source evidence.
          </p>
          <textarea
            id="original-request"
            name="originalRequest"
            value={draftRequest}
            rows={10}
            placeholder="Paste your client's original message, email or project description here..."
            aria-invalid={validation ? "true" : "false"}
            aria-describedby={`request-help request-counts${
              validation ? " request-error" : ""
            }${status ? " analysis-status" : ""}`}
            onChange={(event) => updateRequest(event.target.value)}
          />

          {validation ? (
            <p id="request-error" className="request-validation" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              {validation}
            </p>
          ) : null}

          <div className="composer-toolbar">
            <div className="composer-actions">
              <button type="button" onClick={pasteFromClipboard}>
                <Clipboard size={16} aria-hidden="true" />
                Paste from Clipboard
              </button>
              <button
                ref={examplesButton}
                type="button"
                aria-expanded={examplesOpen}
                aria-controls="example-request-selector"
                onClick={() => setExamplesOpen(!examplesOpen)}
              >
                <FileText size={16} aria-hidden="true" />
                Try an Example
              </button>
              <button
                type="button"
                onClick={clearRequest}
                disabled={!draftRequest}
              >
                <Eraser size={16} aria-hidden="true" />
                Clear
              </button>
            </div>
            <div id="request-counts" className="request-counts">
              <span>{wordCount} words</span>
              <span>{characterCount} characters</span>
            </div>
          </div>

          {clipboardStatus ? (
            <p className="clipboard-status" role="status">
              {clipboardStatus}
            </p>
          ) : null}

          {examplesOpen ? (
            <section
              id="example-request-selector"
              className="example-request-selector"
              aria-label="Example requests"
            >
              <div className="example-selector-heading">
                <div>
                  <span>Predefined examples</span>
                  <p>Loading an example does not submit it for analysis.</p>
                </div>
                <button
                  type="button"
                  aria-label="Close examples"
                  onClick={() => setExamplesOpen(false)}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="example-selector-list">
                {projectExamples.map((example) => (
                  <button
                    type="button"
                    key={example.id}
                    onClick={() => requestExample(example)}
                  >
                    <span>{example.category}</span>
                    <strong>{example.title}</strong>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {status ? (
            <div id="analysis-status" className="analysis-status" role="status">
              <AlertCircle size={18} aria-hidden="true" />
              <div>
                <strong>Analysis unavailable</strong>
                <p>{status}</p>
              </div>
            </div>
          ) : null}

          <div className="analyzer-primary-row">
            <button className="analyze-button" type="submit">
              <FlaskConical size={18} aria-hidden="true" />
              Analyze Request
            </button>
            {status ? (
              <button
                className="analyze-retry"
                type="button"
                onClick={() => {
                  setStatus(
                    "Analysis could not start. The browser analysis integration is not connected yet. Your original request is preserved.",
                  );
                }}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Retry
              </button>
            ) : null}
          </div>
        </form>

        <aside className="analyzer-context" aria-label="Analysis guidance">
          <div className="role-guidance">
            <span>For your working style</span>
            <p>{roleGuidance}</p>
          </div>
          <div className="classification-guide">
            <h2>What will be identified</h2>
            <div>
              <span className="classification-icon confirmed" aria-hidden="true">
                <Check size={15} />
              </span>
              <p>
                <strong>Confirmed</strong>
                What your client explicitly requested.
              </p>
            </div>
            <div>
              <span className="classification-icon unclear" aria-hidden="true">
                ?
              </span>
              <p>
                <strong>Unclear</strong>
                What needs a better explanation.
              </p>
            </div>
            <div>
              <span className="classification-icon missing" aria-hidden="true">
                –
              </span>
              <p>
                <strong>Missing</strong>
                What has not been specified.
              </p>
            </div>
          </div>
          <p className="review-guidance">
            Findings still require human review. ScopeSeed should preserve exact
            source evidence and never present missing information as confirmed.
          </p>
        </aside>
      </div>

      <dialog
        ref={replaceDialog}
        className="replace-request-dialog"
        aria-labelledby="replace-request-title"
        onCancel={(event) => {
          event.preventDefault();
          closeReplacementDialog();
        }}
      >
        <div className="replace-request-content">
          <h2 id="replace-request-title">Replace the current request?</h2>
          <p>
            Loading this example will replace the current text in the composer.
            The example will not be analyzed automatically.
          </p>
          {project ? (
            <p>
              Existing project outputs, if any, will remain separate until a
              reanalysis is available.
            </p>
          ) : null}
          <div className="replace-request-actions">
            <button type="button" onClick={closeReplacementDialog}>
              Cancel
            </button>
            <button type="button" onClick={confirmExampleReplacement}>
              Replace and Load Example
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
