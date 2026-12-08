import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "cyan" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-sun text-[#050505] font-bold shadow-lg shadow-[#FFB800]/20 hover:brightness-105 active:scale-[0.99]",
  cyan:
    "bg-gradient-ocean text-[#050505] font-bold shadow-lg shadow-[#00D2FF]/20 hover:brightness-105 active:scale-[0.99]",
  secondary:
    "bg-[#0D182B] text-white border border-white/15 hover:border-[#00D2FF]/60 hover:bg-[#12213A]",
  ghost:
    "bg-transparent text-slate-200 hover:bg-white/10 hover:text-white",
  danger:
    "bg-red-600/90 text-white hover:bg-red-600",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-4 py-2 text-sm rounded-lg",
  md: "min-h-[46px] px-5 py-2.5 text-sm sm:text-base rounded-xl",
  lg: "min-h-[52px] px-7 py-3.5 text-base rounded-xl",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-display transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2FF] ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
