import Link from "next/link";
import {
  Compass,
  MapPin,
  Utensils,
  BedDouble,
  HeartPulse,
  Star,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  ArrowRight,
  Search,
  Image as ImageIcon,
  Navigation,
  Lightbulb,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const guideHighlights = [
  {
    icon: Utensils,
    title: "Restaurantes & Gastronomia",
    description:
      "Curadoria organizada por categoria e região para encontrar onde comer com informações claras.",
  },
  {
    icon: MapPin,
    title: "Praias & Bairros de João Pessoa",
    description:
      "Tambaú, Manaíra, Cabo Branco, Bessa, Jardim Oceania, Seixas, Centro e Altiplano em páginas dedicadas.",
  },
  {
    icon: Compass,
    title: "Páginas Individuais Completas",
    description:
      "Cada estabelecimento com galeria de fotos, horários, contatos diretos, botão Como Chegar e avaliações.",
  },
  {
    icon: BedDouble,
    title: "Hospedagens por Região",
    description:
      "Hotéis e pousadas organizados por bairro com contatos e links oficiais de reserva.",
  },
  {
    icon: Star,
    title: "Avaliações Verificadas",
    description:
      "Sistema exclusivo para membros com acesso ativo, moderação transparente e proteção contra abusos.",
  },
  {
    icon: HeartPulse,
    title: "Emergência & Utilidade Pública",
    description:
      "Hospitais, UPAs, farmácias 24h com data de verificação e acesso rápido ao SAMU 192.",
  },
];

const categoriesPreview = [
  "Restaurantes",
  "Bares e vida noturna",
  "Passeios",
  "Artesanato",
  "Cultura e história",
  "Compras",
  "Gastronomia regional",
  "Cafeterias e sobremesas",
  "Praias e lazer",
  "Serviços turísticos",
];

const neighborhoodsPreview = [
  "Tambaú — Praia de Tambaú",
  "Manaíra — Praia de Manaíra",
  "Cabo Branco — Praia de Cabo Branco",
  "Bessa — Praia do Bessa",
  "Jardim Oceania — Região do Bessa",
  "Seixas — Praia do Seixas",
  "Centro — Centro Histórico",
  "Altiplano — Região do Altiplano",
];

const faqs = [
  {
    q: "Como funciona o acesso ao Jampa Experience?",
    a: "Após a confirmação do pagamento de R$ 47,90, seu acesso individual é liberado automaticamente na sua conta para navegar pelo guia completo no celular ou computador.",
  },
  {
    q: "O guia funciona bem no celular durante a viagem?",
    a: "Sim. Toda a plataforma foi projetada com prioridade mobile, botões grandes, busca rápida e navegação simples sem rolagem horizontal.",
  },
  {
    q: "As avaliações são reais?",
    a: "Apenas usuários autenticados com acesso ativo podem publicar uma avaliação por estabelecimento, com moderação ativa contra abusos, spam e fraudes.",
  },
  {
    q: "Como funciona a privacidade dos meus dados?",
    a: "Seguimos a LGPD: coletamos apenas os dados essenciais para sua conta e acesso, e não armazenamos dados de cartão de crédito.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#070F1C] text-white">
      <PublicHeader />

      <main className="flex-1">
        {/* HERO */}
        <section className="relative overflow-hidden border-b border-white/10 py-14 sm:py-20 lg:py-24">
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7 flex flex-col items-start gap-6">
                <Badge variant="gold">
                  <span>GUIA TURÍSTICO PREMIUM • JOÃO PESSOA / PB</span>
                </Badge>

                <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.12] tracking-tight text-white">
                  DESCUBRA JOÃO PESSOA COMO QUEM{" "}
                  <span className="text-gradient-ocean">CONHECE A CIDADE.</span>
                </h1>

                <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300">
                  Tenha um guia turístico completo na palma da mão e descubra
                  praias, restaurantes, passeios, hospedagens e experiências
                  para aproveitar melhor sua viagem.
                </p>

                <div className="flex w-full flex-col sm:flex-row gap-3 pt-2">
                  <Link href="/checkout" className="w-full sm:w-auto">
                    <Button variant="primary" size="lg" fullWidth>
                      <span>QUERO ACESSAR O JAMPA EXPERIENCE</span>
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/login" className="w-full sm:w-auto">
                    <Button variant="secondary" size="lg" fullWidth>
                      Já tenho acesso
                    </Button>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Smartphone className="h-4 w-4 text-[#00D2FF]" />
                    Prioridade Mobile e Desktop
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#FFB800]" />
                    Acesso individual mediante pagamento
                  </span>
                </div>
              </div>

              {/* Logo Oficial */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="relative flex flex-col items-center rounded-3xl border border-white/10 bg-[#0D182B] p-8 sm:p-10 shadow-2xl">
                  <Logo size="hero" href="" />
                  <p className="mt-6 text-center font-display text-sm font-semibold tracking-wider text-[#FFB800] uppercase">
                    Plataforma Oficial de Turismo
                  </p>
                  <p className="mt-1 text-center text-xs text-slate-400">
                    João Pessoa • Paraíba • Brasil
                  </p>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* BENEFÍCIOS */}
        <section id="beneficios" className="py-16 sm:py-20">
          <Container>
            <div className="mx-auto max-w-2xl text-center mb-12">
              <Badge variant="cyan">O QUE VOCÊ ENCONTRA NO GUIA</Badge>
              <h2 className="mt-4 font-display text-2xl sm:text-4xl font-bold text-white">
                Tudo organizado para decidir rápido durante a viagem
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-400">
                Estrutura clara por categorias, bairros, praias e fichas
                individuais completas, sem poluição visual.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {guideHighlights.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title} interactive>
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#00D2FF]/10 text-[#00D2FF] border border-[#00D2FF]/25">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </Container>
        </section>

        {/* CATEGORIAS + PRAIAS E BAIRROS */}
        <section
          id="categorias"
          className="border-y border-white/10 bg-[#050505] py-16 sm:py-20"
        >
          <Container className="grid gap-10 lg:grid-cols-2">
            <Card className="space-y-5">
              <Badge variant="cyan">CATEGORIAS DO GUIA</Badge>
              <h2 className="font-display text-2xl font-bold text-white">
                Navegue pelo que você procura agora
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {categoriesPreview.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-xl border border-white/10 bg-[#070F1C] px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </Card>

            <Card className="space-y-5">
              <Badge variant="gold">PRAIAS E BAIRROS</Badge>
              <h2 className="font-display text-2xl font-bold text-white">
                Explore João Pessoa por região
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {neighborhoodsPreview.map((neigh) => (
                  <div
                    key={neigh}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070F1C] px-3.5 py-2.5 text-xs sm:text-sm text-slate-200"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-[#FFB800]" />
                    <span>{neigh}</span>
                  </div>
                ))}
              </div>
            </Card>
          </Container>
        </section>

        {/* DEMONSTRAÇÃO MOBILE & PÁGINAS INDIVIDUAIS */}
        <section className="py-16 sm:py-20">
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-5">
                <Badge variant="cyan">EXPERIÊNCIA MOBILE-FIRST</Badge>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-white">
                  Páginas individuais completas na palma da mão
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                  Ao tocar em qualquer estabelecimento, você abre uma página
                  exclusiva com todas as informações necessárias para ir até o
                  local com segurança.
                </p>

                <ul className="space-y-3 text-sm text-slate-300">
                  {[
                    {
                      icon: ImageIcon,
                      text: "Galeria de fotos ampliável (fachada, ambiente, pratos)",
                    },
                    {
                      icon: Navigation,
                      text: "Botão Como Chegar integrado ao Google Maps",
                    },
                    {
                      icon: Star,
                      text: "Nota média e avaliações reais de usuários com acesso ativo",
                    },
                    {
                      icon: Lightbulb,
                      text: "Dicas editoriais e acesso rápido a serviços de emergência",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.text} className="flex items-start gap-3">
                        <Icon className="h-5 w-5 shrink-0 text-[#00D2FF]" />
                        <span>{item.text}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Frame ilustrativo da interface mobile */}
              <div className="lg:col-span-6 flex justify-center">
                <div className="w-full max-w-[330px] rounded-[2.25rem] border-4 border-white/15 bg-[#050505] p-4 shadow-2xl">
                  <div className="rounded-[1.6rem] bg-[#070F1C] p-4 space-y-4 border border-white/10">
                    <div className="flex items-center justify-between">
                      <Logo size="sm" href="" />
                      <Badge variant="gold">ACESSO ATIVO</Badge>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D182B] px-3 py-2.5 text-xs text-slate-400">
                      <Search className="h-4 w-4 text-[#00D2FF]" />
                      <span>Buscar praias, restaurantes, bairros...</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                      <div className="rounded-xl border border-white/10 bg-[#0D182B] p-3 text-white">
                        Restaurantes
                      </div>
                      <div className="rounded-xl border border-white/10 bg-[#0D182B] p-3 text-white">
                        Praias e lazer
                      </div>
                      <div className="rounded-xl border border-white/10 bg-[#0D182B] p-3 text-white">
                        Passeios
                      </div>
                      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-red-300">
                        Emergência 24h
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#00D2FF]/30 bg-[#0D182B] p-3 text-xs text-slate-300">
                      Interface leve, sem rolagem horizontal e com leitura fácil
                      em qualquer tela.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* OFERTA OFICIAL — R$ 47,90 */}
        <section
          id="oferta"
          className="border-y border-white/10 bg-[#050505] py-16 sm:py-20"
        >
          <Container>
            <div className="mx-auto max-w-2xl rounded-3xl border border-[#FFB800]/35 bg-[#0D182B] p-6 sm:p-10 text-center shadow-2xl">
              <Badge variant="gold">ACESSO INDIVIDUAL</Badge>
              <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold text-white">
                Garanta seu acesso ao Jampa Experience
              </h2>

              <div className="my-6 flex items-baseline justify-center gap-2">
                <span className="text-sm font-semibold text-slate-400">R$</span>
                <span className="font-display text-5xl sm:text-6xl font-extrabold text-gradient-sun">
                  47,90
                </span>
              </div>

              <ul className="mx-auto mb-8 max-w-md space-y-3 text-left text-sm text-slate-300">
                {[
                  "Guia completo por categorias, bairros e praias",
                  "Páginas individuais com fotos, horários e botão Como Chegar",
                  "Dicas editoriais, hospedagens e serviços de emergência",
                  "Avaliações reais e acesso individual autenticado",
                ].map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#00D2FF]" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <Link href="/checkout">
                <Button variant="primary" size="lg" fullWidth>
                  <span>QUERO ACESSAR O JAMPA EXPERIENCE</span>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <p className="mt-4 text-xs text-slate-400">
                Pagamento via Pix ou Cartão de Crédito com Mercado Pago.
              </p>
            </div>
          </Container>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-16 sm:py-20">
          <Container>
            <div className="mx-auto max-w-3xl">
              <h2 className="text-center font-display text-2xl sm:text-3xl font-bold text-white mb-10">
                Perguntas Frequentes
              </h2>
              <div className="space-y-4">
                {faqs.map((item) => (
                  <Card key={item.q}>
                    <h3 className="font-display text-base sm:text-lg font-bold text-white">
                      {item.q}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {item.a}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}
