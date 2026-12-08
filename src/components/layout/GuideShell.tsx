"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Grid2X2,
  MapPin,
  Lightbulb,
  BedDouble,
  HeartPulse,
  LogOut,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const guideMenu = [
  { href: "/guia", label: "Início", icon: Compass },
  { href: "/guia#categorias", label: "Categorias", icon: Grid2X2 },
  { href: "/guia#bairros", label: "Bairros & Praias", icon: MapPin },
  { href: "/guia/dicas", label: "Dicas", icon: Lightbulb },
  { href: "/guia/hospedagens", label: "Hospedagens", icon: BedDouble },
  { href: "/guia/emergencia", label: "Emergência", icon: HeartPulse },
];

function DesktopGuideNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu do Guia"
      className="hidden lg:flex items-center gap-1"
    >
      {guideMenu.map((item) => {
        const Icon = item.icon;
        const isEmergency = item.href.includes("emergencia");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isEmergency
                ? "text-red-400 hover:bg-red-500/10"
                : pathname === item.href
                ? "bg-[#00D2FF]/15 text-[#00D2FF]"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function GuideShell({ children }: { children: ReactNode }) {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070F1C] text-white pb-24 md:pb-0">
      {/* Cabeçalho do Guia Privado */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070F1C]/95 backdrop-blur-md">
        <Container>
          <div className="flex h-20 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Logo size="md" href="/guia" />
              <div className="flex flex-col">
                <span className="font-display text-sm sm:text-base font-bold text-white">
                  JAMPA <span className="text-[#00D2FF]">EXPERIENCE</span>
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FFB800]">
                  Guia Turístico Privado
                </span>
              </div>
            </div>

            {/* Menu Horizontal Desktop */}
            <Suspense fallback={<div className="hidden lg:block h-10 w-80" />}>
              <DesktopGuideNav />
            </Suspense>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#0D182B] px-3.5 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-red-500/50 hover:text-red-400 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sair</span>
              </button>
            </div>
          </div>
        </Container>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1">{children}</main>

      {/* Barra Inferior Mobile Fixa (Ergonomia Mobile-First) */}
      <nav
        aria-label="Navegação rápida mobile"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-white/10 bg-[#050505]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5">
          {guideMenu.slice(0, 4).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium text-slate-300 active:bg-white/5 hover:text-[#00D2FF]"
              >
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-full">{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
          <Link
            href="/guia/emergencia"
            className="flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold text-red-400 active:bg-red-500/10"
          >
            <HeartPulse className="h-5 w-5" />
            <span>Emergência</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
