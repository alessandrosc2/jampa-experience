"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, X, Expand } from "lucide-react";
import type { EstablishmentPhoto } from "@/types/database";

export function EstablishmentGallery({
  photos,
  establishmentName,
}: {
  photos: EstablishmentPhoto[];
  establishmentName: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (photos.length === 0) return null;

  const close = () => setActiveIndex(null);
  const prev = () =>
    setActiveIndex((i) =>
      i === null ? null : (i - 1 + photos.length) % photos.length
    );
  const next = () =>
    setActiveIndex((i) => (i === null ? null : (i + 1) % photos.length));

  return (
    <section className="space-y-4">
      <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
        Galeria de Fotos ({photos.length})
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#0D182B] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2FF]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.url}
              alt={photo.caption || `${establishmentName} — foto ${idx + 1}`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
              <span className="text-xs font-medium text-white truncate">
                {photo.caption || "Ampliar foto"}
              </span>
              <Expand className="h-4 w-4 shrink-0 text-[#00D2FF]" />
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {activeIndex !== null && photos[activeIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Visualização ampliada da foto"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Fechar galeria"
            className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:border-[#00D2FF]"
          >
            <X className="h-5 w-5" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                aria-label="Foto anterior"
                className="absolute left-3 sm:left-6 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:border-[#00D2FF]"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                aria-label="Próxima foto"
                className="absolute right-3 sm:right-6 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:border-[#00D2FF]"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[activeIndex].url}
              alt={photos[activeIndex].caption || establishmentName}
              className="max-h-[80vh] w-auto rounded-2xl object-contain"
            />
            {photos[activeIndex].caption && (
              <p className="text-sm text-slate-200 text-center">
                {photos[activeIndex].caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
