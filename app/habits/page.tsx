"use client";

import { Flame } from "lucide-react";
import WorkspacePlaceholder from "@/components/workspace/workspace-placeholder";

export default function HabitsPage() {
  return (
    <WorkspacePlaceholder
      title="My Habits"
      description="Theo dõi thói quen hàng ngày và duy trì chuỗi streak dành cho tài khoản USER."
      readyTitle="Habit Workspace Ready"
      readyDescription="Sẵn sàng tích hợp lịch check-in thói quen, biểu đồ streak và thống kê tiến độ tại"
      routePath="/habits"
      filePathHint="app/habits/page.tsx"
      icon={<Flame className="h-5 w-5" />}
      accentClass="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
    />
  );
}
