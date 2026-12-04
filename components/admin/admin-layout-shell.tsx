"use client";

import AdminLayoutView from "@/components/admin/admin-layout-view";
import { useAdminLayout } from "@/hooks/admin/use-admin-layout";

export default function AdminLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const layout = useAdminLayout();

  return <AdminLayoutView {...layout}>{children}</AdminLayoutView>;
}
