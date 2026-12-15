"use client";

import {
  Briefcase,
  Car,
  Coffee,
  CreditCard,
  Film,
  Gift,
  HeartPulse,
  Home,
  ShoppingBag,
  Sparkles,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
} from "lucide-react";

const CATEGORY_ICON_MAP = {
  wallet: Wallet,
  briefcase: Briefcase,
  trending: TrendingUp,
  gift: Gift,
  utensils: Utensils,
  food: Utensils,
  coffee: Coffee,
  car: Car,
  transport: Car,
  home: Home,
  housing: Home,
  shopping: ShoppingBag,
  health: HeartPulse,
  entertainment: Film,
  bills: CreditCard,
  sparkles: Sparkles,
  tag: Tag,
} as const;

export function isCategoryImageUrl(value?: string): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  );
}

interface CategoryIconProps {
  icon?: string;
  alt?: string;
  className?: string;
}

export default function CategoryIcon({
  icon,
  alt = "Category icon",
  className = "h-4 w-4",
}: CategoryIconProps) {
  const trimmed = (icon || "").trim();

  if (isCategoryImageUrl(trimmed)) {
    return (
      <img
        src={trimmed}
        alt={alt}
        className="h-full w-full object-cover"
        loading="lazy"
      />
    );
  }

  const key = trimmed.toLowerCase() as keyof typeof CATEGORY_ICON_MAP;
  if (key in CATEGORY_ICON_MAP) {
    const IconComp = CATEGORY_ICON_MAP[key];
    return <IconComp className={className} />;
  }

  if (trimmed && trimmed.length <= 4) {
    return (
      <span className="text-base leading-none select-none" aria-hidden="true">
        {trimmed}
      </span>
    );
  }

  return <Tag className={className} />;
}
