import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050505] py-12 text-slate-400">
      <Container>
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Logo size="md" href="/" />
            <div>
              <p className="font-display text-base font-bold text-white">
                JAMPA <span className="text-[#00D2FF]">EXPERIENCE</span>
              </p>
              <p className="text-xs text-[#FFB800]">
                Seu Guia Turístico Premium de João Pessoa / PB
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/login" className="hover:text-white transition-colors">
              Entrar na conta
            </Link>
            <Link href="/checkout" className="hover:text-white transition-colors">
              Adquirir acesso
            </Link>
            <Link href="/guia" className="hover:text-white transition-colors">
              Acessar Guia
            </Link>
            <Link href="/termos" className="hover:text-white transition-colors">
              Termos de Uso
            </Link>
            <Link href="/privacidade" className="hover:text-white transition-colors">
              Privacidade (LGPD)
            </Link>
            <Link
              href="/politica-de-moderacao"
              className="hover:text-white transition-colors"
            >
              Moderação
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Jampa Experience — João Pessoa, Paraíba, Brasil.</p>
          <p>Acesso individual mediante confirmação de pagamento (R$ 47,90).</p>
        </div>
      </Container>
    </footer>
  );
}
