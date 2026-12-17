import { useRef, useState } from "react";
import { Check, Copy, FileText } from "lucide-react";
import {
  projectExamples,
  type Finding,
  type ProjectExample,
} from "../../../shared/data/projectExamples";
import { type Status } from "../../../shared/data/homepageExamples";
import { StatusLabel, Tabs } from "../../../shared/components/shared";

export function SourceQuote({
  request,
  finding,
}: {
  request: string;
  finding?: Finding;
}) {
  const quote = finding?.quote;
  const start = quote ? request.indexOf(quote) : -1;
  if (!quote || start < 0) return <>{request}</>;
  return (
    <>
      {request.slice(0, start)}
      <mark className={`${finding!.status} highlighted`}>{quote}</mark>
      {request.slice(start + quote.length)}
    </>
  );
}

export function ExampleOutputs({
  project,
  id = "example-outputs",
}: {
  project: ProjectExample;
  id?: string;
}) {
  const [tab, setTab] = useState(0);
  const scope = project.findings.filter(
    (item) => item.status === "confirmed" && !item.exclusion,
  );
  const exclusions = project.findings.filter((item) => item.exclusion);
  const unresolved = project.findings.filter(
    (item) => item.status !== "confirmed",
  );
  const questions = [
    ...unresolved.filter((item) => item.status === "missing"),
    ...unresolved.filter((item) => item.status === "unclear"),
  ];
  return (
    <div className="example-outputs">
      <Tabs
        id={id}
        labels={["Project Brief", "Deliverables", "Client Questions"]}
        selected={tab}
        onSelect={setTab}
      >
        <article className="document example-document">
          <div className="document-top">
            <span>{project.category}</span>
            <span>Predefined example · For review</span>
          </div>
          <h3>
            {
              [
                "A brief to agree on.",
                "The work in scope.",
                "Decisions to discuss first.",
              ][tab]
            }
          </h3>
          {tab === 0 && (
            <>
              <p>{project.summary}</p>
              <h4>Confirmed scope</h4>
              <ul className="check-list">
                {scope.map((item) => (
                  <li key={item.id}>{item.title}</li>
                ))}
              </ul>
              <h4>
                Open decisions <span className="tbc">To Be Confirmed</span>
              </h4>
              <ul className="open-decisions">
                {unresolved.map((item) => (
                  <li key={item.id}>{item.title}</li>
                ))}
              </ul>
            </>
          )}
          {tab === 1 && (
            <>
              <p>
                Confirmed work only. Agree on the open decisions before
                committing to delivery.
              </p>
              <ul className="deliverables">
                {scope.map((item) => (
                  <li key={item.id}>
                    <span className="empty-check" aria-hidden="true" />
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.explanation}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
          {tab === 2 && (
            <>
              <p>
                Start with missing scope and delivery decisions, then clarify
                subjective or conditional expectations. This order is
                illustrative.
              </p>
              <ol className="questions">
                {questions.map((item) => (
                  <li key={item.id}>
                    <strong>{item.question}</strong>
                    <span>
                      {item.title} ·{" "}
                      {item.status === "missing"
                        ? "Not specified"
                        : "Needs clarification"}
                    </span>
                  </li>
                ))}
              </ol>
            </>
          )}
          {tab !== 2 && exclusions.length > 0 && (
            <aside className="exclusion">
              <strong>Explicit exclusions — not deliverables</strong>
              {exclusions.map((item) => (
                <p key={item.id}>
                  {item.title}: “{item.quote}”.
                </p>
              ))}
            </aside>
          )}
          <div className="document-bottom">
            <span>Preview only · not an editor</span>
            <span>Review with your client before use</span>
          </div>
        </article>
      </Tabs>
    </div>
  );
}

function ProjectExplorer({ project }: { project: ProjectExample }) {
  const [filter, setFilter] = useState<Status | "all">("all");
  const [selectedId, setSelectedId] = useState(project.findings[0].id);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">(
    "idle",
  );
  const copyFallback = useRef<HTMLTextAreaElement>(null);
  const selected = project.findings.find((item) => item.id === selectedId)!;
  const visible = project.findings.filter(
    (item) => filter === "all" || item.status === filter,
  );
  function changeFilter(next: Status | "all") {
    setFilter(next);
    if (next !== "all" && selected.status !== next)
      setSelectedId(project.findings.find((item) => item.status === next)!.id);
  }
  async function copyRequest() {
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(project.request);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
      requestAnimationFrame(() => {
        copyFallback.current?.focus();
        copyFallback.current?.select();
      });
    }
  }
  return (
    <div className="project-explorer">
      <div className="explorer-heading">
        <div>
          <span className="eyebrow">A predefined project example</span>
          <h2>{project.title}</h2>
        </div>
        <button className="button secondary" onClick={copyRequest}>
          {copyState === "copied" ? (
            <Check size={18} aria-hidden="true" />
          ) : (
            <Copy size={18} aria-hidden="true" />
          )}
          Copy Sample Request
        </button>
      </div>
      <p className="copy-status" role="status">
        {copyState === "copied"
          ? "Sample request copied to your clipboard."
          : copyState === "manual"
            ? "Clipboard access is unavailable. Copy the selected text below using your device’s copy command."
            : "Select a finding to trace it back to the client’s words. No live analysis is running."}
      </p>
      {copyState === "manual" && (
        <label className="copy-fallback">
          Sample request for manual copying
          <textarea
            ref={copyFallback}
            readOnly
            value={project.request}
            rows={5}
          />
        </label>
      )}
      <div className="explorer-review">
        <section
          className="request-evidence"
          aria-labelledby={`request-${project.id}`}
        >
          <span className="eyebrow">The original words</span>
          <h3 id={`request-${project.id}`}>Client request</h3>
          <blockquote>
            <SourceQuote request={project.request} finding={selected} />
          </blockquote>
          <div className="evidence-receipt" aria-live="polite">
            <span className="eyebrow">Source evidence</span>
            <p>
              {selected.quote ? (
                <>“{selected.quote}”</>
              ) : (
                "Not specified in the original request."
              )}
            </p>
          </div>
        </section>
        <section
          className="requirements-browser"
          aria-label="Requirement findings"
        >
          <div
            className="filter-bar"
            aria-label="Filter findings by classification"
          >
            {(["all", "confirmed", "unclear", "missing"] as const).map(
              (status) => (
                <button
                  key={status}
                  aria-pressed={filter === status}
                  onClick={() => changeFilter(status)}
                >
                  {status === "all"
                    ? "All"
                    : status[0].toUpperCase() + status.slice(1)}{" "}
                  <span>
                    {
                      project.findings.filter(
                        (item) => status === "all" || item.status === status,
                      ).length
                    }
                  </span>
                </button>
              ),
            )}
          </div>
          <p className="results-count" role="status">
            {visible.length} findings shown
          </p>
          <div className="finding-list">
            {visible.map((item) => (
              <button
                key={item.id}
                aria-pressed={selectedId === item.id}
                onClick={() => setSelectedId(item.id)}
              >
                <span>{item.title}</span>
                <StatusLabel status={item.status} />
              </button>
            ))}
          </div>
        </section>
        <section
          className="selected-evidence"
          aria-live="polite"
          aria-atomic="true"
        >
          <StatusLabel status={selected.status} />
          <h3>{selected.title}</h3>
          <p>{selected.explanation}</p>
          <div className="next-action">
            <span className="eyebrow">
              {selected.status === "confirmed"
                ? "Carry into your brief"
                : "Ask your client"}
            </span>
            <p>{selected.question}</p>
          </div>
        </section>
      </div>
      <div className="explorer-output-layout">
        <div className="output-introduction">
          <FileText size={32} strokeWidth={1.4} aria-hidden="true" />
          <span className="eyebrow">From findings to a shared plan</span>
          <h2>See the shape of the work.</h2>
          <p>
            Confirmed requirements become scope. Unresolved decisions stay
            marked. Client questions help you close the gaps.
          </p>
          <p className="small-note">
            These outputs are predefined examples. The workspace also provides
            editable demonstration documents; live analysis is not connected.
          </p>
        </div>
        <ExampleOutputs project={project} />
      </div>
    </div>
  );
}

export function ExampleExplorer() {
  const [category, setCategory] = useState(0);
  return (
    <Tabs
      id="project-category"
      labels={projectExamples.map((project) => project.category)}
      selected={category}
      onSelect={setCategory}
    >
      <ProjectExplorer
        key={projectExamples[category].id}
        project={projectExamples[category]}
      />
    </Tabs>
  );
}
