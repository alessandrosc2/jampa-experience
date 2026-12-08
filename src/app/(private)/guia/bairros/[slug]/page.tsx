import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Umbrella, Store, BedDouble } from "lucide-react";
import { GuideShell } from "@/components/layout/GuideShell";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EstablishmentCard } from "@/components/guide/EstablishmentCard";
import { getServerAuthContext } from "@/lib/auth/access";
import { getNeighborhoodPageData } from "@/lib/guide/queries";

async function NeighborhoodContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const auth = await getServerAuthContext();

  if (auth.isConfigured && !auth.userId) {
    redirect(`/login?redirect=/guia/bairros/${slug}`);
  }
  if (auth.isConfigured && !auth.hasActiveAccess) {
    redirect("/checkout");
  }

  const data = await getNeighborhoodPageData(slug);
  if (!data) {
    notFound();
  }

  return (
    <Container className="py-8 sm:py-10 space-y-10">
      <Link
        href="/guia"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar para o Guia</span>
      </Link>

      {/* Capa e Cabeçalho do Bairro */}
      <Card className="overflow-hidden p-0">
        {data.neighborhood.cover_image_url && (
          <div className="h-52 sm:h-72 w-full overflow-hidden border-b border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.neighborhood.cover_image_url}
              alt={data.neighborhood.name}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-6 sm:p-8 space-y-4">
          <Badge variant="gold">
            <MapPin className="h-3.5 w-3.5" />
            <span>BAIRRO & REGIÃO</span>
          </Badge>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
            {data.neighborhood.name}
          </h1>
          {data.neighborhood.description && (
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              {data.neighborhood.description}
            </p>
          )}

          {data.beaches.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 mr-1">
                Praias relacionadas:
              </span>
              {data.beaches.map((beach) => (
                <Badge key={beach.id} variant="cyan">
                  <Umbrella className="h-3.5 w-3.5" />
                  <span>{beach.name}</span>
                </Badge>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Estabelecimentos neste Bairro */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Estabelecimentos em {data.neighborhood.name}
          </h2>
          <span className="text-xs text-slate-400">
            {data.establishments.length} local(is)
          </span>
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
            title={`Nenhum estabelecimento publicado em ${data.neighborhood.name}`}
            description="Quando você cadastrar estabelecimentos e associá-los a este bairro no Admin, eles aparecerão aqui automaticamente."
          />
        )}
      </section>

      {/* Hospedagens neste Bairro */}
      {data.accommodations.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Hospedagens em {data.neighborhood.name}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.accommodations.map((acc) => (
              <Card key={acc.id} className="space-y-2">
                <div className="flex items-center gap-2 text-[#00D2FF]">
                  <BedDouble className="h-4 w-4" />
                  <span className="text-xs font-semibold uppercase">
                    {acc.type}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-white">
                  {acc.name}
                </h3>
                <p className="text-sm text-slate-400 line-clamp-2">
                  {acc.description}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}

export default function NeighborhoodDetailPage({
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
        <NeighborhoodContent params={params} />
      </Suspense>
    </GuideShell>
  );
}
