"use client";

import { useState } from "react";
import {
  Phone,
  MessageCircle,
  AtSign,
  Globe,
  Navigation,
  Heart,
  Share2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface EstablishmentActionsProps {
  establishmentId: string;
  establishmentName: string;
  userId: string | null;
  initialFavorited: boolean;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  website: string | null;
  mapsUrl: string;
}

export function EstablishmentActions({
  establishmentId,
  establishmentName,
  userId,
  initialFavorited,
  phone,
  whatsapp,
  instagram,
  website,
  mapsUrl,
}: EstablishmentActionsProps) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [favLoading, setFavLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleFavorite = async () => {
    if (!userId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setFavLoading(true);
    if (favorited) {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", userId)
        .eq("item_type", "establishment")
        .eq("item_id", establishmentId);
      if (!error) setFavorited(false);
    } else {
      const { error } = await supabase.from("favorites").insert({
        user_id: userId,
        item_type: "establishment",
        item_id: establishmentId,
      });
      if (!error) setFavorited(true);
    }
    setFavLoading(false);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${establishmentName} — Jampa Experience`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback para copiar link
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const cleanWhatsapp = whatsapp ? whatsapp.replace(/\D/g, "") : null;
  const igHandle = instagram ? instagram.replace(/^@/, "") : null;

  return (
    <div className="flex flex-wrap gap-2.5">
      <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
        <Button variant="primary" size="md">
          <Navigation className="h-4 w-4" />
          <span>COMO CHEGAR</span>
        </Button>
      </a>

      {cleanWhatsapp && (
        <a
          href={`https://wa.me/${cleanWhatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="cyan" size="md">
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp</span>
          </Button>
        </a>
      )}

      {phone && (
        <a href={`tel:${phone}`}>
          <Button variant="secondary" size="md">
            <Phone className="h-4 w-4 text-[#00D2FF]" />
            <span>Ligar</span>
          </Button>
        </a>
      )}

      {igHandle && (
        <a
          href={`https://instagram.com/${igHandle}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="secondary" size="md">
            <AtSign className="h-4 w-4 text-[#FFB800]" />
            <span>Instagram</span>
          </Button>
        </a>
      )}

      {website && (
        <a href={website} target="_blank" rel="noopener noreferrer">
          <Button variant="secondary" size="md">
            <Globe className="h-4 w-4 text-[#00D2FF]" />
            <span>Site</span>
          </Button>
        </a>
      )}

      {userId && (
        <Button
          type="button"
          variant="secondary"
          size="md"
          disabled={favLoading}
          onClick={toggleFavorite}
        >
          <Heart
            className={`h-4 w-4 ${
              favorited ? "fill-red-500 text-red-500" : "text-slate-300"
            }`}
          />
          <span>{favorited ? "Favoritado" : "Favoritar"}</span>
        </Button>
      )}

      <Button type="button" variant="secondary" size="md" onClick={handleShare}>
        {copied ? (
          <>
            <Check className="h-4 w-4 text-[#00D2FF]" />
            <span>Link copiado</span>
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4 text-slate-300" />
            <span>Compartilhar</span>
          </>
        )}
      </Button>
    </div>
  );
}
