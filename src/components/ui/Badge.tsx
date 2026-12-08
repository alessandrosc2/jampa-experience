import type { ReactNode } from "react";

type BadgeVariant = "gold" | "cyan" | "neutral" | "danger";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const badgeStyles: Record<BadgeVariant, string> = {
  gold: "bg-[#FFB800]/15 text-[#FFB800] border-[#FFB800]/30",
  cyan: "bg-[#00D2FF]/15 text-[#00D2FF] border-[#00D2FF]/30",
  neutral: "bg-white/5 text-slate-300 border-white/10",
  danger: "bg-red-500/15 text-red-400 border-red-500/30",
};

export function Badge({
  children,
  variant = "cyan",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${badgeStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
