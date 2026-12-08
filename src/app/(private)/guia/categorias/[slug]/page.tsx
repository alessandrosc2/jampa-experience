import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Store } from "lucide-react";
import { GuideShell } from "@/components/layout/GuideShell";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EstablishmentCard } from "@/components/guide/EstablishmentCard";
import { CategoryIcon } from "@/components/guide/CategoryIcon";
import { getServerAuthContext } from "@/lib/auth/access";
import { getCategoryPageData } from "@/lib/guide/queries";

async function CategoryContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const auth = await getServerAuthContext();

  if (auth.isConfigured && !auth.userId) {
    redirect(`/login?redirect=/guia/categorias/${slug}`);
  }
  if (auth.isConfigured && !auth.hasActiveAccess) {
    redirect("/checkout");
  }

  const data = await getCategoryPageData(slug);
  if (!data) {
    notFound();
  }

  return (
    <Container className="py-8 sm:py-10 space-y-8">
      <Link
        href="/guia"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar para o Guia</span>
      </Link>

      <div className="flex items-start gap-4">
        <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#00D2FF]">
          <CategoryIcon name={data.category.icon_name} className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <Badge variant="cyan">CATEGORIA DO GUIA</Badge>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
            {data.category.name}
          </h1>
          {data.category.description && (
            <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
              {data.category.description}
            </p>
          )}
        </div>
      </div>

      {data.establishments.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.establishments.map((est) => (
            <EstablishmentCard key={est.id} establishment={est} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Store className="h-6 w-6" />}
          title="Nenhum estabelecimento nesta categoria ainda"
          description="Assim que novos estabelecimentos forem publicados nesta categoria pelo Painel Administrativo, eles aparecerão aqui."
        />
      )}
    </Container>
  );
}

export default function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <GuideShell>
      <Suspense
        fallback={
          <Container className="py-10">
            <SkeletonCard />
          </Container>
        }
      >
        <CategoryContent params={params} />
      </Suspense>
    </GuideShell>
  );
}
