"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  LayoutDashboard,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import Navbar from "@/components/navbar";
import { formatVnDateTime } from "@/lib/date";
import type { UsePaymentResultReturn } from "@/hooks/billing/use-payment-result";

function formatVnd(amount: number, currency?: string): string {
  const upper = (currency || "VND").toUpperCase();
  if (upper === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(amount))}₫`;
}

function formatPlanLabel(planCode?: string | null): string {
  if (!planCode) return "Subscription Upgrade";
  return planCode
    .split("_")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join(" · ");
}

export default function PaymentResultView({
  mode,
  phase,
  orderCode,
  transaction,
  subscription,
  errorMessage,
  countdown,
  isRechecking,
  shouldAutoRedirect,
  handleRecheck,
  goToBilling,
  goToDashboard,
}: UsePaymentResultReturn) {
  const resolvedTier = subscription?.tier ?? transaction?.tier ?? null;
  const displayOrderCode = orderCode || String(transaction?.orderCode ?? "");

  const topBarGradient =
    phase === "paid"
      ? "from-emerald-500 via-teal-500 to-indigo-500"
      : phase === "cancelled"
        ? "from-zinc-400 via-zinc-500 to-zinc-600"
        : phase === "failed"
          ? "from-rose-500 via-red-500 to-orange-500"
          : phase === "pending"
            ? "from-amber-400 via-amber-500 to-orange-500"
            : "from-indigo-500 via-violet-500 to-indigo-500";

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col">
      <Navbar />
      <main className="relative flex-1 pt-28 pb-16 px-4 flex items-center justify-center overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[320px] rounded-full bg-gradient-to-r from-indigo-500/15 via-violet-500/10 to-emerald-500/12 blur-3xl"
      />

      <section className="relative w-full max-w-lg rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 shadow-2xl shadow-zinc-900/5 dark:shadow-black/50 overflow-hidden p-7 sm:p-9 text-center">
        <div
          className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${topBarGradient}`}
        />

        {/* Icon Badge */}
        <div className="flex justify-center">
          {phase === "verifying" && (
            <div className="h-16 w-16 rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          )}
          {phase === "paid" && (
            <div className="h-16 w-16 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center ring-4 ring-emerald-500/10">
              <CheckCircle2 className="h-9 w-9" />
            </div>
          )}
          {phase === "pending" && (
            <div className="h-16 w-16 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="h-8 w-8" />
            </div>
          )}
          {phase === "cancelled" && (
            <div className="h-16 w-16 rounded-2xl bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center">
              <XCircle className="h-9 w-9" />
            </div>
          )}
          {phase === "failed" && (
            <div className="h-16 w-16 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertCircle className="h-9 w-9" />
            </div>
          )}
        </div>

        {/* Title & Subtitle */}
        <h1 className="mt-5 text-2xl font-black tracking-tight text-zinc-950 dark:text-white">
          {phase === "verifying"
            ? mode === "cancel"
              ? "Cancelling payment..."
              : "Confirming your payment..."
            : phase === "paid"
              ? "Payment Successful!"
              : phase === "pending"
                ? "Payment is Processing"
                : phase === "cancelled"
                  ? "Payment Cancelled"
                  : "Payment Verification Failed"}
        </h1>

        <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {phase === "verifying"
            ? "Please wait a moment while we sync your transaction with PayOS."
            : phase === "paid"
              ? resolvedTier && resolvedTier !== "FREE"
                ? `Your account has been upgraded to LifeOS ${resolvedTier}. All new limits and features are now unlocked.`
                : "Your payment has been confirmed and your subscription is now active."
              : phase === "pending"
                ? "PayOS has not finalized this order yet. Click below to re-check in a few seconds."
                : phase === "cancelled"
                  ? "Your pending order has been cancelled. No charges were made to your account."
                  : errorMessage ||
                    "We could not verify this order. Please check your billing history."}
        </p>

        {/* Order Receipt Box */}
        {(displayOrderCode || transaction) && phase !== "verifying" && (
          <div className="mt-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 p-4 text-left space-y-2.5 text-xs">
            {displayOrderCode && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                  Order Code
                </span>
                <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                  #{displayOrderCode}
                </span>
              </div>
            )}

            {transaction?.planCode && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                  Plan
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400">
                  <Crown className="h-3.5 w-3.5" />
                  <span>{formatPlanLabel(transaction.planCode)}</span>
                </span>
              </div>
            )}

            {transaction && transaction.amount > 0 && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                  Amount
                </span>
                <span className="font-extrabold text-zinc-950 dark:text-white tabular-nums">
                  {formatVnd(transaction.amount, transaction.currency)}
                </span>
              </div>
            )}

            {transaction?.paidAt && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                  Paid At
                </span>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums">
                  {formatVnDateTime(transaction.paidAt)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Auto-redirect countdown */}
        {shouldAutoRedirect && (
          <p className="mt-5 text-xs font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
            Redirecting to Billing in{" "}
            <strong className="text-zinc-900 dark:text-white">
              {countdown}s
            </strong>
            ...
          </p>
        )}

        {/* Action Buttons */}
        {phase !== "verifying" && (
          <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5">
            {(phase === "pending" || phase === "failed") && displayOrderCode && (
              <button
                type="button"
                disabled={isRechecking}
                onClick={() => void handleRecheck()}
                className="w-full sm:flex-1 h-11 rounded-2xl border border-indigo-500/35 bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRechecking ? "animate-spin" : ""}`}
                />
                <span>Check Status Again</span>
              </button>
            )}

            <button
              type="button"
              onClick={goToBilling}
              className="w-full sm:flex-1 h-11 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/20 inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <span>Back to Billing</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={goToDashboard}
              className="w-full sm:flex-1 h-11 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </button>
          </div>
        )}
      </section>
      </main>
    </div>
  );
}
