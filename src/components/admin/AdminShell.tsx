"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  FolderTree,
  MapPin,
  Lightbulb,
  BedDouble,
  HeartPulse,
  MessageSquareWarning,
  Users,
  CreditCard,
  Images,
  Settings,
  Compass,
  LogOut,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/estabelecimentos", label: "Estabelecimentos", icon: Store },
  { href: "/admin/categorias", label: "Categorias", icon: FolderTree },
  { href: "/admin/bairros", label: "Bairros & Praias", icon: MapPin },
  { href: "/admin/dicas", label: "Dicas", icon: Lightbulb },
  { href: "/admin/hospedagens", label: "Hospedagens", icon: BedDouble },
  { href: "/admin/emergencias", label: "Emergências", icon: HeartPulse },
  {
    href: "/admin/moderacao",
    label: "Moderação",
    icon: MessageSquareWarning,
  },
  { href: "/admin/usuarios", label: "Usuários", icon: Users },
  { href: "/admin/vendas", label: "Vendas", icon: CreditCard },
  { href: "/admin/midia", label: "Imagens", icon: Images },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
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
    <div className="min-h-screen flex flex-col bg-[#050505] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070F1C]/95 backdrop-blur-md">
        <Container>
          <div className="flex h-20 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Logo size="md" href="/admin" />
              <div>
                <p className="font-display text-sm sm:text-base font-bold text-white">
                  Painel Administrativo
                </p>
                <p className="text-[11px] font-semibold text-[#FFB800]">
                  Jampa Experience • Gestão Completa
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/guia"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#0D182B] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#00D2FF]"
              >
                <Compass className="h-4 w-4 text-[#00D2FF]" />
                <span>Ver Guia</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#0D182B] px-3 py-2 text-xs font-semibold text-slate-300 hover:border-red-500/50 hover:text-red-400 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sair</span>
              </button>
            </div>
          </div>

          {/* Barra de Navegação Administrativa Organizada */}
          <nav
            aria-label="Menu Administrativo"
            className="flex gap-1.5 overflow-x-auto pb-3 pt-1"
          >
            {adminLinks.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#FFB800]/50 bg-[#FFB800]/15 text-[#FFB800]"
                      : "border-white/10 bg-[#0D182B] text-slate-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </Container>
      </header>

      <main className="flex-1 py-8 sm:py-10">
        <Container>{children}</Container>
      </main>
    </div>
  );
}
