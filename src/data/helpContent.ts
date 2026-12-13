export const helpTopics = [
  "Getting started",
  "Understanding requirements",
  "Project outputs",
  "Appearance and accessibility",
  "Installation",
  "Privacy",
  "Product limitations",
] as const;
export type HelpTopic = (typeof helpTopics)[number];
export type HelpArticle = {
  id: string;
  topic: HelpTopic;
  question: string;
  answer: string;
};
export const helpContent: HelpArticle[] = [
  {
    id: "what-is-briefready",
    topic: "Getting started",
    question: "What is ScopeSeed?",
    answer:
      "ScopeSeed turns unclear client requests into clear, actionable project briefs. Public guides and predefined examples are live, along with the independent workspace and editable demonstration outputs. Live analysis is not connected yet.",
  },
  {
    id: "analyze-request",
    topic: "Getting started",
    question: "How do I analyze a client request?",
    answer:
      "Live request analysis is not connected yet. Use the Examples page for predefined findings or the workspace analyzer for a clearly labeled frontend integration boundary.",
  },
  {
    id: "account",
    topic: "Getting started",
    question: "Is an account required?",
    answer:
      "No account is required. There is no login, registration or authentication flow, and personalization does not restrict workspace access.",
  },
  {
    id: "confirmed",
    topic: "Understanding requirements",
    question: "What does Confirmed mean?",
    answer:
      "Confirmed means the client explicitly stated the information. A confirmed requirement can still have unresolved details: online payment may be confirmed while the payment provider is missing. Explicit exclusions are also confirmed information, but are not deliverables.",
  },
  {
    id: "unclear",
    topic: "Understanding requirements",
    question: "What does Unclear mean?",
    answer:
      "Unclear means wording is vague, conditional or conflicting. For example, premium does not define a visual standard, and add login if needed leaves the requirement conditional. Ask a specific clarification question.",
  },
  {
    id: "missing",
    topic: "Understanding requirements",
    question: "What does Missing mean?",
    answer:
      "Missing identifies an important decision that was not specified in the request. It has no supporting source quote. The examples show Not specified in the original request instead of inventing evidence.",
  },
  {
    id: "edit-brief",
    topic: "Project outputs",
    question: "Can I edit my project brief?",
    answer:
      "Public previews remain read-only examples. The independent workspace provides editable briefs, deliverables and client questions using the current session state.",
  },
  {
    id: "review",
    topic: "Project outputs",
    question: "Why should I review the generated information?",
    answer:
      "Interpretations can miss context, and unclear requirements need agreement with the client. Check source evidence, confirm decisions and edit the final scope before using any project output. The current previews are predefined; they are not generated from your input.",
  },
  {
    id: "copy",
    topic: "Project outputs",
    question: "What can I copy from the Examples page?",
    answer:
      "Copy Sample Request copies the selected category’s original request. Your browser may block clipboard access; if it does, a selectable text field appears so you can copy manually. It does not start an analysis or save a project.",
  },
  {
    id: "mobile",
    topic: "Appearance and accessibility",
    question: "Can I use ScopeSeed on mobile?",
    answer:
      "Yes, the public pages adapt to mobile screens. Use Menu to navigate, select one finding at a time and use the output tabs. A separate mobile app is not required.",
  },
  {
    id: "appearance",
    topic: "Appearance and accessibility",
    question: "How do I switch appearance?",
    answer:
      "Use the appearance selector in the header to choose Light, Dark or System. System follows your operating system’s preference. The choice stays consistent across pages for this browser session. Switching appearance does not reset your current selections or FAQ search.",
  },
  {
    id: "keyboard",
    topic: "Appearance and accessibility",
    question: "Can I explore the pages with a keyboard?",
    answer:
      "Use Tab to move through controls and Enter or Space to activate buttons. Use Left and Right arrows, Home and End within tab groups. Escape closes the mobile menu and returns focus to its button. Reduced-motion preferences are respected.",
  },
  {
    id: "install",
    topic: "Installation",
    question: "Can I install ScopeSeed?",
    answer:
      "ScopeSeed includes a web manifest and production service worker. Install availability depends on the browser and secure hosting environment. No APK, EXE or app-store download is provided.",
  },
  {
    id: "offline",
    topic: "Installation",
    question: "Does ScopeSeed work offline or sync across devices?",
    answer:
      "The production application shell may be available offline after a successful service worker install. Project documents remain session-memory-only, and cross-device synchronization is not implemented.",
  },
  {
    id: "project-information",
    topic: "Privacy",
    question: "How is my project information handled?",
    answer:
      "The public examples use bundled sample data and do not accept client requests. No analysis API is called. FAQ search and example selections stay in React memory and reset when their page is left or reloaded. Do not paste confidential client information into the FAQ search.",
  },
  {
    id: "stored-information",
    topic: "Privacy",
    question: "What information is stored by these pages?",
    answer:
      "The application stores only your appearance preference in sessionStorage for the current browser tab’s session. It does not store client requests, FAQ queries or example selections in browser storage. Copy Sample Request writes the chosen sample text to your device clipboard only when you ask. Normal browser and hosting behavior is separate from this application storage.",
  },
  {
    id: "processing",
    topic: "Privacy",
    question: "Where will request analysis happen?",
    answer:
      "Browser-based, rule-driven analysis is the intended architecture. No live analysis engine is currently connected to the workspace, so the application reports that integration boundary honestly.",
  },
  {
    id: "limitations",
    topic: "Product limitations",
    question: "What is available today, and what is still planned?",
    answer:
      "Available: public pages, predefined examples, workspace personalization, evidence review, editable demonstration outputs, final copying and browser-supported PWA resources. Not available: live analysis, backend storage and cross-device synchronization.",
  },
  {
    id: "accuracy",
    topic: "Product limitations",
    question: "Does a structured brief guarantee a correct interpretation?",
    answer:
      "No. A structured brief is a starting point for human review and client discussion. These examples do not demonstrate measured accuracy, and ScopeSeed does not promise error-free interpretations.",
  },
];

export function searchHelp(query: string, topic: HelpTopic | "All topics") {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return helpContent.filter((article) => {
    const text =
      `${article.question} ${article.answer} ${article.topic}`.toLowerCase();
    return (
      (topic === "All topics" || article.topic === topic) &&
      terms.every((term) => text.includes(term))
    );
  });
}
