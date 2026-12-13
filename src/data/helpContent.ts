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
    question: "What is BriefReady?",
    answer:
      "BriefReady is designed to turn unclear client requests into clear, actionable project briefs. Today, you can explore public guides and predefined project examples. The workspace for your own requests is planned.",
  },
  {
    id: "analyze-request",
    topic: "Getting started",
    question: "How do I analyze a client request?",
    answer:
      "Live request analysis is not available in these public pages. Use the Examples page to inspect predefined findings, or copy a sample request. The planned journey will begin with workspace personalization, followed by the workspace overview and request analysis.",
  },
  {
    id: "account",
    topic: "Getting started",
    question: "Is an account required?",
    answer:
      "No account is required for the public website. There is no login, registration or authentication flow. The planned workspace is also intended to work without a required account; its implementation is still pending.",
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
      "The current public previews are read-only examples, not a document editor. Editable project briefs, deliverables and client questions are planned for the independent workspace.",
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
    question: "Can I use BriefReady on mobile?",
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
    question: "Can I install BriefReady?",
    answer:
      "Installation as a Progressive Web App is planned. There is no active install button, APK, EXE or app-store download. You can use the public pages in a browser and bookmark them for later.",
  },
  {
    id: "offline",
    topic: "Installation",
    question: "Does BriefReady work offline or sync across devices?",
    answer:
      "Offline operation and cross-device synchronization are not implemented. Use a connection to the website’s host. Do not rely on a cached page as an offline application.",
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
      "Browser-based, rule-driven analysis is the intended architecture. That engine is not connected to these public pages. Processing and storage information must be reviewed again when the real workspace is implemented.",
  },
  {
    id: "limitations",
    topic: "Product limitations",
    question: "What is available today, and what is still planned?",
    answer:
      "Available: independent public pages, interactive predefined examples, evidence inspection, sample copying, device previews and this searchable help center. Planned: workspace personalization, live analysis, editable outputs, project persistence and installation.",
  },
  {
    id: "accuracy",
    topic: "Product limitations",
    question: "Does a structured brief guarantee a correct interpretation?",
    answer:
      "No. A structured brief is a starting point for human review and client discussion. These examples do not demonstrate measured accuracy, and BriefReady does not promise error-free interpretations.",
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
