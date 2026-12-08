"use client";

import { useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, Textarea } from "@/components/ui/FormFields";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/admin/slug";
import type {
  Accommodation,
  Neighborhood,
  PriceRange,
  PublishStatus,
} from "@/types/database";

type AdminAccRow = Accommodation & { photos?: string[] };

export function AccommodationsManager({
  initialAccommodations,
  neighborhoods,
}: {
  initialAccommodations: AdminAccRow[];
  neighborhoods: Neighborhood[];
}) {
  const [items, setItems] = useState<AdminAccRow[]>(initialAccommodations);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminAccRow | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState("Hotel");
  const [description, setDescription] = useState("");
  const [neighborhoodId, setNeighborhoodId] = useState(
    neighborhoods[0]?.id ?? ""
  );
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [website, setWebsite] = useState("");
  const [bookingUrl, setBookingUrl] = useState("");
  const [priceRange, setPriceRange] = useState<PriceRange | "">("moderate");
  const [photosText, setPhotosText] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<PublishStatus>("published");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setType("Hotel");
    setDescription("");
    setNeighborhoodId(neighborhoods[0]?.id ?? "");
    setAddress("");
    setPhone("");
    setWhatsapp("");
    setWebsite("");
    setBookingUrl("");
    setPriceRange("moderate");
    setPhotosText("");
    setLat("");
    setLng("");
    setIsFeatured(false);
    setStatus("published");
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEdit = (acc: AdminAccRow) => {
    setEditing(acc);
    setName(acc.name);
    setSlug(acc.slug);
    setType(acc.type);
    setDescription(acc.description);
    setNeighborhoodId(acc.neighborhood_id);
    setAddress(acc.address ?? "");
    setPhone(acc.phone ?? "");
    setWhatsapp(acc.whatsapp ?? "");
    setWebsite(acc.website ?? "");
    setBookingUrl(acc.booking_url ?? "");
    setPriceRange(acc.price_range ?? "");
    setPhotosText(
      Array.isArray(acc.photos) ? acc.photos.join("\n") : ""
    );
    setLat(acc.latitude !== null ? String(acc.latitude) : "");
    setLng(acc.longitude !== null ? String(acc.longitude) : "");
    setIsFeatured(acc.is_featured);
    setStatus(acc.status);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const parsedPhotos = photosText
      .split(/\r?\n/)
      .map((u) => u.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      slug: (slug.trim() || slugify(name)).toLowerCase(),
      type: type.trim(),
      description: description.trim(),
      neighborhood_id: neighborhoodId,
      address: address.trim() || null,
      phone: phone.trim() || null,
      whatsapp: whatsapp.trim() || null,
      website: website.trim() || null,
      booking_url: bookingUrl.trim() || null,
      price_range: priceRange || null,
      photos: parsedPhotos,
      latitude: lat.trim() ? Number(lat) : null,
      longitude: lng.trim() ? Number(lng) : null,
      is_featured: isFeatured,
      status,
    };

    setSaving(true);
    if (editing) {
      const { data, error } = await supabase
        .from("accommodations")
        .update(payload)
        .eq("id", editing.id)
        .select("*")
        .single();
      setSaving(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setItems((prev) =>
        prev.map((x) => (x.id === editing.id ? (data as AdminAccRow) : x))
      );
    } else {
      const { data, error } = await supabase
        .from("accommodations")
        .insert(payload)
        .select("*")
        .single();
      setSaving(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setItems((prev) => [data as AdminAccRow, ...prev]);
    }
    setModalOpen(false);
  };

  const handleDelete = async (acc: AdminAccRow) => {
    if (!window.confirm(`Excluir "${acc.name}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("accommodations")
      .delete()
      .eq("id", acc.id);
    if (!error) setItems((prev) => prev.filter((x) => x.id !== acc.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Hospedagens
          </h1>
          <p className="text-sm text-slate-400">
            Hotéis, pousadas e acomodações organizados por bairro.
          </p>
        </div>
        <Button variant="primary" onClick={openNew}>
          <Plus className="h-4 w-4" />
          <span>Nova Hospedagem</span>
        </Button>
      </div>

      {items.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-400">
          Nenhuma hospedagem cadastrada ainda.
        </Card>
      ) : (
        <div className="grid gap-3">
          {items.map((acc) => {
            const neighName =
              neighborhoods.find((n) => n.id === acc.neighborhood_id)?.name ??
              "—";
            return (
              <Card
                key={acc.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-bold text-white">
                      {acc.name}
                    </h2>
                    <Badge variant="cyan">{acc.type}</Badge>
                    <Badge
                      variant={acc.status === "published" ? "cyan" : "gold"}
                    >
                      {acc.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400">
                    Bairro: {neighName}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEdit(acc)}
                  >
                    <Pencil className="h-4 w-4" />
                    <span>Editar</span>
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(acc)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar: ${editing.name}` : "Nova Hospedagem"}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nome *"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editing) setSlug(slugify(e.target.value));
              }}
              required
            />
            <Input
              label="Slug *"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
            />
            <Select
              label="Tipo *"
              value={type}
              onChange={(e) => setType(e.target.value)}
              options={[
                { value: "Hotel", label: "Hotel" },
                { value: "Pousada", label: "Pousada" },
                { value: "Resort", label: "Resort" },
                { value: "Flat", label: "Flat / Apart-hotel" },
                { value: "Hostel", label: "Hostel" },
              ]}
            />
            <Select
              label="Bairro *"
              value={neighborhoodId}
              onChange={(e) => setNeighborhoodId(e.target.value)}
              options={neighborhoods.map((n) => ({
                value: n.id,
                label: n.name,
              }))}
            />
          </div>

          <Textarea
            label="Descrição *"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Endereço"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <Input
              label="Link de Reserva"
              value={bookingUrl}
              onChange={(e) => setBookingUrl(e.target.value)}
              placeholder="https://..."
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
            />
            <Input
              label="Site"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
            <Select
              label="Faixa de Preço"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as PriceRange | "")}
              options={[
                { value: "", label: "Opcional" },
                { value: "economic", label: "Econômico ($)" },
                { value: "moderate", label: "Moderado ($$)" },
                { value: "upscale", label: "Sofisticado ($$$)" },
                { value: "luxury", label: "Luxo ($$$$)" },
              ]}
            />
            <Input
              label="Latitude"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
            />
            <Input
              label="Longitude"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
            />
          </div>

          <Textarea
            label="URLs das Fotos (uma por linha)"
            value={photosText}
            onChange={(e) => setPhotosText(e.target.value)}
            placeholder="https://..."
          />

          <div className="grid gap-4 sm:grid-cols-2 items-center">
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
            <label className="flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer pt-4">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#FFB800]"
              />
              <span>Destaque</span>
            </label>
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
              <span>{saving ? "Salvando..." : "Salvar Hospedagem"}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
