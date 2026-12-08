import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function PrivacidadePage() {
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

          <Badge variant="cyan">LGPD • PRIVACIDADE</Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Política de Privacidade e LGPD
          </h1>

          <Card className="space-y-5 text-sm sm:text-base leading-relaxed text-slate-300">
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                1. Dados Coletados
              </h2>
              <p>
                Coletamos apenas os dados necessários para autenticação,
                liberação de acesso e funcionamento dos recursos do guia: nome,
                e-mail, registros de acesso e avaliações publicadas pelo usuário.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                2. Pagamentos
              </h2>
              <p>
                O processamento de pagamentos é realizado via Mercado Pago. O
                Jampa Experience não armazena números de cartão de crédito ou
                códigos de segurança em seus servidores.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                3. Localização
              </h2>
              <p>
                Quando utilizada no mapa interativo para exibir locais próximos,
                a geolocalização depende de autorização explícita do navegador
                do usuário.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                4. Direitos do Titular (LGPD)
              </h2>
              <p>
                Conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018),
                você pode solicitar confirmação, correção ou exclusão dos seus
                dados pessoais, ressalvados os registros obrigatórios de
                auditoria e comprovação fiscal/transacional.
              </p>
            </section>
          </Card>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
