"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getCookie } from "@/lib/cookies";
import { extractRoleFromJwt, isAdminRole } from "@/lib/auth-role";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";

/**
 * Prevents ADMIN accounts from accessing normal USER app pages (e.g. /, /profile).
 * Guests and USER accounts render normally without interruption.
 */
export default function UserOnlyGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isRedirectingAdmin, setIsRedirectingAdmin] = useState(false);
  const hasRedirectedRef = useRef(false);
  const { data: profile } = useProfileQuery();

  useEffect(() => {
    const token = getCookie("token");
    if (!token) return;

    const jwtRole = extractRoleFromJwt(token);
    if (isAdminRole(jwtRole) || isAdminRole(profile?.role)) {
      setIsRedirectingAdmin(true);
      if (!hasRedirectedRef.current) {
        hasRedirectedRef.current = true;
        router.replace("/admin");
      }
    }
  }, [profile, router]);

  if (isRedirectingAdmin || isAdminRole(profile?.role)) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center gap-3 text-zinc-600 dark:text-zinc-400">
        <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
        <p className="text-sm font-semibold">Redirecting to Admin Panel...</p>
      </div>
    );
  }

  return <>{children}</>;
}
