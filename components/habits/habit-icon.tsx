"use client";

import { useState } from "react";
import {
  BookOpen,
  Brain,
  Code2,
  Coffee,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Heart,
  Moon,
  Sparkles,
  Sun,
  type LucideIcon,
} from "lucide-react";
import type { HabitIconKey } from "@/types/habit";

export const HABIT_ICON_MAP: Record<HabitIconKey, LucideIcon> = {
  flame: Flame,
  droplets: Droplets,
  book: BookOpen,
  dumbbell: Dumbbell,
  brain: Brain,
  code: Code2,
  moon: Moon,
  sun: Sun,
  heart: Heart,
  footprints: Footprints,
  sparkles: Sparkles,
  coffee: Coffee,
};

export function isImageIconUrl(icon?: string | null): boolean {
  if (!icon) return false;
  const trimmed = icon.trim();
  return (
    /^https?:\/\//i.test(trimmed) ||
    /^data:image\//i.test(trimmed) ||
    /^blob:/i.test(trimmed) ||
    trimmed.startsWith("/")
  );
}

interface HabitIconProps {
  icon?: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}

export default function HabitIcon({
  icon = "flame",
  alt = "Habit icon",
  className = "h-4.5 w-4.5",
  style,
}: HabitIconProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmed = icon.trim();

  if (isImageIconUrl(trimmed) && failedSrc !== trimmed) {
    return (
      <img
        src={trimmed}
        alt={alt}
        onError={() => setFailedSrc(trimmed)}
        className="h-full w-full object-cover"
      />
    );
  }

  const normalized = trimmed.toLowerCase() as HabitIconKey;
  const IconComponent = HABIT_ICON_MAP[normalized];
  if (IconComponent) {
    return <IconComponent className={className} style={style} />;
  }

  if (trimmed.length > 0 && trimmed.length <= 4) {
    return (
      <span className="text-base leading-none select-none" aria-hidden="true">
        {trimmed}
      </span>
    );
  }

  return <Flame className={className} style={style} />;
}
