import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { routes } from "../config/routes";
import {
  findHighlightRanges,
  isPromptAnalysis,
  type ConfirmedFinding,
  type Evidence,
  type PromptAnalysis,
  type QuestionFinding,
  type UnclearFinding,
} from "../utils/promptReport";
import "../styles/report.css";

type ReportData = {
  requestText: string;
  references: string[];
  sourceFileName: string | null;
  analysis: PromptAnalysis;
};

type ReportCard = ConfirmedFinding | QuestionFinding | UnclearFinding;

const categoryDescriptions = {
  confirmed: "Requirements explicitly stated in the request.",
  unclear: "The wording can be read more than one way.",
  missing: "Information needed to answer accurately or move forward.",
};

function isReportData(value: unknown): value is ReportData {
  return (
    typeof value === "object" &&
    value !== null &&
    "requestText" in value &&
    typeof value.requestText === "string" &&
    "references" in value &&
    Array.isArray(value.references) &&
    value.references.every((reference) => typeof reference === "string") &&
    "sourceFileName" in value &&
    (typeof value.sourceFileName === "string" || value.sourceFileName === null) &&
    "analysis" in value &&
    isPromptAnalysis(value.analysis) &&
    value.analysis.original_request === value.requestText
  );
}

function EvidenceList({ evidence }: { evidence: Evidence[] }) {
  return (
    <div className="report-card-evidence">
      {evidence.map((item, index) => (
        <blockquote key={`${item.source}-${index}`}>
          {item.source === "request" ? `“${item.quote}”` : item.detail}
        </blockquote>
      ))}
    </div>
  );
}

function ReportColumn({
  title,
  description,
  items,
  originalCount,
  emptyMessage,
  variant,
  selected,
  onSelect,
  onDismiss,
}: {
  title: string;
  description: string;
  items: ReportCard[];
  originalCount: number;
  emptyMessage: string;
  variant: "confirmed" | "missing" | "unclear";
  selected: boolean;
  onSelect: () => void;
  onDismiss: (id: string) => void;
}) {
  return (
    <section
      className={`report-column ${variant}${selected ? " selected" : ""}`}
      aria-labelledby={`report-${variant}`}
    >
      <h2 id={`report-${variant}`}>
        <button
          className="report-category-toggle"
          type="button"
          aria-pressed={selected}
          onClick={onSelect}
        >
          <span
            className={`report-category-dot ${variant}`}
            aria-hidden="true"
          />
          <span>{title}</span>
          <span className="report-category-count">{items.length}</span>
        </button>
      </h2>
      <p className="report-category-description">{description}</p>
      {items.length ? (
        <ul className="report-card-list">
          {items.map((item) => (
            <li className={`report-card ${variant}`} key={item.id}>
              <div className="report-card-heading">
                <h3>{item.title}</h3>
                <button
                  className="report-card-dismiss"
                  type="button"
                  aria-label={`Dismiss ${item.title} from this report`}
                  onClick={() => onDismiss(item.id)}
                >
                  ×
                </button>
              </div>
              {"evidence" in item && item.evidence.length ? (
                <EvidenceList evidence={item.evidence} />
              ) : null}
              {"detail" in item ? (
                <p className="report-card-detail">{item.detail}</p>
              ) : (
                <>
                  <p className="report-card-detail">{item.explanation}</p>
                  <p className="report-card-question">
                    <strong>Ask:</strong> {item.question}
                  </p>
                  <span className={`report-priority ${item.priority}`}>
                    {item.priority} priority
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="report-empty-message">
          {originalCount
            ? "All findings in this category were dismissed from this view."
            : emptyMessage}
        </p>
      )}
    </section>
  );
}

export function Report() {
  const location = useLocation();
  const data = isReportData(location.state) ? location.state : null;
  const [selectedCategory, setSelectedCategory] = useState<
    "confirmed" | "missing" | "unclear" | null
  >(null);
  const [dismissedFindingIds, setDismissedFindingIds] = useState<Set<string>>(
    () => new Set(),
  );

  if (!data) {
    return (
      <section className="container report-empty-page">
        <h1>Report unavailable</h1>
        <p>Submit a prompt from the home page to create a report.</p>
        <Link className="button primary" to={routes.home.href}>
          Return to home
        </Link>
      </section>
    );
  }

  const confirmedItems = data.analysis.confirmed.filter(
    (item) => !dismissedFindingIds.has(item.id),
  );
  const unclearItems = data.analysis.unclear.filter(
    (item) => !dismissedFindingIds.has(item.id),
  );
  const missingItems = data.analysis.missing.filter(
    (item) => !dismissedFindingIds.has(item.id),
  );
  const highlightRanges =
    selectedCategory === "confirmed" || selectedCategory === "unclear"
      ? findHighlightRanges(
          data.requestText,
          data.analysis.highlights.filter(
            (highlight) => !dismissedFindingIds.has(highlight.card_id),
          ),
          selectedCategory,
        )
      : [];
  const dismissFinding = (id: string) => {
    setDismissedFindingIds((current) => new Set(current).add(id));
  };
  const inputText = data.requestText || "No prompt text was submitted.";
  const inputSegments: ReactNode[] = [];
  let cursor = 0;
  for (const [index, range] of highlightRanges.entries()) {
    if (range.start > cursor) {
      inputSegments.push(inputText.slice(cursor, range.start));
    }
    inputSegments.push(
      <mark
        className={`report-highlight ${range.category}`}
        key={`highlight-${index}`}
      >
        {inputText.slice(range.start, range.end)}
      </mark>,
    );
    cursor = range.end;
  }
  inputSegments.push(inputText.slice(cursor));

  return (
    <div className="container report-page">
      <header className="page-intro">
        <span className="eyebrow">Quality Analysis</span>
        <h1>
          Prompt <em>report.</em>
        </h1>
        <p>
          A structured analysis of your input. Select a category to highlight
          the exact phrases Gemini cited.
        </p>
        <span className="report-note">
          Gemini 4 Hydrogen analysis · Verify important findings before relying
          on them.
        </span>
      </header>

      <section className="report-summary" aria-labelledby="report-summary-title">
        <div className="report-summary-heading">
          <div>
            <h2 id="report-summary-title">Intent summary</h2>
            <p>{data.analysis.intent_summary}</p>
          </div>
          <span
            className={`report-readiness ${data.analysis.readiness.replaceAll("_", "-")}`}
          >
            {data.analysis.readiness.replaceAll("_", " ")}
          </span>
        </div>
      </section>

      <section className="report-input-box" aria-labelledby="report-input-title">
        <div className="report-box-heading">
          <h2 id="report-input-title">Original request</h2>
          {data.sourceFileName ? (
            <span className="report-file-name">{data.sourceFileName}</span>
          ) : null}
        </div>
        {selectedCategory ? (
          <p className="report-highlight-status" role="status">
            {selectedCategory === "missing"
              ? "Missing items describe information not present in the request, so there are no words to highlight."
              : highlightRanges.length
                ? `Highlighted ${highlightRanges.length} source phrase${highlightRanges.length === 1 ? "" : "s"} for ${selectedCategory}.`
                : `No matching source phrase was returned for ${selectedCategory}.`}
          </p>
        ) : null}
        <pre className="report-input-text">{inputSegments}</pre>
        {data.references.length ? (
          <div className="report-references">
            <h3>Links</h3>
            <ul>
              {data.references.map((reference) => (
                <li key={reference}>
                  <a
                    href={reference}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {reference}
                  </a>
                </li>
              ))}
            </ul>
            <p>
              Links are included as references; their page content was not
              fetched.
            </p>
          </div>
        ) : null}
      </section>

      <div className="report-columns">
        <ReportColumn
          title="Confirmed"
          description={categoryDescriptions.confirmed}
          variant="confirmed"
          items={confirmedItems}
          originalCount={data.analysis.confirmed.length}
          emptyMessage="No confirmed requirements were identified."
          selected={selectedCategory === "confirmed"}
          onDismiss={dismissFinding}
          onSelect={() =>
            setSelectedCategory((current) =>
              current === "confirmed" ? null : "confirmed",
            )
          }
        />
        <ReportColumn
          title="Unclear"
          description={categoryDescriptions.unclear}
          variant="unclear"
          items={unclearItems}
          originalCount={data.analysis.unclear.length}
          emptyMessage="No materially unclear points were identified."
          selected={selectedCategory === "unclear"}
          onDismiss={dismissFinding}
          onSelect={() =>
            setSelectedCategory((current) =>
              current === "unclear" ? null : "unclear",
            )
          }
        />
        <ReportColumn
          title="Missing"
          description={categoryDescriptions.missing}
          variant="missing"
          items={missingItems}
          originalCount={data.analysis.missing.length}
          emptyMessage="No essential information is missing."
          selected={selectedCategory === "missing"}
          onDismiss={dismissFinding}
          onSelect={() =>
            setSelectedCategory((current) =>
              current === "missing" ? null : "missing",
            )
          }
        />
      </div>

      <section className="report-assumptions" aria-labelledby="report-assumptions-title">
        <h2 id="report-assumptions-title">Assumptions</h2>
        {data.analysis.assumptions.length ? (
          <ul>
            {data.analysis.assumptions.map((assumption, index) => (
              <li key={`assumption-${index}`}>{assumption}</li>
            ))}
          </ul>
        ) : (
          <p>No material assumptions were needed.</p>
        )}
      </section>

      <div className="report-actions">
        <Link className="button secondary" to={routes.home.href}>
          Back to prompt
        </Link>
      </div>
    </div>
  );
}
