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
