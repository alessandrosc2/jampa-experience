import Link from "next/link";
import { MapPin, Star, Store } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { EstablishmentSummary } from "@/lib/guide/queries";

const priceLabelMap: Record<string, string> = {
  economic: "$",
  moderate: "$$",
  upscale: "$$$",
  luxury: "$$$$",
};

export function EstablishmentCard({
  establishment,
}: {
  establishment: EstablishmentSummary;
}) {
  return (
    <Link href={`/estabelecimentos/${establishment.slug}`} className="block group">
      <Card interactive className="h-full overflow-hidden p-0">
        <div className="relative h-48 w-full bg-[#070F1C] border-b border-white/10 overflow-hidden">
          {establishment.primary_photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={establishment.primary_photo_url}
              alt={establishment.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-600">
              <Store className="h-10 w-10" />
            </div>
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {establishment.primary_category_name && (
              <Badge variant="cyan">{establishment.primary_category_name}</Badge>
            )}
            {establishment.is_featured && (
              <Badge variant="gold">Destaque</Badge>
            )}
          </div>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-white group-hover:text-[#00D2FF] transition-colors">
              {establishment.name}
            </h3>
            {establishment.price_range && (
              <span className="shrink-0 text-xs font-bold text-[#FFB800]">
                {priceLabelMap[establishment.price_range] ?? ""}
              </span>
            )}
          </div>

          <p className="line-clamp-2 text-sm text-slate-400">
            {establishment.description}
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#FFB800]" />
              <span>{establishment.neighborhood_name ?? "João Pessoa"}</span>
            </span>

            {establishment.reviews_count > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-white">
                <Star className="h-3.5 w-3.5 fill-[#FFB800] text-[#FFB800]" />
                <span>{Number(establishment.average_rating).toFixed(1)}</span>
                <span className="text-slate-400">
                  ({establishment.reviews_count})
                </span>
              </span>
            ) : (
              <span className="text-slate-500">Sem avaliações</span>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
