"use client";

import { Infinity as InfinityIcon } from "lucide-react";
import type { SubscriptionLimits } from "@/types/payment";

interface AdminPlanLimitsFieldsProps {
  limits: SubscriptionLimits;
  onChange: (next: SubscriptionLimits) => void;
}

const LIMIT_FIELDS: Array<{
  key: keyof SubscriptionLimits;
  label: string;
  defaultFinite: number;
}> = [
  { key: "maxActiveHabits", label: "Active Habits", defaultFinite: 50 },
  { key: "maxNoteFolders", label: "Note Folders", defaultFinite: 50 },
  { key: "maxCategories", label: "Expense Categories", defaultFinite: 50 },
  { key: "maxGroupChats", label: "Group Chats", defaultFinite: 5 },
  {
    key: "maxChatFilesPerMessage",
    label: "Chat Files / Message",
    defaultFinite: 5,
  },
];

export default function AdminPlanLimitsFields({
  limits,
  onChange,
}: AdminPlanLimitsFieldsProps) {
  const handleToggleUnlimited = (
    key: keyof SubscriptionLimits,
    checked: boolean,
    defaultFinite: number
  ) => {
    onChange({
      ...limits,
      [key]: checked ? null : defaultFinite,
    });
  };

  const handleNumberChange = (key: keyof SubscriptionLimits, raw: string) => {
    const parsed = raw === "" ? 0 : Math.max(0, Math.floor(Number(raw) || 0));
    onChange({ ...limits, [key]: parsed });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Quota Limits
        </h3>
        <span className="text-[11px] text-zinc-400">
          Check &ldquo;Unlimited&rdquo; to send <code className="font-mono">null</code>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {LIMIT_FIELDS.map(({ key, label, defaultFinite }) => {
          const val = limits[key];
          const isUnlimited = val === null;

          return (
            <div
              key={key}
              className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`admin-limit-${key}`}
                  className="text-xs font-bold text-zinc-800 dark:text-zinc-200"
                >
                  {label}
                </label>

                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isUnlimited}
                    onChange={(e) =>
                      handleToggleUnlimited(key, e.target.checked, defaultFinite)
                    }
                    className="h-3.5 w-3.5 rounded accent-indigo-600 cursor-pointer"
                  />
                  <span>Unlimited</span>
                </label>
              </div>

              {isUnlimited ? (
                <div className="h-9 px-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5">
                  <InfinityIcon className="h-3.5 w-3.5" />
                  <span>Unlimited (null)</span>
                </div>
              ) : (
                <input
                  id={`admin-limit-${key}`}
                  type="number"
                  min={0}
                  step={1}
                  value={val}
                  onChange={(e) => handleNumberChange(key, e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
