import { useState } from "react";
import { findings, review, type Status } from "../data/homepageExamples";
import { StatusLabel, Tabs } from "./shared";

export function RequestTransformation() {
  const [selected, setSelected] = useState<Status>("confirmed");
  return (
    <div className="transformation" id="examples" tabIndex={-1}>
      <div className="demo-caption">
        <span className="example-label">Explore an example</span>
        <span>One clothing website request. A clearer direction.</span>
        <span className="sample-note">
          Predefined sample · not live analysis
        </span>
      </div>
      <div className="transformation-flow">
        <article className="request-sheet">
          <div className="sheet-label">
            <span className="mini-icon" aria-hidden="true">
              ≋
            </span>
            <h3>Client Request</h3>
            <span className="note-label">The starting point</span>
          </div>
          <blockquote>
            I need a{" "}
            <mark
              className={selected === "unclear" ? "unclear highlighted" : ""}
            >
              modern
            </mark>{" "}
            <mark
              className={
                selected === "confirmed" ? "confirmed highlighted" : ""
              }
            >
              clothing website
            </mark>{" "}
            with{" "}
            <mark
              className={
                selected === "confirmed" ? "confirmed highlighted" : ""
              }
            >
              online payment
            </mark>
            .{" "}
            <mark
              className={selected === "unclear" ? "unclear highlighted" : ""}
            >
              Add customer login if necessary
            </mark>
            . Make it{" "}
            <mark
              className={selected === "unclear" ? "unclear highlighted" : ""}
            >
              premium
            </mark>{" "}
            and deliver it{" "}
            <mark
              className={selected === "unclear" ? "unclear highlighted" : ""}
            >
              ASAP
            </mark>
            .{" "}
            <mark
              className={
                selected === "confirmed" ? "confirmed highlighted" : ""
              }
            >
              I don’t need a blog
            </mark>
            .
          </blockquote>
          <p className="source-note">
            {selected === "missing"
              ? "Missing decisions have no source phrase."
              : "Highlighted phrases are the source evidence."}
          </p>
        </article>
        <div className="connection" aria-hidden="true">
          <svg viewBox="0 0 66 230">
            <path d="M0 115H22Q34 115 34 80V35Q34 20 66 20M0 115H66M0 115H22Q34 115 34 150V195Q34 210 66 210" />
            <circle cx="34" cy="115" r="5" />
          </svg>
        </div>
        <article className="review-sheet">
          <div className="sheet-label">
            <span className="mini-icon" aria-hidden="true">
              ⌘
            </span>
            <h3>Requirement Review</h3>
          </div>
          <div
            className="classification-controls"
            aria-label="Select a requirement classification"
          >
            {(["confirmed", "unclear", "missing"] as Status[]).map((status) => (
              <button
                className={`classification ${status}`}
                key={status}
                aria-pressed={selected === status}
                onClick={() => setSelected(status)}
              >
                <StatusLabel status={status} />
                <span className="count">{review[status].length}</span>
              </button>
            ))}
          </div>
          <ul className="review-list" aria-live="polite">
            {review[selected].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <div className="connection final-connection" aria-hidden="true">
          <svg viewBox="0 0 66 230">
            <path d="M0 115H66" />
            <circle cx="33" cy="115" r="5" />
          </svg>
        </div>
        <article className="brief-sheet">
          <div className="sheet-label">
            <span className="mini-icon" aria-hidden="true">
              ▤
            </span>
            <h3>Project Brief</h3>
            <span className="note-label">A shared direction</span>
          </div>
          <h4>Clothing website</h4>
          <div className="brief-entry">
            <span>Confirmed scope</span>
            <p>Clothing website with online payment.</p>
          </div>
          <div className="brief-entry">
            <span>To Be Confirmed</span>
            <p>
              Visual direction, customer login, deadline and payment provider.
            </p>
          </div>
          <div className="brief-exclusion">Excluded from scope: blog</div>
        </article>
      </div>
      <div className="demo-foot">
        <span>From the client’s words to your next conversation.</span>
        <a href="#outputs">Explore the project outputs</a>
      </div>
    </div>
  );
}

export function EvidenceDemo() {
  const [selected, setSelected] = useState(0);
  const finding = findings[selected];
  return (
    <div className="evidence-demo">
      <div className="evidence-source">
        <span className="example-label">Example client message</span>
        <blockquote>
          I need a website with{" "}
          <mark className={selected === 0 ? "confirmed highlighted" : ""}>
            online payment
          </mark>
          . Make it{" "}
          <mark className={selected === 1 ? "unclear highlighted" : ""}>
            premium
          </mark>{" "}
          and deliver it{" "}
          <mark className={selected === 2 ? "unclear highlighted" : ""}>
            ASAP
          </mark>
          .
        </blockquote>
        <p>
          {finding.phrase ? (
            <>
              Source phrase: <strong>“{finding.phrase}”</strong>
            </>
          ) : (
            "Not specified in the original request."
          )}
        </p>
        <span className="evidence-connector" aria-hidden="true" />
      </div>
      <div className="finding-selector" aria-label="Select an example finding">
        {findings.map((item, i) => (
          <button
            key={item.title}
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
          >
            <span>{item.title}</span>
            <StatusLabel status={item.status} />
          </button>
        ))}
      </div>
      <div className="finding-detail" aria-live="polite">
        <StatusLabel status={finding.status} />
        <h3>{finding.title}</h3>
        <p>{finding.explanation}</p>
        <div className="next-action">
          <span className="eyebrow">Your next action</span>
          <p>{finding.action}</p>
        </div>
      </div>
    </div>
  );
}

export function OutputsPreview() {
  const [selected, setSelected] = useState(0);
  return (
    <div className="outputs-preview">
      <Tabs
        id="project-outputs"
        labels={["Project Brief", "Deliverables", "Client Questions"]}
        selected={selected}
        onSelect={setSelected}
      >
        <article className="document">
          <div className="document-top">
            <span>BR / Clothing website</span>
            <span>Example · For review</span>
          </div>
          <h3>
            {
              [
                "A clearer project brief.",
                "A scope you can work with.",
                "The conversation to have next.",
              ][selected]
            }
          </h3>
          {selected === 0 ? (
            <>
              <p>
                Build a clothing website with online payment. Confirm the open
                decisions with the client before development.
              </p>
              <h4>Confirmed scope</h4>
              <ul className="check-list">
                <li>Clothing website development</li>
                <li>Online payment functionality</li>
              </ul>
              <h4>
                Open decisions <span className="tbc">To Be Confirmed</span>
              </h4>
              <dl className="decision-list">
                <div>
                  <dt>Appearance & login</dt>
                  <dd>
                    Visual references and whether customer accounts are required
                  </dd>
                </div>
                <div>
                  <dt>Timeline & payment</dt>
                  <dd>Exact deadline and payment provider</dd>
                </div>
                <div>
                  <dt>Pages & content</dt>
                  <dd>Required pages and content responsibilities</dd>
                </div>
                <div>
                  <dt>Acceptance</dt>
                  <dd>Criteria for approving the completed project</dd>
                </div>
              </dl>
              <p className="exclusion">
                <strong>Explicit exclusion</strong> Blog functionality is
                outside the requested scope.
              </p>
            </>
          ) : selected === 1 ? (
            <>
              <p>
                A sample checklist of confirmed work. Open decisions still need
                agreement.
              </p>
              <ul className="deliverables">
                <li>
                  <span className="empty-check" aria-hidden="true" />
                  <div>
                    <strong>Clothing website development</strong>
                    <p>
                      Required pages, content ownership and visual direction: To
                      Be Confirmed.
                    </p>
                  </div>
                </li>
                <li>
                  <span className="empty-check" aria-hidden="true" />
                  <div>
                    <strong>Online payment implementation</strong>
                    <p>
                      Provider, payment methods and acceptance criteria: To Be
                      Confirmed.
                    </p>
                  </div>
                </li>
              </ul>
              <p className="exclusion">
                <strong>Excluded, not a deliverable</strong> Blog functionality.
              </p>
            </>
          ) : (
            <>
              <p>Resolve the decisions that affect scope and delivery first.</p>
              <ol className="questions">
                <li>
                  <strong>What is the exact delivery deadline?</strong>
                  <span>Agree on a date and any launch priorities.</span>
                </li>
                <li>
                  <strong>Which payment provider should we use?</strong>
                  <span>
                    Confirm supported payment methods and account setup.
                  </span>
                </li>
                <li>
                  <strong>Which pages are required for launch?</strong>
                  <span>Define the initial website scope.</span>
                </li>
                <li>
                  <strong>Who will provide the content?</strong>
                  <span>
                    Assign product descriptions, images and other copy.
                  </span>
                </li>
              </ol>
            </>
          )}
          <div className="document-bottom">
            <span>Prepared from a predefined example</span>
            <span>Human review required</span>
          </div>
        </article>
      </Tabs>
    </div>
  );
}

export function DevicePreview({
  selected: controlled,
  onSelect,
}: { selected?: number; onSelect?: (index: number) => void } = {}) {
  const [localSelection, setLocalSelection] = useState(0);
  const selected = controlled ?? localSelection;
  const setSelected = onSelect ?? setLocalSelection;
  return (
    <div className="device-demo">
      <Tabs
        id="device-preview"
        labels={["Desktop", "Tablet", "Mobile"]}
        selected={selected}
        onSelect={setSelected}
      >
        <div className={`device-frame device-${selected}`}>
          <div className="device-top">
            <span>BriefReady.</span>
            <span>Example brief</span>
          </div>
          <div className="device-content">
            <div className="device-sidebar">
              <span>Project Brief</span>
              <span>Deliverables</span>
              <span>Client Questions</span>
            </div>
            <div className="device-document">
              <span className="eyebrow">Clothing website</span>
              <h3>A plan to build on.</h3>
              <StatusLabel status="confirmed" />
              <p>Clothing website with online payment.</p>
              <div className="device-divider" />
              <StatusLabel status="unclear" />
              <p>Deadline and visual direction to be confirmed.</p>
            </div>
          </div>
        </div>
        <p className="device-caption">
          Illustrative {["desktop", "tablet", "mobile"][selected].toLowerCase()}{" "}
          preview · browser-based experience
        </p>
      </Tabs>
    </div>
  );
}
