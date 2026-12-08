"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, LogIn } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

const navLinks = [
  { href: "/#beneficios", label: "Benefícios" },
  { href: "/#categorias", label: "Categorias" },
  { href: "/#oferta", label: "Acesso" },
  { href: "/#faq", label: "Dúvidas" },
];

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070F1C]/90 backdrop-blur-md">
      <Container>
        <div className="flex h-20 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size="md" href="/" />
            <div className="hidden sm:flex flex-col">
              <span className="font-display text-base font-bold tracking-wide text-white">
                JAMPA <span className="text-[#00D2FF]">EXPERIENCE</span>
              </span>
              <span className="text-xs font-medium text-[#FFB800]">
                Seu Guia Turístico Premium
              </span>
            </div>
          </div>

          {/* Menu Desktop */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-300 transition-colors hover:text-[#00D2FF]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Ações Desktop */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/login">
              <Button variant="secondary" size="sm">
                <LogIn className="h-4 w-4 text-[#00D2FF]" />
                <span>Entrar</span>
              </Button>
            </Link>
            <Link href="/checkout">
              <Button variant="primary" size="sm">
                Quero Acessar
              </Button>
            </Link>
          </div>

          {/* Botão Menu Mobile */}
          <div className="flex md:hidden items-center gap-2">
            <Link href="/login">
              <Button variant="secondary" size="sm">
                Entrar
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#0D182B] text-white hover:border-[#00D2FF]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Gaveta Mobile */}
        {mobileOpen && (
          <nav
            aria-label="Menu mobile"
            className="md:hidden border-t border-white/10 py-4 flex flex-col gap-2"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center rounded-xl px-4 text-base font-medium text-slate-200 hover:bg-white/5 hover:text-[#00D2FF]"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/checkout"
              onClick={() => setMobileOpen(false)}
              className="mt-2"
            >
              <Button variant="primary" fullWidth size="lg">
                Quero Acessar o Guia — R$ 47,90
              </Button>
            </Link>
          </nav>
        )}
      </Container>
    </header>
  );
}
