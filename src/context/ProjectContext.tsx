import { workspaceAnalysis } from "../utils/workspaceAnalysis";
import type { PromptAnalysis, ClarificationAnswer } from "../utils/promptReport";
import type { ProjectExample } from "../data/projectExamples";
import {
  createContext,
  useEffect,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type {
  BriefDraft,
  BriefDraftSection,
  DeliverableItem,
  ClientQuestion,
  HumanReviewItem,
  ChangeRequest,
  ChangeRequestStatus,
  WorkspaceProject,
  RequestDetails,
} from "../types/project";

interface ProjectContextValue {
  requestDetails: RequestDetails;
  setRequestDetails: (details: RequestDetails) => void;
  isSample: boolean;
  demoRequestStatus: "pending" | "accepted" | "declined" | "clarification";
  setDemoRequestStatus: (status: "pending" | "accepted" | "declined" | "clarification") => void;
  analysisResult: ProjectExample | null;
  clarificationAnswers: ClarificationAnswer[];
  analysisKey: string;
  importAnalysis: (analysis: PromptAnalysis, answers: ClarificationAnswer[], dismissed: string[], details?: RequestDetails) => void;
  project: WorkspaceProject | null;
  draftRequest: string;
  reviewedFindingIds: Set<string>;
  briefDraft: BriefDraft | null;
  deliverables: DeliverableItem[];
  clientQuestions: ClientQuestion[];
  humanReviewItems: Set<HumanReviewItem>;
  changeRequests: ChangeRequest[];
  setProject: (project: WorkspaceProject | null) => void;
  clearProject: () => void;
  setDraftRequest: (request: string) => void;
  toggleReviewedFinding: (id: string) => void;
  setBriefDraft: (draft: BriefDraft) => void;
  updateBriefSection: (section: BriefDraftSection) => void;
  updateBriefProjectTitle: (title: string) => void;
  setDeliverables: (items: DeliverableItem[]) => void;
  updateDeliverable: (item: DeliverableItem) => void;
  toggleDeliverable: (id: string) => void;
  removeDeliverable: (id: string) => void;
  resetDeliverable: (id: string) => void;
  setClientQuestions: (questions: ClientQuestion[]) => void;
  updateClientQuestion: (question: ClientQuestion) => void;
  removeClientQuestion: (id: string) => void;
  toggleHumanReviewItem: (item: HumanReviewItem) => void;
  invalidateHumanReview: () => void;
  addChangeRequest: (request: Omit<ChangeRequest, "id" | "createdInSession">) => void;
  updateChangeRequestStatus: (id: string, status: ChangeRequest["status"]) => void;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export function ProjectProvider({ children, initialExample }: { children: ReactNode; initialExample?: ProjectExample }) {
  const [requestDetails, setRequestDetails] = useState<RequestDetails>({ title: "", clientName: "", clientEmail: "", references: [] });
  const [demoRequestStatus, setDemoRequestStatus] = useState<"pending" | "accepted" | "declined" | "clarification">("pending");
  const [analysisResult, setAnalysisResult] = useState<ProjectExample | null>(initialExample ?? null);
  const [clarificationAnswers, setClarificationAnswers] = useState<ClarificationAnswer[]>([]);
  const [analysisKey, setAnalysisKey] = useState("");
  const [project, setProject] = useState<WorkspaceProject | null>(initialExample ? {
    title: initialExample.title, originalRequest: initialExample.request, workflowStage: "requirements",
    confirmedCount: initialExample.findings.filter(f => f.status === "confirmed").length,
    unclearCount: initialExample.findings.filter(f => f.status === "unclear").length,
    missingCount: initialExample.findings.filter(f => f.status === "missing").length, reviewStatus: "not-started",
  } : null);
  const [draftRequest, setDraftRequest] = useState(initialExample?.request ?? "");
  const [reviewedFindingIds, setReviewedFindingIds] = useState<Set<string>>(
    new Set(),
  );
  const [briefDraft, setBriefDraft] = useState<BriefDraft | null>(initialExample ? {
    projectTitle: initialExample.title, originalProjectTitle: initialExample.title, basedOnRequest: initialExample.request, userModified: false,
    sections: [{ id: "overview", title: "Project overview", text: initialExample.summary, originalText: initialExample.summary, origin: "source-confirmed" },
      ...initialExample.findings.map(f => ({ id: f.id, title: f.title, text: f.explanation, originalText: f.explanation,
        origin: f.exclusion ? "out-of-scope" as const : f.status === "confirmed" ? "source-confirmed" as const : f.status, findingId: f.id }))],
  } : null);
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>(initialExample?.findings.filter(f => f.status === "confirmed" && !f.exclusion).map(f => ({
    id: `sample-${f.id}`, title: f.title, originalTitle: f.title, description: f.explanation, originalDescription: f.explanation,
    origin: "source-confirmed", findingId: f.id, active: true, checked: false,
  })) ?? []);
  const [clientQuestions, setClientQuestions] = useState<ClientQuestion[]>(initialExample?.findings.filter(f => f.status !== "confirmed").map(f => ({
    id: `sample-${f.id}`, wording: f.question, originalWording: f.question, priority: "unassigned", category: f.status,
    explanation: f.explanation, origin: "generated", findingId: f.id, response: "", resolution: "open", active: true,
  })) ?? []);
  const [humanReviewItems, setHumanReviewItems] =
    useState<Set<HumanReviewItem>>(new Set());
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const invalidateHumanReview = () =>
    setHumanReviewItems((current) => (current.size ? new Set() : current));
  const toggleHumanReviewItem = (item: HumanReviewItem) => {
    setHumanReviewItems((current) => {
      const next = new Set(current);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });
  };
  const toggleReviewedFinding = (id: string) => {
    setReviewedFindingIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  useEffect(() => {
    if (!project && !briefDraft && !deliverables.length && !clientQuestions.length && !draftRequest && !requestDetails.title && !requestDetails.clientName && !requestDetails.clientEmail && !requestDetails.references.length) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [project, briefDraft, deliverables.length, clientQuestions.length, draftRequest, requestDetails]);
  const value = {
    requestDetails, setRequestDetails, isSample: Boolean(initialExample), demoRequestStatus,
    setDemoRequestStatus: (status: typeof demoRequestStatus) => { if (initialExample) setDemoRequestStatus(status); },
    analysisResult, clarificationAnswers, analysisKey,
    importAnalysis: (analysis: PromptAnalysis, answers: ClarificationAnswer[], dismissed: string[], details?: RequestDetails) => {
      const key = JSON.stringify([analysis, answers, [...dismissed].sort()]);
      if (key === analysisKey) return;
      const imported = workspaceAnalysis(analysis, answers, dismissed);
      setRequestDetails(details ?? { title: "", clientName: "", clientEmail: "", references: [] });
      if (details?.title.trim()) {
        imported.brief.projectTitle = details.title.trim();
        imported.brief.originalProjectTitle = details.title.trim();
      }
      setAnalysisKey(key);
      setAnalysisResult(imported.result);
      setClarificationAnswers(answers);
      setProject({ title: details?.title.trim() || analysis.goal, originalRequest: analysis.original_request, workflowStage: "requirements",
        confirmedCount: imported.result.findings.filter(f => f.status === "confirmed").length,
        unclearCount: imported.result.findings.filter(f => f.status === "unclear").length,
        missingCount: imported.result.findings.filter(f => f.status === "missing").length, reviewStatus: "not-started" });
      setDraftRequest(analysis.original_request);
      setBriefDraft(imported.brief);
      setDeliverables(imported.deliverables);
      setClientQuestions(imported.questions);
      setReviewedFindingIds(new Set());
      setHumanReviewItems(new Set());
      setChangeRequests([]);
    },
    project,
    draftRequest,
    reviewedFindingIds,
    briefDraft,
    deliverables,
    clientQuestions,
    humanReviewItems,
    changeRequests,
    setProject,
    clearProject: () => {
      setRequestDetails({ title: "", clientName: "", clientEmail: "", references: [] });
      setAnalysisResult(null);
      setClarificationAnswers([]);
      setAnalysisKey("");
      setProject(null);
      setDraftRequest("");
      setReviewedFindingIds(new Set());
      setBriefDraft(null);
      setDeliverables([]);
      setClientQuestions([]);
      setHumanReviewItems(new Set());
      setChangeRequests([]);
    },
    setDraftRequest,
    toggleReviewedFinding,
    setBriefDraft,
    updateBriefSection: (section: BriefDraftSection) => {
      invalidateHumanReview();
      setBriefDraft((current) => {
        if (!current) return current;
        return {
          ...current,
          userModified: true,
          sections: current.sections.map((item) =>
            item.id === section.id ? section : item,
          ),
        };
      });
    },
    updateBriefProjectTitle: (title: string) => {
      invalidateHumanReview();
      setBriefDraft((current) =>
        current
          ? { ...current, projectTitle: title, userModified: true }
          : current,
      );
    },
    setDeliverables,
    updateDeliverable: (item: DeliverableItem) => {
      invalidateHumanReview();
      setDeliverables((current) =>
        current.map((deliverable) =>
          deliverable.id === item.id ? item : deliverable,
        ),
      );
    },
    toggleDeliverable: (id: string) => {
      invalidateHumanReview();
      setDeliverables((current) =>
        current.map((item) =>
          item.id === id ? { ...item, checked: !item.checked } : item,
        ),
      );
    },
    removeDeliverable: (id: string) => {
      invalidateHumanReview();
      setDeliverables((current) =>
        current.map((item) =>
          item.id === id ? { ...item, active: false } : item,
        ),
      );
    },
    resetDeliverable: (id: string) => {
      invalidateHumanReview();
      setDeliverables((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                title: item.originalTitle,
                description: item.originalDescription,
                origin:
                  item.origin === "user-edited"
                    ? item.originalOrigin ?? "source-confirmed"
                    : item.origin,
              }
            : item,
        ),
      );
    },
    setClientQuestions,
    updateClientQuestion: (question: ClientQuestion) => {
      invalidateHumanReview();
      setClientQuestions((current) =>
        current.map((item) => (item.id === question.id ? question : item)),
      );
    },
    removeClientQuestion: (id: string) => {
      invalidateHumanReview();
      setClientQuestions((current) =>
        current.map((item) =>
          item.id === id ? { ...item, active: false } : item,
        ),
      );
    },
    toggleHumanReviewItem,
    invalidateHumanReview,
    addChangeRequest: (
      request: Omit<ChangeRequest, "id" | "createdInSession">,
    ) => {
      invalidateHumanReview();
      setChangeRequests((current) => [
        ...current,
        {
          ...request,
          id: `change-${current.length + 1}`,
          createdInSession: true,
        },
      ]);
    },
    updateChangeRequestStatus: (id: string, status: ChangeRequestStatus) => {
      invalidateHumanReview();
      setChangeRequests((current) =>
        current.map((request) =>
          request.id === id ? { ...request, status } : request,
        ),
      );
    },
  };
  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
}

// Kept beside its provider for a small shared application-state API.
// eslint-disable-next-line react-refresh/only-export-components
export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error("ProjectProvider is required");
  return context;
}
