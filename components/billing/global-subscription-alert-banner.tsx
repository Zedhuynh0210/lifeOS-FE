"use client";

import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, AlertTriangle, ArrowRight, Crown, X } from "lucide-react";
import { useSubscriptionAlertStore } from "@/hooks/use-subscription-alert-store";
import { subscriptionAlertStore } from "@/store/subscription-alert-store";

export default function GlobalSubscriptionAlertBanner() {
  const router = useRouter();
  const pathname = usePathname();
  const { alert } = useSubscriptionAlertStore();

  if (!alert) return null;

  // Avoid covering login/register/verify auth pages
  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/verify"
  ) {
    return null;
  }

  const isExpired = alert.kind === "EXPIRED";

  const handleAction = () => {
    if (pathname === "/billing" || pathname === "/pricing") {
      const target = document.getElementById("pricing-plans");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    router.push("/billing");
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[78px] left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none"
    >
      <div
        className={`pointer-events-auto max-w-5xl mx-auto rounded-2xl border px-4 py-3 shadow-lg backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isExpired
            ? "border-rose-500/45 bg-rose-50/95 dark:bg-rose-950/92 text-rose-950 dark:text-rose-100 shadow-rose-500/10"
            : "border-amber-400/55 bg-amber-50/95 dark:bg-amber-950/92 text-amber-950 dark:text-amber-100 shadow-amber-500/10"
        }`}
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div
            className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
              isExpired
                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                : "bg-amber-500/20 text-amber-700 dark:text-amber-300"
            }`}
          >
            {isExpired ? (
              <AlertCircle className="h-5 w-5" />
            ) : (
              <AlertTriangle className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  isExpired
                    ? "bg-rose-500/20 text-rose-700 dark:text-rose-300"
                    : "bg-amber-500/25 text-amber-800 dark:text-amber-200"
                }`}
              >
                {isExpired ? "Plan Expired" : "Expiring Soon"}
              </span>
              {!isExpired && typeof alert.daysRemaining === "number" && (
                <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  {alert.daysRemaining === 0
                    ? "Expires today"
                    : `${alert.daysRemaining} day${alert.daysRemaining === 1 ? "" : "s"} left`}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs sm:text-[13px] font-medium leading-snug">
              {alert.message}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAction}
            className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-all active:scale-[0.98] cursor-pointer ${
              isExpired
                ? "bg-rose-600 hover:bg-rose-700 text-white"
                : "bg-amber-600 hover:bg-amber-700 text-white"
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
            <span>{isExpired ? "Upgrade Again" : "Renew Now"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => subscriptionAlertStore.dismiss()}
            aria-label="Dismiss notification banner"
            title="Dismiss"
            className={`h-9 w-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isExpired
                ? "text-rose-600/80 dark:text-rose-300 hover:bg-rose-500/15"
                : "text-amber-700/80 dark:text-amber-300 hover:bg-amber-500/15"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
