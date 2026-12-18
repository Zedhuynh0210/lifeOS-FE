"use client";

import { useUserPresenceInfo } from "@/hooks/use-presence-label";

interface UserAvatarProps {
  userId?: string;
  name: string;
  avatar?: string;
  isOnline?: boolean;
  lastSeenAt?: string | null;
  showPresence?: boolean;
  size?: "sm" | "md" | "lg";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const SIZE_MAP = {
  sm: { box: "h-9 w-9 text-xs", dot: "h-2.5 w-2.5" },
  md: { box: "h-11 w-11 text-sm", dot: "h-3 w-3" },
  lg: { box: "h-12 w-12 text-base", dot: "h-3.5 w-3.5" },
};

export default function UserAvatar({
  userId,
  name,
  avatar,
  isOnline = false,
  lastSeenAt = null,
  showPresence = true,
  size = "md",
}: UserAvatarProps) {
  const { isOnline: liveOnline, statusLabel } = useUserPresenceInfo(
    userId,
    isOnline,
    lastSeenAt
  );
  const styles = SIZE_MAP[size];

  return (
    <div className="relative shrink-0">
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          className={`${styles.box} rounded-full object-cover border border-zinc-200 dark:border-zinc-700`}
        />
      ) : (
        <div
          className={`${styles.box} rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold flex items-center justify-center shadow-xs`}
        >
          {getInitials(name)}
        </div>
      )}

      {showPresence && (
        <span
          title={statusLabel}
          aria-label={statusLabel}
          className={`absolute bottom-0 right-0 ${styles.dot} rounded-full ring-2 ring-white dark:ring-zinc-900 transition-colors ${
            liveOnline
              ? "bg-emerald-500"
              : "bg-zinc-300 dark:bg-zinc-600"
          }`}
        />
      )}
    </div>
  );
}
