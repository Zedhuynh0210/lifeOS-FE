"use client";

import AdminFaceProfilesView from "@/components/admin/admin-face-profiles-view";
import { useAdminFaceProfiles } from "@/hooks/admin/use-admin-face-profiles";

export default function AdminFaceProfilesPage() {
  const state = useAdminFaceProfiles();
  return <AdminFaceProfilesView {...state} />;
}
