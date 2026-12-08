import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Star,
  Clock,
  DollarSign,
  Phone,
  AtSign,
  Globe,
  Navigation,
  Store,
  Tag,
} from "lucide-react";
import { GuideShell } from "@/components/layout/GuideShell";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EstablishmentGallery } from "@/components/guide/EstablishmentGallery";
import { EstablishmentActions } from "@/components/guide/EstablishmentActions";
import { ReviewsSection } from "@/components/guide/ReviewsSection";
import { getServerAuthContext } from "@/lib/auth/access";
import { getEstablishmentBySlug } from "@/lib/guide/queries";

const priceLabelMap: Record<string, string> = {
  economic: "Econômico ($)",
  moderate: "Moderado ($$)",
  upscale: "Sofisticado ($$$)",
  luxury: "Luxo ($$$$)",
};

async function EstablishmentContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const auth = await getServerAuthContext();

  if (auth.isConfigured && !auth.userId) {
    redirect(`/login?redirect=/estabelecimentos/${slug}`);
  }
  if (auth.isConfigured && !auth.hasActiveAccess) {
    redirect("/checkout");
  }

  const est = await getEstablishmentBySlug(slug, auth.userId);
  if (!est) {
    notFound();
  }

  const primaryPhoto = est.photos[0]?.url ?? null;
  const hasCoords = est.latitude !== null && est.longitude !== null;
  const mapsQuery = hasCoords
    ? `${est.latitude},${est.longitude}`
    : encodeURIComponent(
        [est.name, est.address, est.neighborhood?.name, "João Pessoa, PB"]
          .filter(Boolean)
          .join(", ")
      );
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <Container className="py-8 sm:py-10 space-y-10">
      <Link
        href="/guia"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar para o Guia</span>
      </Link>

      {/* HERO DO ESTABELECIMENTO */}
      <Card className="overflow-hidden p-0">
        <div className="relative h-64 sm:h-96 w-full bg-[#070F1C] border-b border-white/10">
          {primaryPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={primaryPhoto}
              alt={est.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-600">
              <Store className="h-16 w-16" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070F1C] via-[#070F1C]/40 to-transparent" />

          <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {est.primary_category && (
                <Link href={`/guia/categorias/${est.primary_category.slug}`}>
                  <Badge variant="cyan">{est.primary_category.name}</Badge>
                </Link>
              )}
              {est.additional_categories.map((cat) => (
                <Link key={cat.id} href={`/guia/categorias/${cat.slug}`}>
                  <Badge variant="neutral">{cat.name}</Badge>
                </Link>
              ))}
              {est.neighborhood && (
                <Link href={`/guia/bairros/${est.neighborhood.slug}`}>
                  <Badge variant="gold">
                    <MapPin className="h-3 w-3" />
                    <span>{est.neighborhood.name}</span>
                  </Badge>
                </Link>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white">
              {est.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-200">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Star className="h-4 w-4 fill-[#FFB800] text-[#FFB800]" />
                {est.reviews_count > 0 ? (
                  <>
                    <span>{Number(est.average_rating).toFixed(1)}</span>
                    <span className="text-slate-400">
                      ({est.reviews_count}{" "}
                      {est.reviews_count === 1 ? "avaliação" : "avaliações"})
                    </span>
                  </>
                ) : (
                  <span className="text-slate-400">
                    Ainda sem avaliações publicadas
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <EstablishmentActions
            establishmentId={est.id}
            establishmentName={est.name}
            userId={auth.userId}
            initialFavorited={est.is_favorited}
            phone={est.phone}
            whatsapp={est.whatsapp}
            instagram={est.instagram}
            website={est.website}
            mapsUrl={googleMapsUrl}
          />
        </div>
      </Card>

      {/* APRESENTAÇÃO + INFORMAÇÕES */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white">
              Apresentação
            </h2>
            <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-slate-300">
              {est.description}
            </p>

            {est.history && (
              <div className="border-t border-white/10 pt-4 space-y-2">
                <h3 className="font-display text-base font-bold text-[#FFB800]">
                  História e Diferenciais
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
                  {est.history}
                </p>
              </div>
            )}

            {est.tags.length > 0 && (
              <div className="border-t border-white/10 pt-4 flex flex-wrap gap-2">
                {est.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#070F1C] px-3 py-1.5 text-xs text-slate-300"
                  >
                    <Tag className="h-3 w-3 text-[#00D2FF]" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white">
              Informações
            </h2>

            <dl className="space-y-3 text-sm">
              {est.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-[#FFB800] mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-400">Endereço</dt>
                    <dd className="text-slate-100">{est.address}</dd>
                  </div>
                </div>
              )}

              {est.opening_hours && (
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-[#00D2FF] mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-400">Funcionamento</dt>
                    <dd className="text-slate-100">{est.opening_hours}</dd>
                  </div>
                </div>
              )}

              {est.price_range && (
                <div className="flex items-start gap-3">
                  <DollarSign className="h-4 w-4 shrink-0 text-[#FFB800] mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-400">Faixa de preço</dt>
                    <dd className="text-slate-100">
                      {priceLabelMap[est.price_range] ?? est.price_range}
                    </dd>
                  </div>
                </div>
              )}

              {est.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#00D2FF] mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-400">Telefone</dt>
                    <dd className="text-slate-100">{est.phone}</dd>
                  </div>
                </div>
              )}

              {est.instagram && (
                <div className="flex items-start gap-3">
                  <AtSign className="h-4 w-4 shrink-0 text-[#FFB800] mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-400">Instagram</dt>
                    <dd className="text-slate-100">{est.instagram}</dd>
                  </div>
                </div>
              )}

              {est.website && (
                <div className="flex items-start gap-3">
                  <Globe className="h-4 w-4 shrink-0 text-[#00D2FF] mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-400">Site oficial</dt>
                    <dd className="truncate text-[#00D2FF]">
                      <a
                        href={est.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {est.website}
                      </a>
                    </dd>
                  </div>
                </div>
              )}
            </dl>
          </Card>
        </div>
      </div>

      {/* GALERIA DE FOTOS */}
      <EstablishmentGallery
        photos={est.photos}
        establishmentName={est.name}
      />

      {/* LOCALIZAÇÃO */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Localização
            </h2>
            <p className="text-sm text-slate-400">
              {est.address || est.neighborhood?.name || "João Pessoa / PB"}
            </p>
          </div>
          <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="primary" size="md">
              <Navigation className="h-4 w-4" />
              <span>COMO CHEGAR</span>
            </Button>
          </a>
        </div>

        {hasCoords && (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#070F1C]">
            <iframe
              title={`Mapa de ${est.name}`}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                est.longitude! - 0.005
              }%2C${est.latitude! - 0.005}%2C${est.longitude! + 0.005}%2C${
                est.latitude! + 0.005
              }&layer=mapnik&marker=${est.latitude}%2C${est.longitude}`}
              className="h-72 w-full border-0"
              loading="lazy"
            />
          </div>
        )}
      </Card>

      {/* AVALIAÇÕES */}
      <ReviewsSection
        establishmentId={est.id}
        establishmentName={est.name}
        userId={auth.userId}
        hasActiveAccess={auth.hasActiveAccess}
        isBlocked={est.is_blocked_from_reviewing}
        initialReviews={est.reviews}
        averageRating={est.average_rating}
        reviewsCount={est.reviews_count}
      />
    </Container>
  );
}

export default function EstablishmentDetailPage({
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
        <EstablishmentContent params={params} />
      </Suspense>
    </GuideShell>
  );
}
