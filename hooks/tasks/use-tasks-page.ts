"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";

export function useTasksPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/tasks");
    }
  }, [isMounted, hasToken, router]);

  return {
    isCheckingAuth,
  };
}

export type UseTasksPageReturn = ReturnType<typeof useTasksPage>;
