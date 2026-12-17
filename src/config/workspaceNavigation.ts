import {
  BriefcaseBusiness,
  ClipboardCheck,
  Code2,
  FileCheck2,
  FileText,
  HelpCircle,
  Home,
  LayoutDashboard,
  ListChecks,
  MessageCircleQuestion,
  RefreshCcw,
  Settings,
  ArrowLeft,
  Plus,
  type LucideIcon,
} from "lucide-react";
import type { WorkingIdentity } from "../types/preferences";
import { adaptiveWorkspace } from "./adaptiveWorkspace";

export interface WorkspaceNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface WorkspaceNavGroup {
  label: string;
  items: WorkspaceNavItem[];
}

export const workspaceNavigation: WorkspaceNavGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/workspace", icon: LayoutDashboard },
      { label: "Assigned Projects", href: "/workspace/projects", icon: BriefcaseBusiness },
      { label: "Dependencies", href: "/workspace/dependencies", icon: Code2 },
      { label: "New Project", href: "/workspace/new", icon: Plus },
      {
        label: "Change Requests",
        href: "/workspace/changes",
        icon: RefreshCcw,
      },
    ],
  },
  {
    label: "Understand",
    items: [
      { label: "Analyze Request", href: "/workspace/analyze", icon: Code2 },
      {
        label: "Review Requirements",
        href: "/workspace/requirements",
        icon: ClipboardCheck,
      },
    ],
  },
  {
    label: "Create and Resolve",
    items: [
      { label: "Project Brief", href: "/workspace/brief", icon: FileText },
      {
        label: "Deliverables",
        href: "/workspace/deliverables",
        icon: ListChecks,
      },
      {
        label: "Client Questions",
        href: "/workspace/questions",
        icon: MessageCircleQuestion,
      },
      {
        label: "Review and Copy",
        href: "/workspace/review",
        icon: FileCheck2,
      },
    ],
  },
  {
    label: "Preferences and Support",
    items: [
      { label: "Settings", href: "/workspace/settings", icon: Settings },
      { label: "Help and Privacy", href: "/help", icon: HelpCircle },
      { label: "Return to Website", href: "/", icon: ArrowLeft },
    ],
  },
];

export const mobileDestinations = [
  { label: "Home", href: "/workspace", icon: Home },
  { label: "Analyze", href: "/workspace/analyze", icon: Code2 },
  { label: "Brief", href: "/workspace/brief", icon: BriefcaseBusiness },
  { label: "Tasks", href: "/workspace/deliverables", icon: ListChecks },
];

// Navigation personalizes existing destinations; server authorization remains separate.
export function navigationForRole(role: WorkingIdentity): WorkspaceNavGroup[] {
  const config = adaptiveWorkspace[role];
  const pages: Record<WorkingIdentity, string[]> = {
    freelancer: ["analyze", "requirements", "brief", "deliverables", "questions", "review", "changes"],
    agency: ["analyze", "requirements", "brief", "deliverables", "questions", "review", "changes"],
    client: ["analyze", "requirements", "questions", "changes", "review"],
    developer: ["projects", "analyze", "requirements", "dependencies", "brief", "deliverables", "questions", "changes", "review"],
    general: ["analyze", "requirements", "questions", "brief", "deliverables", "review"],
  };
  const allowed = new Set(["/workspace", "/workspace/settings", "/help", "/", ...pages[role].map(page => `/workspace/${page}`)]);
  return workspaceNavigation.map(group => ({
    ...group,
    items: group.items.filter(item => allowed.has(item.href)).map(item => ({
      ...item,
      label: item.href === "/workspace/review" && role === "developer" ? "Review and Handoff"
        : item.href === "/workspace/deliverables" && role === "general" ? "Checklist"
        : config.navigationLabels[item.href] ?? item.label,
    })),
  })).filter(group => group.items.length > 0);
}
