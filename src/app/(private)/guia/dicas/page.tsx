import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Lightbulb, Calendar } from "lucide-react";
import { GuideShell } from "@/components/layout/GuideShell";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Tip } from "@/types/database";

async function TipsContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId) redirect("/login?redirect=/guia/dicas");
  if (auth.isConfigured && !auth.hasActiveAccess) redirect("/checkout");

  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("tips")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .order("created_at", { ascending: false })
    : { data: [] };

  const tips = (data as (Tip & { created_at: string })[]) ?? [];

  return (
    <Container className="py-8 sm:py-10 space-y-8">
      <Link
        href="/guia"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar para o Guia</span>
      </Link>

      <div className="space-y-2">
        <Badge variant="gold">CONTEÚDO EDITORIAL</Badge>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
          Dicas de João Pessoa
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
          Orientações práticas e conteúdos editoriais para aproveitar melhor
          cada região da cidade.
        </p>
      </div>

      {tips.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {tips.map((tip) => (
            <Card key={tip.id} className="overflow-hidden p-0 flex flex-col">
              {tip.cover_image_url && (
                <div className="h-52 w-full border-b border-white/10 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tip.cover_image_url}
                    alt={tip.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 space-y-3 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-[#FFB800]" />
                  <span>
                    {new Date(
                      tip.published_at || tip.created_at
                    ).toLocaleDateString("pt-BR")}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-white">
                  {tip.title}
                </h2>
                {tip.subtitle && (
                  <p className="text-sm font-medium text-[#00D2FF]">
                    {tip.subtitle}
                  </p>
                )}
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
                  {tip.content}
                </p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Lightbulb className="h-6 w-6" />}
          title="Nenhuma dica publicada ainda"
          description="As dicas cadastradas e publicadas no Painel Administrativo aparecerão aqui."
        />
      )}
    </Container>
  );
}

export default function GuideTipsPage() {
  return (
    <GuideShell>
      <Suspense
        fallback={
          <Container className="py-10">
            <SkeletonCard />
          </Container>
        }
      >
        <TipsContent />
      </Suspense>
    </GuideShell>
  );
}
