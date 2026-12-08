import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Store,
  FolderTree,
  MapPin,
  Umbrella,
  Users,
  CheckCircle2,
  MessageSquareWarning,
  CreditCard,
  ShieldAlert,
  ArrowRight,
  Lightbulb,
  BedDouble,
  HeartPulse,
  Images,
  Settings,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function AdminDashboardContent() {
  const auth = await getServerAuthContext();

  if (auth.isConfigured && !auth.userId) {
    redirect("/login?redirect=/admin");
  }

  if (auth.isConfigured && !auth.isAdminOrModerator) {
    return (
      <div className="mx-auto max-w-md py-16">
        <Card className="text-center space-y-4 p-8">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold">Acesso Restrito</h1>
          <p className="text-sm text-slate-400">
            Esta área é exclusiva para administradores e moderadores do Jampa
            Experience.
          </p>
          <Link
            href="/guia"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0D182B] border border-white/15 px-5 text-sm font-medium text-white hover:border-[#00D2FF]"
          >
            Voltar ao Guia
          </Link>
        </Card>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  let counts = {
    profiles: 0,
    activeAccess: 0,
    establishments: 0,
    categories: 0,
    neighborhoods: 0,
    beaches: 0,
    reviews: 0,
    reports: 0,
    purchases: 0,
  };

  if (supabase) {
    const [
      { count: profilesCount },
      { count: activeAccessCount },
      { count: establishmentsCount },
      { count: categoriesCount },
      { count: neighborhoodsCount },
      { count: beachesCount },
      { count: reviewsCount },
      { count: reportsCount },
      { count: purchasesCount },
    ] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase
        .from("user_access")
        .select("*", { count: "exact", head: true })
        .eq("status", "active"),
      supabase
        .from("establishments")
        .select("*", { count: "exact", head: true }),
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase
        .from("neighborhoods")
        .select("*", { count: "exact", head: true }),
      supabase.from("beaches").select("*", { count: "exact", head: true }),
      supabase.from("reviews").select("*", { count: "exact", head: true }),
      supabase
        .from("review_reports")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("purchases")
        .select("*", { count: "exact", head: true })
        .eq("status", "approved"),
    ]);

    counts = {
      profiles: profilesCount ?? 0,
      activeAccess: activeAccessCount ?? 0,
      establishments: establishmentsCount ?? 0,
      categories: categoriesCount ?? 0,
      neighborhoods: neighborhoodsCount ?? 0,
      beaches: beachesCount ?? 0,
      reviews: reviewsCount ?? 0,
      reports: reportsCount ?? 0,
      purchases: purchasesCount ?? 0,
    };
  }

  const stats = [
    { label: "Usuários Cadastrados", value: counts.profiles, icon: Users },
    { label: "Acessos Ativos", value: counts.activeAccess, icon: CheckCircle2 },
    { label: "Estabelecimentos", value: counts.establishments, icon: Store },
    { label: "Categorias", value: counts.categories, icon: FolderTree },
    { label: "Bairros", value: counts.neighborhoods, icon: MapPin },
    { label: "Praias", value: counts.beaches, icon: Umbrella },
    {
      label: "Denúncias Pendentes",
      value: counts.reports,
      icon: MessageSquareWarning,
    },
    { label: "Vendas Aprovadas", value: counts.purchases, icon: CreditCard },
  ];

  const activeModules = [
    {
      href: "/admin/estabelecimentos",
      title: "Estabelecimentos (Cadastro Único)",
      desc: "Cadastre 1 única vez e marque categorias, bairros, praias e fotos.",
      icon: Store,
      ready: true,
    },
    {
      href: "/admin/categorias",
      title: "Categorias do Menu",
      desc: "Crie, edite, ordene e ative/desative categorias.",
      icon: FolderTree,
      ready: true,
    },
    {
      href: "/admin/bairros",
      title: "Bairros & Praias",
      desc: "Gerencie bairros, praias e suas associações.",
      icon: MapPin,
      ready: true,
    },
    {
      href: "/admin/dicas",
      title: "Dicas Editoriais",
      desc: "Publique guias editoriais por categoria, bairro e praia.",
      icon: Lightbulb,
      ready: true,
    },
    {
      href: "/admin/hospedagens",
      title: "Hospedagens",
      desc: "Gerencie hotéis, pousadas e links de reserva por bairro.",
      icon: BedDouble,
      ready: true,
    },
    {
      href: "/admin/emergencias",
      title: "Emergências 24h",
      desc: "Hospitais, UPAs e farmácias 24h com data de verificação.",
      icon: HeartPulse,
      ready: true,
    },
    {
      href: "/admin/moderacao",
      title: "Avaliações & Moderação",
      desc: "Analise denúncias, remova violações, bloqueie por local e audite ações.",
      icon: MessageSquareWarning,
      ready: true,
    },
    {
      href: "/admin/usuarios",
      title: "Usuários & Acessos",
      desc: "Gerencie perfis, permissões, liberação e revogação de acesso.",
      icon: Users,
      ready: true,
    },
    {
      href: "/admin/vendas",
      title: "Vendas & Pagamentos",
      desc: "Acompanhe pedidos aprovados, pendentes, recusados e reembolsos.",
      icon: CreditCard,
      ready: true,
    },
    {
      href: "/admin/midia",
      title: "Biblioteca de Imagens",
      desc: "Centralize e reutilize URLs de fotos de João Pessoa.",
      icon: Images,
      ready: true,
    },
    {
      href: "/admin/configuracoes",
      title: "Configurações Gerais",
      desc: "Defina preço, duração do acesso e canais de suporte.",
      icon: Settings,
      ready: true,
    },
  ];

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <Badge variant="gold">FASE 12 • PAINEL ADMINISTRATIVO COMPLETO</Badge>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Visão Geral da Plataforma
        </h1>
        <p className="text-sm text-slate-400">
          Métricas em tempo real diretamente do banco PostgreSQL no Supabase.
        </p>
      </div>

      {/* Métricas Reais */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <Card key={st.label} className="p-4 sm:p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {st.label}
                </span>
                <Icon className="h-4 w-4 text-[#00D2FF]" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                {st.value}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Todos os Módulos Ativos */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-white">
          Módulos de Gestão da Plataforma
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.href} href={mod.href} className="block group">
                <Card interactive className="h-full space-y-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFB800]/15 text-[#FFB800]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white group-hover:text-[#FFB800] transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-slate-400">{mod.desc}</p>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D2FF]">
                    <span>Abrir módulo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <AdminDashboardContent />
      </Suspense>
    </AdminShell>
  );
}
