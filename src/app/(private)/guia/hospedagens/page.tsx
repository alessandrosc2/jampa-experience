import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  MapPin,
  Phone,
  MessageCircle,
  Globe,
  ExternalLink,
  Navigation,
} from "lucide-react";
import { GuideShell } from "@/components/layout/GuideShell";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Accommodation, Neighborhood } from "@/types/database";

const priceLabelMap: Record<string, string> = {
  economic: "$",
  moderate: "$$",
  upscale: "$$$",
  luxury: "$$$$",
};

async function AccommodationsContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/guia/hospedagens");
  if (auth.isConfigured && !auth.hasActiveAccess) redirect("/checkout");

  const supabase = await createSupabaseServerClient();
  const [{ data: accData }, { data: neighData }] = supabase
    ? await Promise.all([
        supabase
          .from("accommodations")
          .select("*")
          .eq("status", "published")
          .order("is_featured", { ascending: false })
          .order("name"),
        supabase
          .from("neighborhoods")
          .select("*")
          .eq("is_active", true)
          .order("display_order"),
      ])
    : [{ data: [] }, { data: [] }];

  const accommodations =
    (accData as (Accommodation & { photos?: string[] })[]) ?? [];
  const neighborhoods = (neighData as Neighborhood[]) ?? [];

  const grouped = neighborhoods
    .map((n) => ({
      neighborhood: n,
      items: accommodations.filter((a) => a.neighborhood_id === n.id),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <Container className="py-8 sm:py-10 space-y-10">
      <Link
        href="/guia"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar para o Guia</span>
      </Link>

      <div className="space-y-2">
        <Badge variant="cyan">HOSPEDAGENS POR BAIRRO</Badge>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
          Hotéis, Pousadas e Acomodações
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
          Hospedagens organizadas por bairro em João Pessoa com contatos
          diretos e links de reserva.
        </p>
      </div>

      {grouped.length > 0 ? (
        <div className="space-y-10">
          {grouped.map(({ neighborhood, items }) => (
            <section key={neighborhood.id} className="space-y-4">
              <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                <MapPin className="h-5 w-5 text-[#FFB800]" />
                <h2 className="font-display text-xl font-bold text-white">
                  {neighborhood.name}
                </h2>
              </div>

              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {items.map((acc) => {
                  const firstPhoto =
                    Array.isArray(acc.photos) && acc.photos.length > 0
                      ? acc.photos[0]
                      : null;
                  const cleanWa = acc.whatsapp
                    ? acc.whatsapp.replace(/\D/g, "")
                    : null;
                  const mapsQuery =
                    acc.latitude !== null && acc.longitude !== null
                      ? `${acc.latitude},${acc.longitude}`
                      : encodeURIComponent(
                          [acc.name, acc.address, neighborhood.name, "João Pessoa"]
                            .filter(Boolean)
                            .join(", ")
                        );

                  return (
                    <Card
                      key={acc.id}
                      className="overflow-hidden p-0 flex flex-col"
                    >
                      {firstPhoto && (
                        <div className="h-44 w-full border-b border-white/10 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={firstPhoto}
                            alt={acc.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-5 space-y-3 flex-1 flex flex-col">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="cyan">{acc.type}</Badge>
                          {acc.price_range && (
                            <span className="text-xs font-bold text-[#FFB800]">
                              {priceLabelMap[acc.price_range] ?? ""}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-lg font-bold text-white">
                          {acc.name}
                        </h3>
                        <p className="text-sm text-slate-400 flex-1">
                          {acc.description}
                        </p>
                        {acc.address && (
                          <p className="text-xs text-slate-400">
                            {acc.address}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
                          {acc.booking_url && (
                            <a
                              href={acc.booking_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button variant="primary" size="sm">
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>Reservar</span>
                              </Button>
                            </a>
                          )}
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button variant="secondary" size="sm">
                              <Navigation className="h-3.5 w-3.5 text-[#00D2FF]" />
                              <span>Localização</span>
                            </Button>
                          </a>
                          {cleanWa && (
                            <a
                              href={`https://wa.me/${cleanWa}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button variant="cyan" size="sm">
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>WhatsApp</span>
                              </Button>
                            </a>
                          )}
                          {acc.phone && (
                            <a href={`tel:${acc.phone}`}>
                              <Button variant="secondary" size="sm">
                                <Phone className="h-3.5 w-3.5" />
                                <span>Ligar</span>
                              </Button>
                            </a>
                          )}
                          {acc.website && (
                            <a
                              href={acc.website}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button variant="secondary" size="sm">
                                <Globe className="h-3.5 w-3.5" />
                                <span>Site</span>
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<BedDouble className="h-6 w-6" />}
          title="Nenhuma hospedagem publicada ainda"
          description="As hospedagens cadastradas e publicadas no Painel Administrativo aparecerão organizadas por bairro aqui."
        />
      )}
    </Container>
  );
}

export default function GuideAccommodationsPage() {
  return (
    <GuideShell>
      <Suspense
        fallback={
          <Container className="py-10">
            <SkeletonCard />
          </Container>
        }
      >
        <AccommodationsContent />
      </Suspense>
    </GuideShell>
  );
}
