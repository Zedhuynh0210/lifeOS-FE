"use client";

import {
  AlertCircle,
  Crown,
  Eye,
  EyeOff,
  Layers,
  RefreshCw,
} from "lucide-react";
import AdminPlanCard from "@/components/admin/admin-plan-card";
import EditAdminPlanModal from "@/components/admin/edit-admin-plan-modal";
import type { UseAdminPlansReturn } from "@/hooks/admin/use-admin-plans";

export default function AdminPlansView({
  plans,
  stats,
  editingPlan,
  openEditPlan,
  closeEditPlan,
  isSavingPlan,
  handleSavePlan,
  togglingTier,
  handleTogglePlan,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  refetch,
}: UseAdminPlansReturn) {
  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 shadow-xs">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
              <Crown className="h-4 w-4" />
              Subscription Management
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Plans Configuration
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              View all FREE, PLUS, and PRO tier configurations including
              currently hidden plans.
            </p>
          </div>

          <button
            type="button"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0 self-start sm:self-center"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>

        {/* Summary Pills */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 max-w-md">
          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 px-3 py-2.5 flex items-center gap-2.5 min-w-0">
            <Layers className="h-4 w-4 text-indigo-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase text-zinc-400 truncate">
                Total
              </p>
              <p className="text-sm font-extrabold text-zinc-900 dark:text-white tabular-nums">
                {stats.total}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 px-3 py-2.5 flex items-center gap-2.5 min-w-0">
            <Eye className="h-4 w-4 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase text-zinc-400 truncate">
                Active
              </p>
              <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {stats.active}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 px-3 py-2.5 flex items-center gap-2.5 min-w-0">
            <EyeOff className="h-4 w-4 text-amber-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase text-zinc-400 truncate">
                Hidden
              </p>
              <p className="text-sm font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                {stats.hidden}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Plans Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-[520px] rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 p-5 animate-pulse space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-3 w-36 rounded bg-zinc-100 dark:bg-zinc-800/70" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="h-16 rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
                <div className="h-16 rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
              </div>
              <div className="h-40 rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
              <div className="h-36 rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-500/25 bg-white dark:bg-zinc-900/80 p-8 text-center flex flex-col items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-rose-500/12 text-rose-500 flex items-center justify-center">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
            Failed to load plans configuration
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 p-10 text-center">
          <p className="text-sm font-bold text-zinc-700 dark:text-zinc-200">
            No plan configurations found
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {plans.map((plan) => (
            <AdminPlanCard
              key={plan.id}
              plan={plan}
              isToggling={togglingTier === plan.tier}
              onEdit={openEditPlan}
              onToggleActive={(target) => void handleTogglePlan(target)}
            />
          ))}
        </div>
      )}

      <EditAdminPlanModal
        plan={editingPlan}
        isSaving={isSavingPlan}
        onClose={closeEditPlan}
        onSave={handleSavePlan}
      />
    </div>
  );
}
