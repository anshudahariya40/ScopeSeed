import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquareText, ScanText, FileCheck2 } from "lucide-react";
import { projectExamples } from "../../../shared/data/projectExamples";
import { type Status } from "../../../shared/data/homepageExamples";
import { ExampleOutputs, SourceQuote } from "../components/ExampleExplorer";
import { StatusLabel } from "../../../shared/components/shared";
import { routes } from "../../../app/routes";
import "../styles/how-it-works.css";

const definitions = {
  confirmed:
    "Explicitly stated information. Keep the client’s confirmed requests and exclusions visible.",
  unclear:
    "Vague, conditional or conflicting information. Ask a specific question before making an assumption.",
  missing:
    "Important decisions not specified. Show the gap without inventing evidence or an answer.",
};
export function HowItWorks() {
  const project = projectExamples[0];
  const [status, setStatus] = useState<Status>("confirmed");
  const [findingId, setFindingId] = useState(project.findings[0].id);
  const selected = project.findings.find(
    (finding) => finding.id === findingId,
  )!;
  function chooseStatus(next: Status) {
    setStatus(next);
    setFindingId(
      project.findings.find((finding) => finding.status === next)!.id,
    );
  }
  return (
    <div className="how-page">
      <section className="page-intro container">
        <span className="eyebrow">A thoughtful beginning</span>
        <h1>
          From a client message <br />
          to a <em>clear project plan.</em>
        </h1>
        <p>
          Understand what your client has confirmed, what needs clarification
          and what decisions are still missing.
        </p>
        <nav className="workflow-index" aria-label="On this page">
          <a href="#original-request">
            <MessageSquareText aria-hidden="true" size={20} />
            The message
          </a>
          <a href="#requirement-review">
            <ScanText aria-hidden="true" size={20} />
            The understanding
          </a>
          <a href="#prepared-outputs">
            <FileCheck2 aria-hidden="true" size={20} />
            The plan
          </a>
        </nav>
      </section>
      <div className="container workflow-editorial">
        <section
          className="workflow-chapter"
          id="original-request"
          tabIndex={-1}
        >
          <div className="chapter-caption">
            <span className="eyebrow">Start with the original</span>
            <h2>
              Keep the client’s <br />
              <em>words in view.</em>
            </h2>
            <p>
              The workspace lets you paste a client message. That original
              request becomes the source of evidence, so you can check every
              interpretation.
            </p>
            <p className="small-note">
              This walkthrough uses a predefined example. It does not analyze
              new requests.
            </p>
          </div>
          <div className="workflow-source">
            <span className="example-label">Example · clothing website</span>
            <blockquote>
              <SourceQuote request={project.request} finding={selected} />
            </blockquote>
            <p>
              Selected source:{" "}
              {selected.quote ? (
                <strong>“{selected.quote}”</strong>
              ) : (
                <strong>Not specified in the original request.</strong>
              )}
            </p>
          </div>
        </section>
        <section
          className="workflow-chapter"
          id="requirement-review"
          tabIndex={-1}
        >
          <div className="chapter-caption">
            <span className="eyebrow">Separate facts from decisions</span>
            <h2>
              Understand what <br />
              you can build on.
            </h2>
            <p>
              A clear request can still contain unanswered questions. Review the
              classification, then inspect the words behind it.
            </p>
            <p>
              For example, online payment is confirmed even though the payment
              provider is missing.
            </p>
          </div>
          <div className="workflow-review">
            <div
              className="filter-bar"
              aria-label="Explore requirement classifications"
            >
              {(["confirmed", "unclear", "missing"] as const).map((item) => (
                <button
                  key={item}
                  aria-pressed={status === item}
                  onClick={() => chooseStatus(item)}
                >
                  <StatusLabel status={item} />
                </button>
              ))}
            </div>
            <p className="classification-definition" aria-live="polite">
              {definitions[status]}
            </p>
            <div
              className="workflow-findings"
              aria-label="Select a finding to inspect"
            >
              {project.findings
                .filter((finding) => finding.status === status)
                .map((finding) => (
                  <button
                    key={finding.id}
                    aria-pressed={findingId === finding.id}
                    onClick={() => setFindingId(finding.id)}
                  >
                    {finding.title}
                  </button>
                ))}
            </div>
            <div className="workflow-evidence" aria-live="polite">
              <span className="eyebrow">Inspect the evidence</span>
              <h3>{selected.title}</h3>
              <blockquote>
                {selected.quote ? (
                  <>“{selected.quote}”</>
                ) : (
                  "Not specified in the original request."
                )}
              </blockquote>
              <p>{selected.explanation}</p>
              <p className="evidence-action">
                <strong>
                  {status === "confirmed" ? "Next action" : "Ask your client"}
                </strong>
                {selected.question}
              </p>
            </div>
          </div>
        </section>
        <section
          className="workflow-chapter"
          id="prepared-outputs"
          tabIndex={-1}
        >
          <div className="chapter-caption">
            <span className="eyebrow">Turn understanding into direction</span>
            <h2>
              One review. <br />
              <em>Three useful outputs.</em>
            </h2>
            <p>
              A project brief brings scope and open decisions together. A
              deliverables checklist isolates agreed work. Prioritized questions
              help you resolve the rest.
            </p>
            <div className="transformation-key">
              <span>Confirmed requirements</span>
              <strong>Scope & deliverables</strong>
              <span>Unclear or missing decisions</span>
              <strong>To Be Confirmed & client questions</strong>
            </div>
            <p className="small-note">
              The workspace supports editable project outputs. This public
              preview remains read-only.
            </p>
          </div>
          <ExampleOutputs project={project} id="workflow-outputs" />
        </section>
      </div>
      <section className="human-review-band">
        <div className="container human-review-inner">
          <FileCheck2 size={40} strokeWidth={1.3} aria-hidden="true" />
          <div>
            <span className="eyebrow">A person makes the final call</span>
            <h2>
              A starting point. <br />
              Always worth reviewing.
            </h2>
            <p>
              Check every requirement against the message, resolve questions
              with the client and edit the final brief before you use it. A
              structured output cannot replace an agreement between people.
            </p>
          </div>
          <Link className="button primary" to={routes.examples.href}>
            Explore the Examples
          </Link>
        </div>
      </section>
    </div>
  );
}
