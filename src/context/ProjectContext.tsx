import {
  createContext,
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
} from "../types/project";

interface ProjectContextValue {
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

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [project, setProject] = useState<WorkspaceProject | null>(null);
  const [draftRequest, setDraftRequest] = useState("");
  const [reviewedFindingIds, setReviewedFindingIds] = useState<Set<string>>(
    new Set(),
  );
  const [briefDraft, setBriefDraft] = useState<BriefDraft | null>(null);
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>([]);
  const [clientQuestions, setClientQuestions] = useState<ClientQuestion[]>([]);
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
  const value = {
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
                    ? "source-confirmed"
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
