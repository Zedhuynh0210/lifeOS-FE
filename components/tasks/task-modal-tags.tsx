"use client";

import { Plus, Tag, X } from "lucide-react";
import { SUGGESTED_TASK_TAGS } from "@/components/tasks/kanban-data";

interface TaskModalTagsProps {
  tags: string[];
  newTag: string;
  isSubmitting: boolean;
  onNewTagChange: (value: string) => void;
  onAddTag: (raw?: string) => void;
  onRemoveTag: (tag: string) => void;
}

export default function TaskModalTags({
  tags,
  newTag,
  isSubmitting,
  onNewTagChange,
  onAddTag,
  onRemoveTag,
}: TaskModalTagsProps) {
  return (
    <div className="space-y-2">
      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        <Tag className="h-3.5 w-3.5" />
        Tags
      </label>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-xs font-semibold"
            >
              {t}
              <button
                type="button"
                onClick={() => onRemoveTag(t)}
                aria-label={`Remove tag ${t}`}
                className="hover:text-red-500 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={newTag}
          disabled={isSubmitting}
          onChange={(e) => onNewTagChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAddTag();
            }
          }}
          placeholder="Type tag and press Enter..."
          className="flex-1 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => onAddTag()}
          className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>

      <div className="flex flex-wrap gap-1">
        {SUGGESTED_TASK_TAGS.filter((s) => !tags.includes(s)).map((s) => (
          <button
            key={s}
            type="button"
            disabled={isSubmitting}
            onClick={() => onAddTag(s)}
            className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 cursor-pointer transition-colors"
          >
            + {s}
          </button>
        ))}
      </div>
    </div>
  );
}
