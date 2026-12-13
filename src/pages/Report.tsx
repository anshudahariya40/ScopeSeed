import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { routes } from "../config/routes";
import { analyzePrompt } from "../utils/analyzePrompt";
import {
  findHighlightRanges,
  isPromptAnalysis,
  type AnalysisHighlight,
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
type SuggestedQuestion = {
  id: string;
  title: string;
  question: string;
  priority: QuestionFinding["priority"];
  category: "Unclear" | "Missing";
};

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
    <span className="report-card-evidence">
      {evidence.map((item, index) => (
        <span className="report-card-quote" key={`${item.source}-${index}`}>
          {item.source === "request"
            ? `“${item.quote}”`
            : `Context: ${item.detail}`}
        </span>
      ))}
    </span>
  );
}

function evidenceHighlights(
  cardId: string,
  category: "confirmed" | "unclear",
  evidence: Evidence[],
): AnalysisHighlight[] {
  return evidence.flatMap((item) =>
    item.source === "request"
      ? [
          {
            text: item.quote,
            occurrence: 1,
            category,
            card_id: cardId,
          },
        ]
      : [],
  );
}

function ReportColumn({
  idPrefix,
  title,
  description,
  items,
  originalCount,
  emptyMessage,
  variant,
  selected,
  onSelect,
  onDismiss,
  selectedFindingId,
  onSelectFinding,
}: {
  idPrefix: string;
  title: string;
  description: string;
  items: ReportCard[];
  originalCount: number;
  emptyMessage: string;
  variant: "confirmed" | "missing" | "unclear";
  selected: boolean;
  onSelect: () => void;
  onDismiss: (id: string) => void;
  selectedFindingId: string | null;
  onSelectFinding: (
    id: string,
    category: "confirmed" | "unclear" | "missing",
  ) => void;
}) {
  return (
    <section
      className={`report-column ${variant}${selected ? " selected" : ""}`}
      aria-labelledby={`${idPrefix}-report-${variant}`}
    >
      <h2 id={`${idPrefix}-report-${variant}`}>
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
            <li
              className={`report-card ${variant}${selectedFindingId === item.id ? " selected" : ""}`}
              key={item.id}
            >
              <button
                className="report-card-select"
                type="button"
                aria-pressed={selectedFindingId === item.id}
                onClick={() => onSelectFinding(item.id, variant)}
              >
                <span className="report-card-heading">
                  <span className="report-card-title" role="heading" aria-level={3}>
                    {item.title}
                  </span>
                </span>
                {"evidence" in item && item.evidence.length ? (
                  <EvidenceList evidence={item.evidence} />
                ) : null}
                {"detail" in item ? (
                  <span className="report-card-detail">{item.detail}</span>
                ) : (
                  <span className="report-card-detail">{item.explanation}</span>
                )}
                {"priority" in item ? (
                  <span className={`report-priority ${item.priority}`}>
                    {item.priority} priority
                  </span>
                ) : null}
              </button>
              <button
                className="report-card-dismiss"
                type="button"
                aria-label={`Dismiss ${item.title} from this report`}
                onClick={() => onDismiss(item.id)}
              >
                ×
              </button>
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

function AnalysisReport({
  data,
  heading,
  idPrefix,
  inputTitle,
  dismissedFindingIds: externalDismissedIds,
  onDismissFinding,
}: {
  data: ReportData;
  heading: string;
  idPrefix: string;
  inputTitle: string;
  dismissedFindingIds?: Set<string>;
  onDismissFinding?: (id: string) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<
    "confirmed" | "missing" | "unclear" | null
  >(null);
  const [selectedFinding, setSelectedFinding] = useState<{
    id: string;
    category: "confirmed" | "unclear" | "missing";
  } | null>(null);
  const [localDismissedIds, setLocalDismissedIds] = useState<Set<string>>(
    () => new Set(),
  );
  const dismissedFindingIds = externalDismissedIds ?? localDismissedIds;

  const confirmedItems = data.analysis.confirmed.filter(
    (item) => !dismissedFindingIds.has(item.id),
  );
  const unclearItems = data.analysis.unclear.filter(
    (item) => !dismissedFindingIds.has(item.id),
  );
  const missingItems = data.analysis.missing.filter(
    (item) => !dismissedFindingIds.has(item.id),
  );
  const activeHighlights = data.analysis.highlights.filter(
    (highlight) => !dismissedFindingIds.has(highlight.card_id),
  );
  const selectedFindingCard =
    selectedFinding?.category === "confirmed"
      ? confirmedItems.find((item) => item.id === selectedFinding.id)
      : selectedFinding?.category === "unclear"
        ? unclearItems.find((item) => item.id === selectedFinding.id)
        : undefined;
  const selectedFindingHighlights = selectedFinding
    ? activeHighlights.filter(
        (highlight) => highlight.card_id === selectedFinding.id,
      )
    : [];
  const fallbackFindingHighlights =
    selectedFinding &&
    selectedFinding.category !== "missing" &&
    selectedFindingHighlights.length === 0 &&
    selectedFindingCard &&
    "evidence" in selectedFindingCard
      ? evidenceHighlights(
          selectedFinding.id,
          selectedFinding.category,
          selectedFindingCard.evidence,
        )
      : [];
  const activeSelection = selectedFinding?.category ?? selectedCategory;
  const highlightRanges =
    activeSelection === "confirmed" || activeSelection === "unclear"
      ? findHighlightRanges(
          data.requestText,
          selectedFinding
            ? selectedFindingHighlights.length
              ? selectedFindingHighlights
              : fallbackFindingHighlights
            : activeHighlights,
          activeSelection,
        )
      : [];
  const dismissFinding = (id: string) => {
    if (onDismissFinding) {
      onDismissFinding(id);
    } else {
      setLocalDismissedIds((current) => new Set(current).add(id));
    }
    setSelectedFinding((current) => (current?.id === id ? null : current));
  };
  const selectFinding = (
    id: string,
    category: "confirmed" | "unclear" | "missing",
  ) => {
    setSelectedCategory(null);
    setSelectedFinding((current) =>
      current?.id === id ? null : { id, category },
    );
  };
  const selectCategory = (
    category: "confirmed" | "missing" | "unclear",
  ) => {
    setSelectedFinding(null);
    setSelectedCategory((current) =>
      current === category ? null : category,
    );
  };
  const readiness = data.analysis.readiness.replaceAll("_", " ");
  const readinessLabel = `${readiness.charAt(0).toUpperCase()}${readiness.slice(1)}`;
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
    <section className="report-analysis-result">
      <h2 className="report-section-heading" id={`${idPrefix}-heading`}>
        {heading}
      </h2>
      <section
        className="report-summary"
        aria-labelledby={`${idPrefix}-summary-title`}
      >
        <div className="report-summary-heading">
          <div>
            <h3 id={`${idPrefix}-summary-title`}>Intent summary</h3>
            <p>{data.analysis.intent_summary}</p>
          </div>
          <span
            role="status"
            className={`report-readiness ${data.analysis.readiness.replaceAll("_", "-")}`}
            aria-label={`Readiness: ${readinessLabel}`}
          >
            {readinessLabel}
          </span>
        </div>
      </section>

      <section
        className="report-input-box"
        aria-labelledby={`${idPrefix}-input-title`}
      >
        <div className="report-box-heading">
          <h3 id={`${idPrefix}-input-title`}>
            {inputTitle}
          </h3>
          {data.sourceFileName ? (
            <span className="report-file-name">{data.sourceFileName}</span>
          ) : null}
        </div>
        {activeSelection ? (
          <p className="report-highlight-status" role="status">
            {activeSelection === "missing"
              ? "Missing items describe information not present in the request, so there are no words to highlight."
              : highlightRanges.length
                ? `Highlighted ${highlightRanges.length} source phrase${highlightRanges.length === 1 ? "" : "s"} for ${selectedFinding ? "this finding" : activeSelection}.`
                : `No matching source phrase was returned for ${selectedFinding ? "this finding" : activeSelection}.`}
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
          idPrefix={idPrefix}
          title="Confirmed"
          description={categoryDescriptions.confirmed}
          variant="confirmed"
          items={confirmedItems}
          originalCount={data.analysis.confirmed.length}
          emptyMessage="No confirmed requirements were identified."
          selected={selectedCategory === "confirmed"}
          onDismiss={dismissFinding}
          selectedFindingId={
            selectedFinding?.category === "confirmed"
              ? selectedFinding.id
              : null
          }
          onSelectFinding={selectFinding}
          onSelect={() => selectCategory("confirmed")}
        />
        <ReportColumn
          idPrefix={idPrefix}
          title="Unclear"
          description={categoryDescriptions.unclear}
          variant="unclear"
          items={unclearItems}
          originalCount={data.analysis.unclear.length}
          emptyMessage="No materially unclear points were identified."
          selected={selectedCategory === "unclear"}
          onDismiss={dismissFinding}
          selectedFindingId={
            selectedFinding?.category === "unclear" ? selectedFinding.id : null
          }
          onSelectFinding={selectFinding}
          onSelect={() => selectCategory("unclear")}
        />
        <ReportColumn
          idPrefix={idPrefix}
          title="Missing"
          description={categoryDescriptions.missing}
          variant="missing"
          items={missingItems}
          originalCount={data.analysis.missing.length}
          emptyMessage="No essential information is missing."
          selected={selectedCategory === "missing"}
          onDismiss={dismissFinding}
          selectedFindingId={
            selectedFinding?.category === "missing" ? selectedFinding.id : null
          }
          onSelectFinding={selectFinding}
          onSelect={() => selectCategory("missing")}
        />
      </div>

      <section
        className="report-assumptions"
        aria-labelledby={`${idPrefix}-assumptions-title`}
      >
        <h3 id={`${idPrefix}-assumptions-title`}>Assumptions</h3>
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
    </section>
  );
}

export function Report() {
  const location = useLocation();
  const data = isReportData(location.state) ? location.state : null;
  const [answerText, setAnswerText] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmittingAnswers, setIsSubmittingAnswers] = useState(false);
  const [followUpReport, setFollowUpReport] = useState<ReportData | null>(null);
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

  const reportData = data;
  const suggestedQuestions: SuggestedQuestion[] = [
    ...data.analysis.unclear.map((finding) => ({
      id: finding.id,
      title: finding.title,
      question: finding.question,
      priority: finding.priority,
      category: "Unclear" as const,
    })),
    ...data.analysis.missing.map((finding) => ({
      id: finding.id,
      title: finding.title,
      question: finding.question,
      priority: finding.priority,
      category: "Missing" as const,
    })),
  ].filter((item) => !dismissedFindingIds.has(item.id));
  const questionsForCopy = suggestedQuestions
    .map((item, index) => `${index + 1}. ${item.question}`)
    .join("\n");

  async function copySuggestedQuestions() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard access is unavailable.");
      }
      await navigator.clipboard.writeText(questionsForCopy);
      setCopyStatus("Suggested questions copied.");
    } catch {
      setCopyStatus(
        "Could not access the clipboard. Select the questions and copy them manually.",
      );
    }
  }

  async function submitAnswers(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answers = answerText.trim();
    if (!answers) return;

    const questionText = suggestedQuestions
      .map(
        (item, index) =>
          `${index + 1}. [${item.category}] ${item.question}`,
      )
      .join("\n");
    const followUpPrompt = [
      "Original user prompt:",
      reportData.requestText,
      "Questions suggested by the original report:",
      questionText,
      "User's answers to the questions:",
      answers,
    ].join("\n\n");

    setSubmitError("");
    setIsSubmittingAnswers(true);
    setFollowUpReport(null);
    try {
      const analysis = await analyzePrompt(followUpPrompt);
      setFollowUpReport({
        requestText: followUpPrompt,
        references: reportData.references,
        sourceFileName: null,
        analysis,
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while updating the report.",
      );
    } finally {
      setIsSubmittingAnswers(false);
    }
  }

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
      </header>

      <AnalysisReport
        data={data}
        heading="User input report"
        idPrefix="user-input"
        inputTitle="Original request"
        dismissedFindingIds={dismissedFindingIds}
        onDismissFinding={(id) =>
          setDismissedFindingIds((current) => new Set(current).add(id))
        }
      />

      {suggestedQuestions.length ? (
        <section
          className="report-follow-up"
          aria-labelledby="report-follow-up-title"
          aria-busy={isSubmittingAnswers}
        >
          <div className="report-follow-up-heading">
            <div>
              <h2 id="report-follow-up-title">Answer the suggested questions</h2>
              <p>
                Clarify the open points, then submit your answers for a second
                analysis of the original prompt and your clarifications.
              </p>
            </div>
          </div>
          <div className="report-follow-up-grid">
            <section
              className="report-follow-up-panel"
              aria-labelledby="report-suggested-questions-title"
            >
              <div className="report-follow-up-panel-heading">
                <h3 id="report-suggested-questions-title">
                  Questions from the report
                </h3>
                <button
                  className="button secondary report-copy-questions"
                  type="button"
                  onClick={copySuggestedQuestions}
                >
                  Copy all questions
                </button>
              </div>
              <ol className="report-suggested-questions">
                {suggestedQuestions.map((item) => (
                  <li key={item.id}>
                    <span className={`report-question-category ${item.category.toLowerCase()}`}>
                      {item.category}
                    </span>
                    <span className={`report-priority ${item.priority}`}>
                      {item.priority} priority
                    </span>
                    <strong>{item.title}</strong>
                    <p>{item.question}</p>
                  </li>
                ))}
              </ol>
              {copyStatus ? (
                <p className="report-follow-up-status" role="status">
                  {copyStatus}
                </p>
              ) : null}
            </section>

            <form
              className="report-follow-up-panel report-answers-form"
              onSubmit={submitAnswers}
            >
              <label htmlFor="report-user-answers">Your answers</label>
              <p className="report-answer-help">
                Answer in the same order as the questions, or include their
                numbers so each answer is clear.
              </p>
              <textarea
                id="report-user-answers"
                value={answerText}
                onChange={(event) => setAnswerText(event.currentTarget.value)}
                placeholder="Type or paste your answers here..."
                rows={8}
                disabled={isSubmittingAnswers}
              />
              <p className="report-answer-disclosure">
                Submitting sends the original prompt, suggested questions, and
                your answers to Google Gemini for another analysis. API use may
                incur charges.
              </p>
              {isSubmittingAnswers ? (
                <p className="report-follow-up-status" role="status">
                  Detailed Analysis is being done, Your Patience is impressive!
                </p>
              ) : null}
              {submitError ? (
                <p className="report-follow-up-status error" role="alert">
                  {submitError}
                </p>
              ) : null}
              <div className="report-answer-actions">
                <button
                  className="button primary"
                  type="submit"
                  disabled={!answerText.trim() || isSubmittingAnswers}
                >
                  {isSubmittingAnswers ? "Updating report…" : "Submit answers"}
                </button>
              </div>
            </form>
          </div>
        </section>
      ) : null}

      {followUpReport ? (
        <AnalysisReport
          data={followUpReport}
          heading="Report with your answers"
          idPrefix="answered"
          inputTitle="Original prompt and answers"
        />
      ) : null}

      <div className="report-actions">
        <Link className="button secondary" to={routes.home.href}>
          Back to prompt
        </Link>
      </div>
    </div>
  );
}
