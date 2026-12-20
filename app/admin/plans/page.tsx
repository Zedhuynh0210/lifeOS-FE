"use client";

import AdminPlansView from "@/components/admin/admin-plans-view";
import { useAdminPlans } from "@/hooks/admin/use-admin-plans";

export default function AdminPlansPage() {
  const adminPlans = useAdminPlans();
  return <AdminPlansView {...adminPlans} />;
}
