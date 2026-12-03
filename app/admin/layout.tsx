import type { Metadata } from "next";
import AdminLayoutShell from "@/components/admin/admin-layout-shell";

export const metadata: Metadata = {
  title: "Admin Panel - LifeOS",
  description: "LifeOS administration workspace",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AdminLayoutShell>{children}</AdminLayoutShell>;
}
