"use client";

import DashboardOverviewView from "@/components/dashboard/dashboard-overview-view";
import { useDashboardOverview } from "@/hooks/dashboard/use-dashboard-overview";

export default function DashboardOverviewPage() {
  const overview = useDashboardOverview();

  return <DashboardOverviewView {...overview} />;
}
