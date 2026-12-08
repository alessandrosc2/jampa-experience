import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function TermosPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#070F1C] text-white">
      <PublicHeader />
      <main className="flex-1 py-12 sm:py-16">
        <Container className="max-w-4xl space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar para a página inicial</span>
          </Link>

          <Badge variant="gold">DOCUMENTO LEGAL</Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Termos de Uso — Jampa Experience
          </h1>

          <Card className="space-y-5 text-sm sm:text-base leading-relaxed text-slate-300">
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                1. Objeto e Acesso Individual
              </h2>
              <p>
                O Jampa Experience é uma plataforma digital de guia turístico de
                João Pessoa/PB comercializada pelo valor de R$ 47,90, com
                acesso individual liberado mediante confirmação de pagamento e
                autenticação do usuário.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                2. Uso da Conta e Segurança
              </h2>
              <p>
                O acesso é pessoal e intransferível. O compartilhamento indevido
                de credenciais ou tentativas de violação da segurança da
                plataforma podem resultar na suspensão ou revogação do acesso.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                3. Informações de Estabelecimentos e Serviços
              </h2>
              <p>
                Horários, endereços e informações de terceiros podem sofrer
                alterações pelos próprios estabelecimentos sem aviso prévio.
                Recomendamos confirmar diretamente pelos canais oficiais
                informados nas páginas individuais.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                4. Avaliações e Conduta
              </h2>
              <p>
                Usuários com acesso ativo podem publicar uma avaliação por
                estabelecimento, respeitando integralmente a{" "}
                <Link
                  href="/politica-de-moderacao"
                  className="text-[#00D2FF] underline"
                >
                  Política de Moderação
                </Link>
                .
              </p>
            </section>
          </Card>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
