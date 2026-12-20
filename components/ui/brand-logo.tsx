interface BrandLogoProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  xs: "h-7 w-7",
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
  xl: "h-14 w-14",
};

export default function BrandLogo({
  size = "md",
  className = "",
}: BrandLogoProps) {
  return (
    <img
      src="/logo.png"
      alt="LifeOS logo"
      className={`${SIZE_CLASSES[size]} rounded-xl object-contain shrink-0 select-none ${className}`}
    />
  );
}
