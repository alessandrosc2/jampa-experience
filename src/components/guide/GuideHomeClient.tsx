"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, MapPin, HeartPulse, PhoneCall, Store, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { CategoryIcon } from "@/components/guide/CategoryIcon";
import { EstablishmentCard } from "@/components/guide/EstablishmentCard";
import type {
  Category,
  Neighborhood,
  Tip,
  Accommodation,
  EmergencyService,
} from "@/types/database";
import type { EstablishmentSummary } from "@/lib/guide/queries";

interface GuideHomeClientProps {
  categories: Category[];
  neighborhoods: Neighborhood[];
  establishments: EstablishmentSummary[];
  tips: Tip[];
  accommodations: Accommodation[];
  emergencies: EmergencyService[];
  isAdmin: boolean;
}

export function GuideHomeClient({
  categories,
  neighborhoods,
  establishments,
  tips,
  accommodations,
  emergencies,
  isAdmin,
}: GuideHomeClientProps) {
  const [search, setSearch] = useState("");

  const normalizedSearch = search.trim().toLowerCase();

  const filteredEstablishments = useMemo(() => {
    if (!normalizedSearch) return establishments;
    return establishments.filter(
      (est) =>
        est.name.toLowerCase().includes(normalizedSearch) ||
        est.description.toLowerCase().includes(normalizedSearch) ||
        (est.neighborhood_name ?? "").toLowerCase().includes(normalizedSearch) ||
        (est.primary_category_name ?? "").toLowerCase().includes(normalizedSearch)
    );
  }, [establishments, normalizedSearch]);

  const featuredEstablishments = useMemo(
    () => establishments.filter((e) => e.is_featured),
    [establishments]
  );

  return (
    <div className="space-y-10">
      {/* Boas-vindas + Busca Geral */}
      <section className="space-y-4">
        <Badge variant="cyan">GUIA TURÍSTICO • JOÃO PESSOA</Badge>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
          Explore João Pessoa com facilidade
        </h1>
        <div className="relative max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            aria-label="Buscar no guia"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar restaurantes, praias, bairros, passeios..."
            className="min-h-[52px] w-full rounded-2xl border border-white/15 bg-[#0D182B] pl-12 pr-11 text-base text-white placeholder:text-slate-500 focus:border-[#00D2FF] focus:outline-none focus:ring-2 focus:ring-[#00D2FF]/30"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Resultados da Busca (quando há termo digitado) */}
      {normalizedSearch ? (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-white">
            Resultados para &ldquo;{search}&rdquo; ({filteredEstablishments.length})
          </h2>
          {filteredEstablishments.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEstablishments.map((est) => (
                <EstablishmentCard key={est.id} establishment={est} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="Nenhum estabelecimento encontrado"
              description="Tente buscar por outro nome, bairro ou categoria."
            />
          )}
        </section>
      ) : (
        <>
          {/* Categorias Dinâmicas */}
          <section id="categorias" className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Categorias
              </h2>
              <span className="text-xs text-slate-400">
                {categories.length} categorias ativas
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/guia/categorias/${cat.slug}`}
                  className="block"
                >
                  <Card
                    interactive
                    className="flex h-full flex-col items-start gap-3 p-4"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D2FF]/10 text-[#00D2FF]">
                      <CategoryIcon name={cat.icon_name} />
                    </div>
                    <span className="font-display text-sm font-semibold text-white leading-snug">
                      {cat.name}
                    </span>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* Praias e Bairros */}
          <section id="bairros" className="space-y-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Praias e Bairros
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {neighborhoods.map((neigh) => (
                <Link
                  key={neigh.id}
                  href={`/guia/bairros/${neigh.slug}`}
                  className="block"
                >
                  <Card
                    interactive
                    className="flex h-full items-center gap-3 p-4"
                  >
                    <MapPin className="h-5 w-5 shrink-0 text-[#FFB800]" />
                    <span className="text-sm font-semibold text-slate-100">
                      {neigh.name}
                    </span>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* Estabelecimentos Publicados / Destaques */}
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                {featuredEstablishments.length > 0
                  ? "Estabelecimentos em Destaque"
                  : "Estabelecimentos no Guia"}
              </h2>
              {isAdmin && (
                <Link
                  href="/admin/estabelecimentos"
                  className="text-xs font-semibold text-[#FFB800] hover:underline"
                >
                  + Gerenciar no Admin
                </Link>
              )}
            </div>

            {establishments.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {(featuredEstablishments.length > 0
                  ? featuredEstablishments
                  : establishments
                )
                  .slice(0, 6)
                  .map((est) => (
                    <EstablishmentCard key={est.id} establishment={est} />
                  ))}
              </div>
            ) : (
              <EmptyState
                icon={<Store className="h-6 w-6" />}
                title="Nenhum estabelecimento publicado ainda"
                description={
                  isAdmin
                    ? "Acesse o Painel Administrativo para cadastrar o primeiro estabelecimento."
                    : "Os estabelecimentos cadastrados aparecerão aqui em breve."
                }
              />
            )}
          </section>

          {/* Dicas, Hospedagens e Emergência */}
          <section className="grid gap-5 md:grid-cols-3">
            <Link href="/guia/dicas" className="block">
              <Card id="dicas" interactive className="h-full">
                <Badge variant="gold">DICAS EDITORIAIS</Badge>
                <h3 className="mt-3 font-display text-lg font-bold text-white">
                  Dicas de João Pessoa
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  {tips.length > 0
                    ? `${tips.length} dica(s) publicada(s) disponíveis.`
                    : "Acesse a seção editorial de dicas."}
                </p>
              </Card>
            </Link>

            <Link href="/guia/hospedagens" className="block">
              <Card id="hospedagens" interactive className="h-full">
                <Badge variant="cyan">HOSPEDAGENS</Badge>
                <h3 className="mt-3 font-display text-lg font-bold text-white">
                  Hotéis e Pousadas
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  {accommodations.length > 0
                    ? `${accommodations.length} hospedagem(ns) publicada(s).`
                    : "Explore hospedagens organizadas por bairro."}
                </p>
              </Card>
            </Link>

            <Card id="emergencia" className="border-red-500/30 flex flex-col justify-between">
              <div>
                <Badge variant="danger">
                  <HeartPulse className="h-3.5 w-3.5" />
                  <span>EMERGÊNCIA</span>
                </Badge>
                <h3 className="mt-3 font-display text-lg font-bold text-white">
                  Acesso Rápido 24h
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  {emergencies.length > 0
                    ? `${emergencies.length} serviço(s) verificado(s) cadastrado(s).`
                    : "Hospitais, UPAs, farmácias 24h e números nacionais."}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <Link
                  href="/guia/emergencia"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-white/15 bg-[#070F1C] px-3 text-xs font-bold text-white hover:border-[#00D2FF]"
                >
                  Ver Serviços
                </Link>
                <a
                  href="tel:192"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 text-xs font-bold text-white hover:bg-red-500"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>SAMU 192</span>
                </a>
              </div>
            </Card>
          </section>
        </>
      )}
    </div>
  );
}
