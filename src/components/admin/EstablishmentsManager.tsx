"use client";

import { useState, type FormEvent } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Image as ImageIcon,
  Check,
  X,
  Search,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, Textarea } from "@/components/ui/FormFields";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/admin/slug";
import type {
  Category,
  Neighborhood,
  Beach,
  Establishment,
  EstablishmentPhoto,
  PriceRange,
  PublishStatus,
} from "@/types/database";

export interface AdminEstablishmentRow extends Establishment {
  establishment_categories: { category_id: string }[];
  establishment_regions: {
    neighborhood_id: string | null;
    beach_id: string | null;
  }[];
  establishment_tags: { tag: string }[];
  establishment_photos: EstablishmentPhoto[];
}

interface PhotoDraft {
  url: string;
  caption: string;
  is_primary: boolean;
}

export function EstablishmentsManager({
  initialEstablishments,
  categories,
  neighborhoods,
  beaches,
}: {
  initialEstablishments: AdminEstablishmentRow[];
  categories: Category[];
  neighborhoods: Neighborhood[];
  beaches: Beach[];
}) {
  const [items, setItems] = useState<AdminEstablishmentRow[]>(
    initialEstablishments
  );
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEstablishmentRow | null>(null);

  // Campos do formulário único multidestino
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [history, setHistory] = useState("");
  const [primaryCategoryId, setPrimaryCategoryId] = useState(
    categories[0]?.id ?? ""
  );
  const [extraCategoryIds, setExtraCategoryIds] = useState<string[]>([]);
  const [neighborhoodId, setNeighborhoodId] = useState(
    neighborhoods[0]?.id ?? ""
  );
  const [extraNeighborhoodIds, setExtraNeighborhoodIds] = useState<string[]>(
    []
  );
  const [beachIds, setBeachIds] = useState<string[]>([]);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [website, setWebsite] = useState("");
  const [openingHours, setOpeningHours] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [priceRange, setPriceRange] = useState<PriceRange | "">("moderate");
  const [tagsText, setTagsText] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<PublishStatus>("published");

  // Fotos
  const [photos, setPhotos] = useState<PhotoDraft[]>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [newPhotoCaption, setNewPhotoCaption] = useState("");

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setHistory("");
    setPrimaryCategoryId(categories[0]?.id ?? "");
    setExtraCategoryIds([]);
    setNeighborhoodId(neighborhoods[0]?.id ?? "");
    setExtraNeighborhoodIds([]);
    setBeachIds([]);
    setAddress("");
    setPhone("");
    setWhatsapp("");
    setInstagram("");
    setWebsite("");
    setOpeningHours("");
    setLatitude("");
    setLongitude("");
    setPriceRange("moderate");
    setTagsText("");
    setIsFeatured(false);
    setStatus("published");
    setPhotos([]);
    setNewPhotoUrl("");
    setNewPhotoCaption("");
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEdit = (est: AdminEstablishmentRow) => {
    setEditing(est);
    setName(est.name);
    setSlug(est.slug);
    setDescription(est.description);
    setHistory(est.history ?? "");
    setPrimaryCategoryId(est.primary_category_id);
    setExtraCategoryIds(
      (est.establishment_categories ?? []).map((c) => c.category_id)
    );
    setNeighborhoodId(est.neighborhood_id);
    setExtraNeighborhoodIds(
      (est.establishment_regions ?? [])
        .map((r) => r.neighborhood_id)
        .filter((id): id is string => Boolean(id))
    );
    setBeachIds(
      (est.establishment_regions ?? [])
        .map((r) => r.beach_id)
        .filter((id): id is string => Boolean(id))
    );
    setAddress(est.address ?? "");
    setPhone(est.phone ?? "");
    setWhatsapp(est.whatsapp ?? "");
    setInstagram(est.instagram ?? "");
    setWebsite(est.website ?? "");
    setOpeningHours(est.opening_hours ?? "");
    setLatitude(est.latitude !== null ? String(est.latitude) : "");
    setLongitude(est.longitude !== null ? String(est.longitude) : "");
    setPriceRange(est.price_range ?? "");
    setTagsText((est.establishment_tags ?? []).map((t) => t.tag).join(", "));
    setIsFeatured(est.is_featured);
    setStatus(est.status);
    setPhotos(
      [...(est.establishment_photos ?? [])]
        .sort((a, b) => a.display_order - b.display_order)
        .map((p) => ({
          url: p.url,
          caption: p.caption ?? "",
          is_primary: p.is_primary,
        }))
    );
    setNewPhotoUrl("");
    setNewPhotoCaption("");
    setErrorMsg(null);
    setModalOpen(true);
  };

  const toggleId = (
    id: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addPhoto = () => {
    const cleanUrl = newPhotoUrl.trim();
    if (!cleanUrl) return;
    setPhotos((prev) => [
      ...prev,
      {
        url: cleanUrl,
        caption: newPhotoCaption.trim(),
        is_primary: prev.length === 0,
      },
    ]);
    setNewPhotoUrl("");
    setNewPhotoCaption("");
  };

  const setPrimaryPhoto = (idx: number) => {
    setPhotos((prev) =>
      prev.map((p, i) => ({ ...p, is_primary: i === idx }))
    );
  };

  const removePhoto = (idx: number) => {
    setPhotos((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length > 0 && !next.some((p) => p.is_primary)) {
        next[0].is_primary = true;
      }
      return next;
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase não configurado.");
      return;
    }

    if (!primaryCategoryId || !neighborhoodId) {
      setErrorMsg("Selecione uma categoria principal e um bairro principal.");
      return;
    }

    const basePayload = {
      name: name.trim(),
      slug: (slug.trim() || slugify(name)).toLowerCase(),
      description: description.trim(),
      history: history.trim() || null,
      primary_category_id: primaryCategoryId,
      neighborhood_id: neighborhoodId,
      address: address.trim() || null,
      phone: phone.trim() || null,
      whatsapp: whatsapp.trim() || null,
      instagram: instagram.trim() || null,
      website: website.trim() || null,
      opening_hours: openingHours.trim() || null,
      latitude: latitude.trim() ? Number(latitude) : null,
      longitude: longitude.trim() ? Number(longitude) : null,
      price_range: priceRange || null,
      is_featured: isFeatured,
      status,
    };

    setSaving(true);
    let savedId = editing?.id ?? "";

    if (editing) {
      const { error } = await supabase
        .from("establishments")
        .update(basePayload)
        .eq("id", editing.id);
      if (error) {
        setSaving(false);
        setErrorMsg(error.message);
        return;
      }
    } else {
      const { data, error } = await supabase
        .from("establishments")
        .insert(basePayload)
        .select("id")
        .single();
      if (error || !data) {
        setSaving(false);
        setErrorMsg(error?.message ?? "Erro ao criar estabelecimento.");
        return;
      }
      savedId = data.id;
    }

    // 1. Categorias adicionais (1-para-N)
    const uniqueExtraCats = Array.from(
      new Set(extraCategoryIds.filter((id) => id !== primaryCategoryId))
    );
    await supabase
      .from("establishment_categories")
      .delete()
      .eq("establishment_id", savedId);
    if (uniqueExtraCats.length > 0) {
      await supabase.from("establishment_categories").insert(
        uniqueExtraCats.map((category_id) => ({
          establishment_id: savedId,
          category_id,
        }))
      );
    }

    // 2. Regiões/Bairros e Praias associadas
    await supabase
      .from("establishment_regions")
      .delete()
      .eq("establishment_id", savedId);
    const regionRows = [
      ...extraNeighborhoodIds
        .filter((id) => id !== neighborhoodId)
        .map((nId) => ({
          establishment_id: savedId,
          neighborhood_id: nId,
          beach_id: null,
        })),
      ...beachIds.map((bId) => ({
        establishment_id: savedId,
        neighborhood_id: null,
        beach_id: bId,
      })),
    ];
    if (regionRows.length > 0) {
      await supabase.from("establishment_regions").insert(regionRows);
    }

    // 3. Tags
    const parsedTags = Array.from(
      new Set(
        tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      )
    );
    await supabase
      .from("establishment_tags")
      .delete()
      .eq("establishment_id", savedId);
    if (parsedTags.length > 0) {
      await supabase.from("establishment_tags").insert(
        parsedTags.map((tag) => ({
          establishment_id: savedId,
          tag,
        }))
      );
    }

    // 4. Fotos
    await supabase
      .from("establishment_photos")
      .delete()
      .eq("establishment_id", savedId);
    if (photos.length > 0) {
      await supabase.from("establishment_photos").insert(
        photos.map((p, idx) => ({
          establishment_id: savedId,
          url: p.url,
          caption: p.caption || null,
          is_primary: p.is_primary,
          display_order: idx,
        }))
      );
    }

    // Recarrega o registro completo atualizado
    const { data: refreshed } = await supabase
      .from("establishments")
      .select(
        "*, establishment_categories(category_id), establishment_regions(neighborhood_id, beach_id), establishment_tags(tag), establishment_photos(*)"
      )
      .eq("id", savedId)
      .single();

    setSaving(false);

    if (refreshed) {
      const row = refreshed as AdminEstablishmentRow;
      setItems((prev) =>
        editing
          ? prev.map((item) => (item.id === row.id ? row : item))
          : [row, ...prev]
      );
    }
    setModalOpen(false);
  };

  const handleDelete = async (est: AdminEstablishmentRow) => {
    if (!window.confirm(`Excluir permanentemente "${est.name}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("establishments")
      .delete()
      .eq("id", est.id);
    if (!error) {
      setItems((prev) => prev.filter((item) => item.id !== est.id));
    }
  };

  const filtered = items.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Estabelecimentos (Cadastro Único)
          </h1>
          <p className="text-sm text-slate-400">
            Cadastre 1 única vez e selecione todas as categorias, bairros e
            praias onde o local deve aparecer.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          <span>Novo Estabelecimento</span>
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filtrar estabelecimentos..."
          className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0D182B] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#00D2FF] focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-400">
          Nenhum estabelecimento cadastrado ainda. Clique em{" "}
          <strong className="text-white">Novo Estabelecimento</strong> para
          começar.
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((est) => {
            const catName =
              categories.find((c) => c.id === est.primary_category_id)?.name ??
              "—";
            const neighName =
              neighborhoods.find((n) => n.id === est.neighborhood_id)?.name ??
              "—";
            const extraCount = est.establishment_categories?.length ?? 0;

            return (
              <Card
                key={est.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-bold text-white">
                      {est.name}
                    </h2>
                    <Badge
                      variant={
                        est.status === "published"
                          ? "cyan"
                          : est.status === "draft"
                          ? "gold"
                          : "neutral"
                      }
                    >
                      {est.status}
                    </Badge>
                    {est.is_featured && <Badge variant="gold">Destaque</Badge>}
                  </div>
                  <p className="text-xs text-slate-400">
                    {catName}
                    {extraCount > 0 ? ` (+${extraCount} categorias)` : ""} •{" "}
                    {neighName} •{" "}
                    <code>/estabelecimentos/{est.slug}</code>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEdit(est)}
                  >
                    <Pencil className="h-4 w-4" />
                    <span>Editar</span>
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(est)}
                    aria-label={`Excluir ${est.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal de Cadastro Único Multidestino */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing ? `Editar: ${editing.name}` : "Novo Estabelecimento (Cadastro Único)"
        }
        maxWidth="xl"
      >
        <form onSubmit={handleSave} className="space-y-6">
          {/* Dados Principais */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nome do Estabelecimento *"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editing) setSlug(slugify(e.target.value));
              }}
              placeholder="Ex: Restaurante Mangai"
              required
            />
            <Input
              label="Slug (URL: /estabelecimentos/...)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
            />
          </div>

          <Textarea
            label="Descrição completa *"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <Textarea
            label="História / Diferenciais (opcional)"
            value={history}
            onChange={(e) => setHistory(e.target.value)}
          />

          {/* Classificação Inteligente (1 Cadastro -> N Seções) */}
          <div className="rounded-2xl border border-[#00D2FF]/30 bg-[#070F1C] p-4 space-y-4">
            <p className="font-display text-sm font-bold text-[#00D2FF]">
              Classificação Inteligente (onde este local aparece no guia)
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Categoria Principal *"
                value={primaryCategoryId}
                onChange={(e) => setPrimaryCategoryId(e.target.value)}
                options={categories.map((c) => ({
                  value: c.id,
                  label: c.name,
                }))}
              />
              <Select
                label="Bairro Principal *"
                value={neighborhoodId}
                onChange={(e) => setNeighborhoodId(e.target.value)}
                options={neighborhoods.map((n) => ({
                  value: n.id,
                  label: n.name,
                }))}
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-300">
                Categorias adicionais (marque todas em que também deve aparecer):
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {categories
                  .filter((c) => c.id !== primaryCategoryId)
                  .map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D182B] px-3 py-2 text-xs text-slate-200 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={extraCategoryIds.includes(c.id)}
                        onChange={() => toggleId(c.id, setExtraCategoryIds)}
                        className="h-4 w-4 accent-[#00D2FF]"
                      />
                      <span>{c.name}</span>
                    </label>
                  ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-300">
                Bairros / Praias relacionados adicionais:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {neighborhoods
                  .filter((n) => n.id !== neighborhoodId)
                  .map((n) => (
                    <label
                      key={n.id}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D182B] px-3 py-2 text-xs text-slate-200 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={extraNeighborhoodIds.includes(n.id)}
                        onChange={() =>
                          toggleId(n.id, setExtraNeighborhoodIds)
                        }
                        className="h-4 w-4 accent-[#FFB800]"
                      />
                      <span>Bairro: {n.name}</span>
                    </label>
                  ))}
                {beaches.map((b) => (
                  <label
                    key={b.id}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D182B] px-3 py-2 text-xs text-slate-200 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={beachIds.includes(b.id)}
                      onChange={() => toggleId(b.id, setBeachIds)}
                      className="h-4 w-4 accent-[#00D2FF]"
                    />
                    <span>{b.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Contato, Endereço e Horários */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Endereço"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <Input
              label="Horário de Funcionamento"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
            />
            <Input
              label="Telefone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input
              label="WhatsApp"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="5583999999999"
            />
            <Input
              label="Instagram"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@perfil"
            />
            <Input
              label="Site"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
            />
            <Input
              label="Latitude"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="-7.115"
            />
            <Input
              label="Longitude"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="-34.825"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Faixa de Preço"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as PriceRange | "")}
              options={[
                { value: "", label: "Não informada" },
                { value: "economic", label: "Econômico ($)" },
                { value: "moderate", label: "Moderado ($$)" },
                { value: "upscale", label: "Sofisticado ($$$)" },
                { value: "luxury", label: "Luxo ($$$$)" },
              ]}
            />
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PublishStatus)}
              options={[
                { value: "published", label: "Publicado" },
                { value: "draft", label: "Rascunho" },
                { value: "archived", label: "Arquivado" },
              ]}
            />
            <Input
              label="Tags (separadas por vírgula)"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Regional, Família, Vista Mar"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#FFB800]"
            />
            <span>Exibir em Destaques do Guia</span>
          </label>

          {/* Galeria de Fotos */}
          <div className="rounded-2xl border border-white/10 bg-[#070F1C] p-4 space-y-3">
            <p className="font-display text-sm font-bold text-white flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-[#FFB800]" />
              <span>Galeria de Fotos</span>
            </p>
            <div className="grid gap-2 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <input
                  type="url"
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  placeholder="URL da foto (https://...)"
                  className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#0D182B] px-3 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={newPhotoCaption}
                  onChange={(e) => setNewPhotoCaption(e.target.value)}
                  placeholder="Legenda (ex: Fachada)"
                  className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#0D182B] px-3 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <Button
                  type="button"
                  variant="cyan"
                  size="sm"
                  fullWidth
                  onClick={addPhoto}
                >
                  Adicionar
                </Button>
              </div>
            </div>

            {photos.length > 0 && (
              <div className="space-y-2 pt-2">
                {photos.map((photo, idx) => (
                  <div
                    key={`${photo.url}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0D182B] p-2.5 text-xs"
                  >
                    <div className="truncate text-slate-300">
                      <span className="font-semibold text-white">
                        #{idx + 1}
                      </span>{" "}
                      {photo.caption ? `[${photo.caption}] ` : ""}
                      {photo.url}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPrimaryPhoto(idx)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold ${
                          photo.is_primary
                            ? "bg-[#FFB800]/20 text-[#FFB800]"
                            : "bg-white/5 text-slate-400 hover:text-white"
                        }`}
                      >
                        <Star className="h-3.5 w-3.5" />
                        <span>{photo.is_primary ? "Principal" : "Definir"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="text-red-400 hover:text-red-300 p-1"
                        aria-label="Remover foto"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
              className="flex-1"
            >
              <X className="h-4 w-4" />
              <span>Cancelar</span>
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saving}
              className="flex-1"
            >
              <Check className="h-4 w-4" />
              <span>{saving ? "Salvando..." : "Salvar Estabelecimento"}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
