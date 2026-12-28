"use client";

import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage } from "@/lib/axios";
import type {
  CreateMeetingPayload,
  MeetingItem,
  UpdateMeetingPayload,
} from "@/types/meeting";
import type { FriendItem } from "@/types/social";

function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function defaultUpcomingDateTime(): string {
  const d = new Date(Date.now() + 30 * 60 * 1000);
  d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
  return toLocalDateTimeInput(d.toISOString());
}

export function useMeetingForm({
  open,
  editingMeeting,
  friends,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: {
  open: boolean;
  editingMeeting: MeetingItem | null;
  friends: FriendItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateMeetingPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateMeetingPayload) => Promise<void>;
}) {
  const resetKey = open ? (editingMeeting?.id ?? "new") : "closed";
  const [prevKey, setPrevKey] = useState(resetKey);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [agenda, setAgenda] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [conversationId, setConversationId] = useState("");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [friendSearch, setFriendSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (resetKey !== prevKey) {
    setPrevKey(resetKey);
    if (open) {
      if (editingMeeting) {
        setTitle(editingMeeting.title);
        setDescription(editingMeeting.description);
        setAgenda(editingMeeting.agenda);
        setScheduledAt(toLocalDateTimeInput(editingMeeting.scheduledAt));
        setConversationId(editingMeeting.conversationId ?? "");
        setSelectedMemberIds([]);
      } else {
        setTitle("");
        setDescription("");
        setAgenda("");
        setScheduledAt(defaultUpcomingDateTime());
        setConversationId("");
        setSelectedMemberIds([]);
      }
      setFriendSearch("");
      setError(null);
    }
  }

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, isSubmitting, onClose]);

  const filteredFriends = useMemo(() => {
    const q = friendSearch.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter(
      (f) =>
        f.user.name.toLowerCase().includes(q) ||
        (f.user.email || "").toLowerCase().includes(q)
    );
  }, [friends, friendSearch]);

  const toggleMember = (userId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Meeting title is required.");
      return;
    }
    setError(null);

    const isoScheduled = scheduledAt
      ? new Date(scheduledAt).toISOString()
      : undefined;

    try {
      if (editingMeeting) {
        await onUpdate(editingMeeting.id, {
          title: title.trim(),
          description: description.trim(),
          agenda: agenda.trim(),
          ...(isoScheduled ? { scheduledAt: isoScheduled } : {}),
        });
      } else {
        await onCreate({
          title: title.trim(),
          ...(description.trim() ? { description: description.trim() } : {}),
          ...(agenda.trim() ? { agenda: agenda.trim() } : {}),
          ...(isoScheduled ? { scheduledAt: isoScheduled } : {}),
          ...(conversationId ? { conversationId } : {}),
          ...(selectedMemberIds.length > 0
            ? { memberIds: selectedMemberIds }
            : {}),
        });
      }
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to save meeting."));
    }
  };

  return {
    isEditing: Boolean(editingMeeting),
    title,
    setTitle,
    description,
    setDescription,
    agenda,
    setAgenda,
    scheduledAt,
    setScheduledAt,
    conversationId,
    setConversationId,
    selectedMemberIds,
    toggleMember,
    friendSearch,
    setFriendSearch,
    filteredFriends,
    error,
    handleSubmit,
  };
}
