import {
  FileText,
  Flame,
  Layers,
  LayoutDashboard,
  ListTodo,
  MessageCircle,
  Users,
  Video,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavMenuItem {
  name: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  accent?: string;
}

export type DesktopNavEntry =
  | {
      id: string;
      kind: "link";
      name: string;
      href: string;
      icon: LucideIcon;
    }
  | {
      id: "workspace" | "social";
      kind: "group";
      name: string;
      icon: LucideIcon;
      items: NavMenuItem[];
    };

export const LANDING_NAV_LINKS = [
  { name: "Overview", href: "#overview" },
  { name: "Tasks", href: "#tasks" },
  { name: "Habits", href: "#habits" },
  { name: "Notes", href: "#notes" },
] as const;

export const WORKSPACE_MENU_ITEMS: NavMenuItem[] = [
  {
    name: "Task",
    href: "/tasks",
    icon: ListTodo,
    description: "Kanban board, subtasks & AI analysis",
    accent: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
  },
  {
    name: "Note",
    href: "/notes",
    icon: FileText,
    description: "Folders, markdown & quick notes",
    accent: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
  },
  {
    name: "Habit",
    href: "/habits",
    icon: Flame,
    description: "Daily/weekly streaks & rhythm",
    accent: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  },
  {
    name: "Expense",
    href: "/expenses",
    icon: Wallet,
    description: "Income, spending & breakdown",
    accent: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  },
];

export const SOCIAL_MENU_ITEMS: NavMenuItem[] = [
  {
    name: "Friends",
    href: "/friends",
    icon: Users,
    description: "Find friends & manage requests",
    accent: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
  },
  {
    name: "Chat",
    href: "/chat",
    icon: MessageCircle,
    description: "Direct, group messages & calls",
    accent: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
  },
  {
    name: "Meetings",
    href: "/meetings",
    icon: Video,
    description: "Live video rooms & team tasks",
    accent: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  },
];

export const DESKTOP_NAV_ENTRIES: DesktopNavEntry[] = [
  {
    id: "/dashboard",
    kind: "link",
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "workspace",
    kind: "group",
    name: "Workspace",
    icon: Layers,
    items: WORKSPACE_MENU_ITEMS,
  },
  {
    id: "social",
    kind: "group",
    name: "Social",
    icon: Users,
    items: SOCIAL_MENU_ITEMS,
  },
];

export const USER_MENU_ITEMS: NavMenuItem[] = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  ...WORKSPACE_MENU_ITEMS,
  ...SOCIAL_MENU_ITEMS,
];

export const USER_MENU_HREFS = USER_MENU_ITEMS.map((item) => item.href);

export function resolveActiveDesktopNavId(pathname: string): string | null {
  for (const entry of DESKTOP_NAV_ENTRIES) {
    if (entry.kind === "link" && pathname.startsWith(entry.href)) {
      return entry.id;
    }
    if (
      entry.kind === "group" &&
      entry.items.some((item) => pathname.startsWith(item.href))
    ) {
      return entry.id;
    }
  }
  return null;
}
