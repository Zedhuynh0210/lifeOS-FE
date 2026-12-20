"use client";

import { Loader2, Video, X } from "lucide-react";
import MeetingFriendPicker from "@/components/meetings/meeting-friend-picker";
import { useMeetingForm } from "@/hooks/meetings/use-meeting-form";
import type {
  CreateMeetingPayload,
  MeetingItem,
  UpdateMeetingPayload,
} from "@/types/meeting";
import type { ChatConversationItem, FriendItem } from "@/types/social";

interface MeetingFormModalProps {
  open: boolean;
  editingMeeting: MeetingItem | null;
  friends: FriendItem[];
  isLoadingFriends: boolean;
  groupConversations: ChatConversationItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateMeetingPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateMeetingPayload) => Promise<void>;
}

export default function MeetingFormModal({
  open,
  editingMeeting,
  friends,
  isLoadingFriends,
  groupConversations,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: MeetingFormModalProps) {
  const form = useMeetingForm({
    open,
    editingMeeting,
    friends,
    isSubmitting,
    onClose,
    onCreate,
    onUpdate,
  });

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="meeting-form-modal-title"
      onClick={() => !isSubmitting && onClose()}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-zinc-950/65 backdrop-blur-xs p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Video className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="meeting-form-modal-title"
                className="text-base font-extrabold text-zinc-950 dark:text-white truncate"
              >
                {form.isEditing ? "Edit Meeting" : "Create New Meeting"}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {form.isEditing
                  ? "Update schedule, agenda, or description."
                  : "Schedule a group meeting and invite friends or link a group chat."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          id="meeting-form"
          onSubmit={form.handleSubmit}
          className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4"
        >
          {form.error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {form.error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="meeting-title"
                className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                Title *
              </label>
              <input
                id="meeting-title"
                type="text"
                autoFocus
                maxLength={120}
                value={form.title}
                onChange={(e) => form.setTitle(e.target.value)}
                placeholder="e.g. Weekly Sprint Sync"
                className="w-full h-10 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="meeting-scheduled"
                className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                Scheduled Time
              </label>
              <input
                id="meeting-scheduled"
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) => form.setScheduledAt(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            {!form.isEditing && (
              <div className="space-y-1.5">
                <label
                  htmlFor="meeting-group-select"
                  className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                >
                  Link Group Chat (Optional)
                </label>
                <select
                  id="meeting-group-select"
                  value={form.conversationId}
                  onChange={(e) => form.setConversationId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                >
                  <option value="">None (pick friends below)</option>
                  {groupConversations.map((conv) => (
                    <option key={conv.id} value={conv.id}>
                      {conv.name || "Group Chat"} ({conv.participants.length}{" "}
                      members)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="meeting-description"
              className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
            >
              Description
            </label>
            <textarea
              id="meeting-description"
              rows={2}
              value={form.description}
              onChange={(e) => form.setDescription(e.target.value)}
              placeholder="Goals or context for this meeting..."
              className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="meeting-agenda"
              className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
            >
              Agenda
            </label>
            <textarea
              id="meeting-agenda"
              rows={3}
              value={form.agenda}
              onChange={(e) => form.setAgenda(e.target.value)}
              placeholder="1. Progress check&#10;2. Blockers & decisions&#10;3. Action items"
              className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          {!form.isEditing && (
            <MeetingFriendPicker
              friends={friends}
              filteredFriends={form.filteredFriends}
              selectedIds={form.selectedMemberIds}
              search={form.friendSearch}
              onSearchChange={form.setFriendSearch}
              onToggle={form.toggleMember}
              isLoading={isLoadingFriends}
            />
          )}
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5 shrink-0 bg-zinc-50/60 dark:bg-zinc-950/40">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="meeting-form"
            disabled={isSubmitting}
            className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {isSubmitting
                ? form.isEditing
                  ? "Saving..."
                  : "Creating..."
                : form.isEditing
                  ? "Save Changes"
                  : "Create Meeting"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
