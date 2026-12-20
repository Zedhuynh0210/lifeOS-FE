"use client";

import type { UpdateAdminPlanBillingOptionPayload } from "@/types/admin-plans";

interface AdminPlanBillingFieldsProps {
  options: UpdateAdminPlanBillingOptionPayload[];
  onChange: (next: UpdateAdminPlanBillingOptionPayload[]) => void;
}

export default function AdminPlanBillingFields({
  options,
  onChange,
}: AdminPlanBillingFieldsProps) {
  if (options.length === 0) return null;

  const updateRow = (
    idx: number,
    patch: Partial<UpdateAdminPlanBillingOptionPayload>
  ) => {
    onChange(options.map((opt, i) => (i === idx ? { ...opt, ...patch } : opt)));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Billing Options (Monthly / Yearly Pricing)
        </h3>
        <span className="text-[11px] text-zinc-400">Currency: VND</span>
      </div>

      <div className="space-y-3">
        {options.map((opt, idx) => (
          <div
            key={`${opt.code}-${idx}`}
            className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 font-mono text-[11px] font-bold">
                  {opt.code}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[10px] font-bold uppercase">
                  {opt.billingCycle}
                </span>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
                <span>Active</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={opt.isActive}
                  onClick={() => updateRow(idx, { isActive: !opt.isActive })}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                    opt.isActive
                      ? "bg-emerald-500"
                      : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      opt.isActive ? "translate-x-4.5" : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-5 space-y-1">
                <label className="text-[10px] font-bold uppercase text-zinc-400">
                  Display Name
                </label>
                <input
                  type="text"
                  value={opt.name}
                  onChange={(e) => updateRow(idx, { name: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>

              <div className="sm:col-span-3 space-y-1">
                <label className="text-[10px] font-bold uppercase text-zinc-400">
                  Price (VND)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={opt.price}
                  onChange={(e) =>
                    updateRow(idx, {
                      price: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full h-9 px-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] font-bold uppercase text-zinc-400">
                  Days
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={opt.durationDays}
                  onChange={(e) =>
                    updateRow(idx, {
                      durationDays: Math.max(
                        1,
                        Math.floor(Number(e.target.value) || 1)
                      ),
                    })
                  }
                  className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] font-bold uppercase text-zinc-400">
                  Discount %
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={opt.discountPercent}
                  onChange={(e) =>
                    updateRow(idx, {
                      discountPercent: Math.min(
                        100,
                        Math.max(0, Math.floor(Number(e.target.value) || 0))
                      ),
                    })
                  }
                  className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
