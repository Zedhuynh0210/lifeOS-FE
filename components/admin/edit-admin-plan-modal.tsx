"use client";

import { Crown, Loader2, Save, X } from "lucide-react";
import AdminPlanBillingFields from "@/components/admin/admin-plan-billing-fields";
import AdminPlanLimitsFields from "@/components/admin/admin-plan-limits-fields";
import { useEditAdminPlanForm } from "@/hooks/admin/use-edit-admin-plan-form";
import { FEATURE_FLAG_LABELS } from "@/services/subscription-mapper";
import type {
  AdminPlanConfig,
  UpdateAdminPlanPayload,
} from "@/types/admin-plans";
import type { PlanTierCode, SubscriptionFeatures } from "@/types/payment";

interface EditAdminPlanModalProps {
  plan: AdminPlanConfig | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (
    tier: PlanTierCode,
    payload: UpdateAdminPlanPayload
  ) => Promise<void>;
}

const FEATURE_KEYS = Object.keys(
  FEATURE_FLAG_LABELS
) as Array<keyof SubscriptionFeatures>;

export default function EditAdminPlanModal({
  plan,
  isSaving,
  onClose,
  onSave,
}: EditAdminPlanModalProps) {
  const {
    name,
    setName,
    description,
    setDescription,
    isActive,
    setIsActive,
    limits,
    setLimits,
    features,
    toggleFeature,
    billingOptions,
    setBillingOptions,
    error,
    handleSubmit,
  } = useEditAdminPlanForm(plan, isSaving, onClose, onSave);

  if (!plan) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-admin-plan-title"
      onClick={() => !isSaving && onClose()}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/65 backdrop-blur-xs p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Crown className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="edit-admin-plan-title"
                className="text-base font-extrabold text-zinc-950 dark:text-white truncate"
              >
                Edit {plan.tier} Plan Configuration
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Changes take effect immediately across pricing and user quotas.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close edit plan modal"
            className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          id="edit-admin-plan-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6"
        >
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                General Information
              </h3>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-200 select-none">
                <span>
                  {plan.tier === "FREE"
                    ? "Always Active"
                    : "Visible to Users"}
                </span>
                <button
                  type="button"
                  role="switch"
                  disabled={plan.tier === "FREE"}
                  aria-checked={plan.tier === "FREE" ? true : isActive}
                  onClick={() =>
                    plan.tier !== "FREE" && setIsActive((prev) => !prev)
                  }
                  title={
                    plan.tier === "FREE"
                      ? "FREE plan cannot be disabled"
                      : undefined
                  }
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                    plan.tier === "FREE"
                      ? "bg-emerald-500/60 cursor-not-allowed"
                      : isActive
                        ? "bg-emerald-500 cursor-pointer"
                        : "bg-zinc-300 dark:bg-zinc-700 cursor-pointer"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      plan.tier === "FREE" || isActive
                        ? "translate-x-4.5"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
                  Plan Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short plan summary..."
                  className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            </div>
          </div>

          <AdminPlanLimitsFields limits={limits} onChange={setLimits} />

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Feature Permissions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FEATURE_KEYS.map((key) => {
                const enabled = features[key];
                return (
                  <div
                    key={key}
                    className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                      {FEATURE_FLAG_LABELS[key]}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={FEATURE_FLAG_LABELS[key]}
                      onClick={() => toggleFeature(key)}
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        enabled
                          ? "bg-indigo-600"
                          : "bg-zinc-300 dark:bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                          enabled ? "translate-x-4.5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <AdminPlanBillingFields
            options={billingOptions}
            onChange={setBillingOptions}
          />
        </form>

        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5 shrink-0 bg-zinc-50/60 dark:bg-zinc-950/40">
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-admin-plan-form"
            disabled={isSaving}
            className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{isSaving ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
