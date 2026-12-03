"use client";

import {
  Users,
  Activity,
  ShieldCheck,
  Server,
  Wrench,
} from "lucide-react";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";

const PLACEHOLDER_STATS = [
  {
    label: "Total Users",
    value: "—",
    hint: "Connect API later",
    icon: Users,
    accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    label: "Active Sessions",
    value: "—",
    hint: "Connect API later",
    icon: Activity,
    accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    label: "Admin Role",
    value: "Verified",
    hint: "RBAC Guard Active",
    icon: ShieldCheck,
    accent: "text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20",
  },
  {
    label: "System Status",
    value: "Online",
    hint: "Placeholder panel",
    icon: Server,
    accent: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
  },
];

export default function AdminPage() {
  const { data: profile } = useProfileQuery();

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1.5">
              <ShieldCheck className="h-4 w-4" />
              Administrator Workspace
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Welcome back, {profile?.name || "Admin"}
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Đây là layout tạm dành riêng cho tài khoản quyền{" "}
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">ADMIN</span>.
              Bạn có thể phát triển thêm các chức năng quản trị tại thư mục{" "}
              <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-xs">
                app/admin/
              </code>
              .
            </p>
          </div>
        </div>
      </div>

      {/* Placeholder Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {PLACEHOLDER_STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 flex items-start justify-between shadow-xs"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  {stat.label}
                </p>
                <p className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-2">
                  {stat.value}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  {stat.hint}
                </p>
              </div>
              <div className={`p-2.5 rounded-xl border ${stat.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Temporary Placeholder Content Area */}
      <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/30 p-10 flex flex-col items-center justify-center text-center gap-3">
        <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
          <Wrench className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
          Admin Modules Coming Soon
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md">
          Khu vực nội dung quản trị (Quản lý người dùng, phân quyền, thống kê hệ thống...) sẽ được xây dựng tại đây.
        </p>
      </div>
    </div>
  );
}
