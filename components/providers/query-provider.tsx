"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import GlobalSubscriptionAlertBanner from "@/components/billing/global-subscription-alert-banner";
import GlobalUpgradeModal from "@/components/billing/global-upgrade-modal";
import GlobalCallOverlay from "@/components/call/global-call-overlay";
import GlobalMeetingRoom from "@/components/meetings/global-meeting-room";
import NotificationSocketProvider from "@/components/providers/notification-socket-provider";

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes: cache remains fresh, instant navigation
            gcTime: 1000 * 60 * 30, // 30 minutes in cache memory
            refetchOnWindowFocus: false, // Don't refetch on every window focus
            retry: 1, // Retry failed queries once before showing error
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <NotificationSocketProvider />
      <GlobalCallOverlay />
      <GlobalMeetingRoom />
      <GlobalSubscriptionAlertBanner />
      <GlobalUpgradeModal />
      {children}
    </QueryClientProvider>
  );
}
