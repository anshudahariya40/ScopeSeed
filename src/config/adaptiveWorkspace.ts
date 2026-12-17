import type {
  WorkingIdentity,
  WorkspaceCapability,
} from "../types/preferences";

export interface AdaptiveWorkspaceConfig {
  heading: string;
  description: string;
  guidance: string;
  accent: string;
  accentSoft: string;
  accentSurface: string;
  accentHighlight: string;
  primaryAction: string;
  shortcuts: Array<{ label: string; href: string }>;
  pageGuidance: Partial<
    Record<
      "analyze" | "requirements" | "brief" | "deliverables" | "questions" | "review",
      string
    >
  >;
  emptyState: string;
  capabilities: WorkspaceCapability[];
  navigationLabels: Partial<Record<string, string>>;
}

export const adaptiveWorkspace: Record<
  WorkingIdentity,
  AdaptiveWorkspaceConfig
> = {
  freelancer: {
    heading: "Define your scope. Protect your time.",
    description: "Turn client conversations into clear project expectations.",
    guidance:
      "Clarify scope, deadlines and revision expectations before committing to the work.",
    accent: "#008D91",
    accentSoft: "#77E8C5",
    accentSurface: "#073B43",
    accentHighlight: "#E1F2F0",
    primaryAction: "Shape the Project Brief",
    shortcuts: [
      { label: "Project Brief", href: "/workspace/brief" },
      { label: "Review Scope", href: "/workspace/requirements" },
      { label: "Client Questions", href: "/workspace/questions" },
      { label: "Change Requests", href: "/workspace/changes" },
      { label: "Final Review", href: "/workspace/review" },
    ],
    pageGuidance: {
      analyze: "Include the client's requested features, timeline and scope expectations.",
      requirements: "Focus on scope boundaries, conditional requirements and explicit exclusions.",
      brief: "Lead with scope, deliverables, timeline and revision expectations.",
      deliverables: "Keep delivered scope separate from unresolved expectations.",
      questions: "Ask first about scope, deadlines and responsibilities.",
      review: "Confirm that the brief clearly states what is included and excluded.",
    },
    emptyState: "Start with the client conversation. A clear scope prevents missed expectations.",
    capabilities: [
      "editOwnRequest",
      "editProfessionalBrief",
      "editProfessionalDeliverables",
      "createClarificationQuestions",
      "answerClarificationQuestions",
      "requestScopeChange",
      "reviewScopeChange",
      "copyProfessionalPackage",
    ],
    navigationLabels: {
      "/workspace/analyze": "Analyze Request",
      "/workspace/requirements": "Scope Review",
      "/workspace/brief": "Project Brief",
    },
  },
  developer: {
    heading: "Understand requirements. Build with clarity.",
    description:
      "Identify functionality, dependencies and unresolved technical decisions.",
    guidance:
      "Prioritize functional requirements, evidence and unresolved implementation constraints.",
    accent: "#347FA1",
    accentSoft: "#A5DCEB",
    accentSurface: "#102E43",
    accentHighlight: "#DDECF3",
    primaryAction: "Analyze a Request",
    shortcuts: [
      { label: "Analyze Request", href: "/workspace/analyze" },
      { label: "Requirement Review", href: "/workspace/requirements" },
      { label: "Deliverables", href: "/workspace/deliverables" },
      { label: "Client Questions", href: "/workspace/questions" },
    ],
    pageGuidance: {
      analyze: "Include functional requirements, integrations and technical constraints.",
      requirements: "Verify exact evidence and keep conditional functionality unresolved.",
      brief: "Emphasize functional requirements and unresolved implementation decisions.",
      deliverables: "Separate requested functionality from open technical decisions.",
      questions: "Ask about behavior, constraints and acceptance expectations.",
      review: "Check that evidence, requirements and technical gaps remain separate.",
    },
    emptyState: "Paste the request first. The evidence and open decisions guide the implementation.",
    capabilities: [
      "editOwnRequest",
      "editProfessionalBrief",
      "editProfessionalDeliverables",
      "createClarificationQuestions",
      "answerClarificationQuestions",
      "requestScopeChange",
      "copyProfessionalPackage",
    ],
    navigationLabels: {
      "/workspace/requirements": "Functional Requirements",
      "/workspace/brief": "Technical Brief",
      "/workspace/deliverables": "Implementation Deliverables",
      "/workspace/questions": "Technical Questions",
    },
  },
  agency: {
    heading: "Align expectations. Deliver with confidence.",
    description:
      "Organize project scope, responsibilities and delivery requirements.",
    guidance:
      "Prioritize deliverables, client responsibilities, content ownership and approval criteria.",
    accent: "#BF794B",
    accentSoft: "#F5CE8D",
    accentSurface: "#47352E",
    accentHighlight: "#F7DFC0",
    primaryAction: "Organize Deliverables",
    shortcuts: [
      { label: "Deliverables", href: "/workspace/deliverables" },
      { label: "Project Brief", href: "/workspace/brief" },
      { label: "Client Questions", href: "/workspace/questions" },
      { label: "Final Review", href: "/workspace/review" },
    ],
    pageGuidance: {
      analyze: "Identify deliverables, responsibilities and approval expectations.",
      requirements: "Review content ownership, responsibilities and acceptance criteria.",
      brief: "Make responsibilities and approval expectations understandable.",
      deliverables: "Keep delivery scope, responsibilities and exclusions explicit.",
      questions: "Ask who provides content, who approves and what is complete.",
      review: "Review scope, responsibilities and unresolved approval decisions.",
    },
    emptyState: "Begin with the shared scope. The brief helps everyone understand responsibilities.",
    capabilities: [
      "editOwnRequest",
      "editProfessionalBrief",
      "editProfessionalDeliverables",
      "createClarificationQuestions",
      "answerClarificationQuestions",
      "requestScopeChange",
      "reviewScopeChange",
      "copyProfessionalPackage",
    ],
    navigationLabels: {
      "/workspace/analyze": "Client Intake",
      "/workspace/requirements": "Scope Management",
      "/workspace/deliverables": "Delivery Planning",
      "/workspace/questions": "Client Clarifications",
    },
  },
  client: {
    heading: "Bring your idea to life.",
    description:
      "Describe your project, clarify your expectations and understand what happens next.",
    guidance:
      "Describe what you want to build and which expectations still need clarification.",
    accent: "#548B68",
    accentSoft: "#C1E0AE",
    accentSurface: "#19382F",
    accentHighlight: "#E1F2F0",
    primaryAction: "Describe Your Project",
    shortcuts: [
      { label: "My Requirements", href: "/workspace/requirements" },
      { label: "Questions & Answers", href: "/workspace/questions" },
      { label: "My Project Summary", href: "/workspace/review" },
      { label: "Request a Change", href: "/workspace/changes" },
    ],
    pageGuidance: {
      analyze: "Describe what you want to build and what you expect from the project.",
      requirements:
        "Confirmed means clearly requested. Unclear means more explanation is needed. Missing means it is not specified.",
      brief: "Read the plain-language summary and leave uncertain decisions marked for confirmation.",
      deliverables: "These are expected outcomes, not promises about work already completed.",
      questions: "Answer each question in plain language. Your response is recorded manually.",
      review: "Review each section as a draft, not as a completed or approved specification.",
    },
    emptyState: "Describe your project idea in your own words. ScopeSeed helps make it easier to understand.",
    capabilities: [
      "editOwnRequest",
      "answerClarificationQuestions",
      "recordProjectQuestion",
      "requestScopeChange",
      "copyClientSummary",
    ],
    navigationLabels: {
      "/workspace": "Overview",
      "/workspace/analyze": "Describe My Project",
      "/workspace/requirements": "My Requirements",
      "/workspace/questions": "Questions & Answers",
      "/workspace/brief": "My Project Summary",
      "/workspace/deliverables": "Expected Deliverables",
      "/workspace/review": "My Project Summary",
    },
  },
  general: {
    heading: "What would you like to clarify?",
    description:
      "Turn your ideas and notes into requirements you can review.",
    guidance: "Use the complete workflow to clarify scope and open decisions.",
    accent: "#32B8AE",
    accentSoft: "#77E8C5",
    accentSurface: "#124B5C",
    accentHighlight: "#E1F2F0",
    primaryAction: "New Analysis",
    shortcuts: [
      { label: "Analyze Request", href: "/workspace/analyze" },
      { label: "Requirement Review", href: "/workspace/requirements" },
      { label: "Project Brief", href: "/workspace/brief" },
      { label: "Final Review", href: "/workspace/review" },
    ],
    pageGuidance: {
      analyze: "Describe your idea or paste the original notes. Keep the wording that matters.",
      requirements: "Review confirmed, unclear and missing information.",
      brief: "Turn the reviewed requirements into an editable project draft.",
      deliverables: "Keep confirmed scope separate from open decisions.",
      questions: "Use clarification questions to resolve missing or unclear decisions.",
      review: "Review the combined drafts before sharing.",
    },
    emptyState: "Start with a project request or explore a predefined example.",
    capabilities: [
      "editOwnRequest",
      "editProfessionalBrief",
      "editProfessionalDeliverables",
      "createClarificationQuestions",
      "answerClarificationQuestions",
      "recordProjectQuestion",
      "copyProfessionalPackage",
    ],
    navigationLabels: { "/workspace": "Overview", "/workspace/analyze": "New Analysis", "/workspace/requirements": "Requirements", "/workspace/questions": "Clarifications", "/workspace/brief": "My Brief", "/workspace/deliverables": "Checklist", "/workspace/review": "Review & Copy" },
  },
};
