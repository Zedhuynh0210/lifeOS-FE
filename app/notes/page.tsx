"use client";

import { FileText } from "lucide-react";
import WorkspacePlaceholder from "@/components/workspace/workspace-placeholder";

export default function NotesPage() {
  return (
    <WorkspacePlaceholder
      title="My Notes"
      description="Không gian ghi chú và lưu trữ kiến thức cá nhân dành cho tài khoản USER."
      readyTitle="Note Workspace Ready"
      readyDescription="Sẵn sàng tích hợp trình soạn thảo Markdown, thư mục ghi chú và tìm kiếm tại"
      routePath="/notes"
      filePathHint="app/notes/page.tsx"
      icon={<FileText className="h-5 w-5" />}
      accentClass="bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20"
    />
  );
}
