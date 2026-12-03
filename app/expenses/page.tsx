"use client";

import { Wallet } from "lucide-react";
import WorkspacePlaceholder from "@/components/workspace/workspace-placeholder";

export default function ExpensesPage() {
  return (
    <WorkspacePlaceholder
      title="My Expenses"
      description="Quản lý thu chi, ngân sách và báo cáo tài chính cá nhân dành cho tài khoản USER."
      readyTitle="Expense Workspace Ready"
      readyDescription="Sẵn sàng tích hợp danh sách giao dịch, phân loại chi tiêu và biểu đồ ngân sách tại"
      routePath="/expenses"
      filePathHint="app/expenses/page.tsx"
      icon={<Wallet className="h-5 w-5" />}
      accentClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
    />
  );
}
