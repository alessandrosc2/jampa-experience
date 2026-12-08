import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function Card({
  children,
  className = "",
  interactive = false,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-[#0D182B] p-5 sm:p-6 ${
        interactive
          ? "transition-colors duration-150 hover:border-[#00D2FF]/45 hover:bg-[#12213A]"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
