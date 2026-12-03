"use client";

import { ListTodo } from "lucide-react";
import WorkspacePlaceholder from "@/components/workspace/workspace-placeholder";

export default function TasksPage() {
  return (
    <WorkspacePlaceholder
      title="My Tasks"
      description="Không gian quản lý công việc hàng ngày dành cho tài khoản USER."
      readyTitle="Task Workspace Ready"
      readyDescription="Sẵn sàng tích hợp danh sách Task, tạo mới, lọc trạng thái và API quản lý công việc tại"
      routePath="/tasks"
      filePathHint="app/tasks/page.tsx"
      icon={<ListTodo className="h-5 w-5" />}
      accentClass="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20"
    />
  );
}
