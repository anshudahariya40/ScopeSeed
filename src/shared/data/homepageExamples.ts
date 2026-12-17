import { projectExamples } from "./projectExamples";
export type Status = "confirmed" | "unclear" | "missing";
export const statusLabels = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "Missing",
};
export const statusIcons = { confirmed: "✓", unclear: "?", missing: "−" };
export const review = {
  confirmed: projectExamples[0].findings
    .filter((item) => item.status === "confirmed")
    .map((item) => item.title),
  unclear: projectExamples[0].findings
    .filter((item) => item.status === "unclear")
    .map((item) => item.title),
  missing: projectExamples[0].findings
    .filter((item) => item.status === "missing")
    .map((item) => item.title),
};
export const findings: {
  title: string;
  phrase: string | null;
  status: Status;
  explanation: string;
  action: string;
}[] = [
  {
    title: "Online payment",
    phrase: "online payment",
    status: "confirmed",
    explanation:
      "The client explicitly asks to accept payments online. The requirement is clear; the provider is still undecided.",
    action: "Include online payment in the project scope.",
  },
  {
    title: "Premium appearance",
    phrase: "premium",
    status: "unclear",
    explanation:
      "“Premium” describes a feeling, but does not define a visual direction or an acceptance criterion.",
    action:
      "Ask for two or three reference websites and what the client likes about them.",
  },
  {
    title: "Delivery urgency",
    phrase: "ASAP",
    status: "unclear",
    explanation:
      "The client signals urgency without giving an agreed delivery date.",
    action: "Agree on an exact deadline and the priorities for launch.",
  },
  {
    title: "Payment provider",
    phrase: null,
    status: "missing",
    explanation: "Not specified in the original request.",
    action:
      "Ask which payment provider and payment methods the website should support.",
  },
];
export const audiences = [
  {
    name: "Freelancer",
    title: "Agree on the scope before the quote.",
    description:
      "Prepare pricing around confirmed scope, and clarify deadlines and revision expectations before committing.",
    concerns: ["What is included?", "When is it due?", "How many revisions?"],
    short: "A clearer scope. A better starting conversation.",
    accent: "freelancer",
  },
  {
    name: "Developer",
    title: "Know what you are building.",
    description:
      "Separate functional requirements from open technical decisions and implementation constraints.",
    concerns: [
      "Which features are required?",
      "Which provider?",
      "What are the constraints?",
    ],
    short: "Defined requirements before the first line of code.",
    accent: "developer",
  },
  {
    name: "Agency",
    title: "Get everyone working from the same brief.",
    description:
      "Align deliverables, assign responsibilities and agree on approval criteria with your client.",
    concerns: [
      "Who provides the content?",
      "Who approves?",
      "What counts as complete?",
    ],
    short: "Shared direction for your team and your client.",
    accent: "agency",
  },
  {
    name: "Client",
    title: "Make your expectations easier to understand.",
    description:
      "Turn your ideas into clear expectations and understandable project direction, together with your project team.",
    concerns: [
      "What will I receive?",
      "What do I need to decide?",
      "What happens next?",
    ],
    short: "Your ideas, expressed in a plan everyone understands.",
    accent: "client",
  },
];
