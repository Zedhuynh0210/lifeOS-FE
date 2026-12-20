import {
  FileText,
  Flame,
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
}

export const LANDING_NAV_LINKS = [
  { name: "Overview", href: "#overview" },
  { name: "Tasks", href: "#tasks" },
  { name: "Habits", href: "#habits" },
  { name: "Notes", href: "#notes" },
] as const;

export const USER_MENU_ITEMS: NavMenuItem[] = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Task", href: "/tasks", icon: ListTodo },
  { name: "Note", href: "/notes", icon: FileText },
  { name: "Habit", href: "/habits", icon: Flame },
  { name: "Expense", href: "/expenses", icon: Wallet },
  { name: "Friends", href: "/friends", icon: Users },
  { name: "Chat", href: "/chat", icon: MessageCircle },
  { name: "Meetings", href: "/meetings", icon: Video },
];

export const USER_MENU_HREFS = USER_MENU_ITEMS.map((item) => item.href);
