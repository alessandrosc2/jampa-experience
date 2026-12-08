import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function PoliticaModeracaoPage() {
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

          <Badge variant="gold">TRANSPARÊNCIA & SEGURANÇA</Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Política de Moderação de Avaliações
          </h1>

          <Card className="space-y-5 text-sm sm:text-base leading-relaxed text-slate-300">
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                1. Critério de Legitimidade
              </h2>
              <p>
                Avaliações negativas legítimas sobre atendimento, qualidade ou
                experiência não são removidas apenas por solicitação comercial.
                Preservamos avaliações reais de usuários com acesso ativo.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                2. Motivos Válidos para Remoção ou Ocultação
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Racismo, preconceito ou discriminação;</li>
                <li>Ofensas pessoais, ameaças, assédio ou discurso de ódio;</li>
                <li>Spam, conteúdo falso ou fraudulento;</li>
                <li>Exposição indevida de informações pessoais;</li>
                <li>Conteúdo sem relação com a experiência no estabelecimento.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-white">
                3. Bloqueio Específico e Recurso
              </h2>
              <p>
                Em casos de violação confirmada, a moderação pode remover a
                avaliação e bloquear o usuário de avaliar novamente aquele
                estabelecimento específico, mantendo trilha de auditoria e
                possibilidade de recurso administrativo.
              </p>
            </section>
          </Card>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
