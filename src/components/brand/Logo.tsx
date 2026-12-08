import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  href?: string;
  size?: "sm" | "md" | "lg" | "hero";
  className?: string;
}

const sizeMap = {
  sm: { px: 44, className: "h-11 w-11" },
  md: { px: 56, className: "h-14 w-14" },
  lg: { px: 88, className: "h-22 w-22" },
  hero: { px: 160, className: "h-36 w-36 sm:h-40 sm:w-40" },
};

/**
 * Logo oficial Jampa Experience.
 * Preserva integralmente a composição, proporções (1:1) e cores originais.
 */
export function Logo({ href = "/", size = "md", className = "" }: LogoProps) {
  const { px, className: sizeClass } = sizeMap[size];

  const image = (
    <div
      className={`relative shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#070F1C] ${sizeClass} ${className}`}
    >
      <Image
        src="/images/logo-jampa-experience.jpg"
        alt="Jampa Experience — Seu Guia Turístico Premium"
        width={px}
        height={px}
        priority={size === "hero" || size === "md"}
        className="h-full w-full object-contain"
      />
    </div>
  );

  if (!href) {
    return image;
  }

  return (
    <Link
      href={href}
      aria-label="Jampa Experience — Página inicial"
      className="inline-flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2FF] rounded-xl"
    >
      {image}
    </Link>
  );
}
