"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Receipt,
  RefreshCw,
} from "lucide-react";
import { formatVnDateTime } from "@/lib/date";
import type {
  PaymentHistoryPagination,
  PaymentTransactionSummary,
} from "@/types/payment";

interface PaymentHistoryTableProps {
  items: PaymentTransactionSummary[];
  pagination: PaymentHistoryPagination;
  page: number;
  onPageChange: (page: number) => void;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
}

function formatAmount(amount: number, currency?: string): string {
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

function formatPlanCode(planCode: string | null): string {
  if (!planCode) return "—";
  return planCode
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" · ");
}

function getStatusBadge(status: string): { label: string; className: string } {
  const upper = status.toUpperCase();
  if (upper === "PAID" || upper === "SUCCESS" || upper === "COMPLETED") {
    return {
      label: "PAID",
      className:
        "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    };
  }
  if (upper === "PENDING" || upper === "PROCESSING") {
    return {
      label: "PENDING",
      className:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25",
    };
  }
  if (upper === "FAILED") {
    return {
      label: "FAILED",
      className:
        "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25",
    };
  }
  return {
    label: upper === "CANCELED" ? "CANCELLED" : upper || "CANCELLED",
    className:
      "bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 border-zinc-400/25",
  };
}

export default function PaymentHistoryTable({
  items,
  pagination,
  page,
  onPageChange,
  isLoading,
  isFetching,
  isError,
  onRetry,
}: PaymentHistoryTableProps) {
  return (
    <section
      aria-label="Payment history"
      className="mt-12 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/85 shadow-sm overflow-hidden"
    >
      <div className="px-6 py-5 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Receipt className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-zinc-950 dark:text-white tracking-tight">
                Payment History
              </h2>
              {pagination.total > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[11px] font-bold text-zinc-600 dark:text-zinc-300 tabular-nums">
                  {pagination.total}
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Your recent subscription orders and PayOS transactions.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRetry}
          disabled={isFetching}
          title="Refresh history"
          aria-label="Refresh payment history"
          className="h-9 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {isLoading ? (
        <div className="p-6 space-y-3 animate-pulse">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-11 rounded-xl bg-zinc-100 dark:bg-zinc-800/60"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="p-8 text-center flex flex-col items-center gap-2.5">
          <div className="h-10 w-10 rounded-2xl bg-rose-500/12 text-rose-500 flex items-center justify-center">
            <AlertCircle className="h-5 w-5" />
          </div>
          <p className="text-sm font-bold text-zinc-900 dark:text-white">
            Could not load payment history
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-1 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="p-10 text-center flex flex-col items-center gap-2">
          <div className="h-11 w-11 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center">
            <Receipt className="h-5 w-5" />
          </div>
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            No transactions yet
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs">
            When you upgrade your plan, your order receipts and statuses will
            appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/40 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <th className="py-3 px-6">Order Code</th>
                  <th className="py-3 px-4">Plan</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-6 text-right">Paid At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70 text-xs">
                {items.map((tx, idx) => {
                  const badge = getStatusBadge(tx.status);
                  const paidAtLabel = tx.paidAt
                    ? formatVnDateTime(tx.paidAt)
                    : null;
                  const createdAtLabel = tx.createdAt
                    ? formatVnDateTime(tx.createdAt)
                    : null;

                  return (
                    <tr
                      key={`${tx.id || tx.orderCode}-${idx}`}
                      className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/35 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-mono font-semibold text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                        #{tx.orderCode || "—"}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold">
                          {formatPlanCode(tx.planCode)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-extrabold text-zinc-950 dark:text-white tabular-nums whitespace-nowrap">
                        {formatAmount(tx.amount, tx.currency)}
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] font-bold tracking-wide ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right text-zinc-600 dark:text-zinc-400 tabular-nums whitespace-nowrap">
                        {paidAtLabel ? (
                          <span>{paidAtLabel}</span>
                        ) : (
                          <span
                            className="text-zinc-400 dark:text-zinc-500"
                            title={
                              createdAtLabel
                                ? `Created: ${createdAtLabel}`
                                : undefined
                            }
                          >
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="px-6 py-3.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3 text-xs">
              <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                Page {page} of {pagination.pages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1 || isFetching}
                  onClick={() => onPageChange(page - 1)}
                  className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1 font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.pages || isFetching}
                  onClick={() => onPageChange(page + 1)}
                  className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1 font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
