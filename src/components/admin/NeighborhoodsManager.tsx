"use client";

import { useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, MapPin, Umbrella, Check, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/FormFields";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/admin/slug";
import type { Neighborhood, Beach } from "@/types/database";

interface NeighborhoodLink {
  neighborhood_id: string;
  beach_id: string;
}

export function NeighborhoodsManager({
  initialNeighborhoods,
  initialBeaches,
  initialLinks,
}: {
  initialNeighborhoods: Neighborhood[];
  initialBeaches: Beach[];
  initialLinks: NeighborhoodLink[];
}) {
  const [neighborhoods, setNeighborhoods] =
    useState<Neighborhood[]>(initialNeighborhoods);
  const [beaches, setBeaches] = useState<Beach[]>(initialBeaches);
  const [links, setLinks] = useState<NeighborhoodLink[]>(initialLinks);

  // Modal Bairro
  const [neighModal, setNeighModal] = useState(false);
  const [editingNeigh, setEditingNeigh] = useState<Neighborhood | null>(null);
  const [nName, setNName] = useState("");
  const [nSlug, setNSlug] = useState("");
  const [nDesc, setNDesc] = useState("");
  const [nCover, setNCover] = useState("");
  const [nOrder, setNOrder] = useState("0");
  const [selectedBeachIds, setSelectedBeachIds] = useState<string[]>([]);

  // Modal Praia
  const [beachModal, setBeachModal] = useState(false);
  const [editingBeach, setEditingBeach] = useState<Beach | null>(null);
  const [bName, setBName] = useState("");
  const [bSlug, setBSlug] = useState("");
  const [bDesc, setBDesc] = useState("");

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openNewNeigh = () => {
    setEditingNeigh(null);
    setNName("");
    setNSlug("");
    setNDesc("");
    setNCover("");
    setNOrder(String(neighborhoods.length + 1));
    setSelectedBeachIds([]);
    setErrorMsg(null);
    setNeighModal(true);
  };

  const openEditNeigh = (n: Neighborhood) => {
    setEditingNeigh(n);
    setNName(n.name);
    setNSlug(n.slug);
    setNDesc(n.description ?? "");
    setNCover(n.cover_image_url ?? "");
    setNOrder(String(n.display_order));
    setSelectedBeachIds(
      links
        .filter((l) => l.neighborhood_id === n.id)
        .map((l) => l.beach_id)
    );
    setErrorMsg(null);
    setNeighModal(true);
  };

  const toggleBeach = (beachId: string) => {
    setSelectedBeachIds((prev) =>
      prev.includes(beachId)
        ? prev.filter((id) => id !== beachId)
        : [...prev, beachId]
    );
  };

  const handleSaveNeigh = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const payload = {
      name: nName.trim(),
      slug: (nSlug.trim() || slugify(nName)).toLowerCase(),
      description: nDesc.trim() || null,
      cover_image_url: nCover.trim() || null,
      display_order: Number(nOrder) || 0,
      is_active: true,
    };

    setSaving(true);
    let savedNeigh: Neighborhood | null = null;

    if (editingNeigh) {
      const { data, error } = await supabase
        .from("neighborhoods")
        .update(payload)
        .eq("id", editingNeigh.id)
        .select("*")
        .single();
      if (error) {
        setSaving(false);
        setErrorMsg(error.message);
        return;
      }
      savedNeigh = data as Neighborhood;
      setNeighborhoods((prev) =>
        prev
          .map((item) => (item.id === savedNeigh!.id ? savedNeigh! : item))
          .sort((a, b) => a.display_order - b.display_order)
      );
    } else {
      const { data, error } = await supabase
        .from("neighborhoods")
        .insert(payload)
        .select("*")
        .single();
      if (error) {
        setSaving(false);
        setErrorMsg(error.message);
        return;
      }
      savedNeigh = data as Neighborhood;
      setNeighborhoods((prev) =>
        [...prev, savedNeigh!].sort(
          (a, b) => a.display_order - b.display_order
        )
      );
    }

    // Atualiza associações bairro <-> praias
    await supabase
      .from("neighborhood_beaches")
      .delete()
      .eq("neighborhood_id", savedNeigh.id);

    if (selectedBeachIds.length > 0) {
      await supabase.from("neighborhood_beaches").insert(
        selectedBeachIds.map((beach_id) => ({
          neighborhood_id: savedNeigh!.id,
          beach_id,
        }))
      );
    }

    setLinks((prev) => [
      ...prev.filter((l) => l.neighborhood_id !== savedNeigh!.id),
      ...selectedBeachIds.map((beach_id) => ({
        neighborhood_id: savedNeigh!.id,
        beach_id,
      })),
    ]);

    setSaving(false);
    setNeighModal(false);
  };

  const handleDeleteNeigh = async (n: Neighborhood) => {
    if (!window.confirm(`Excluir o bairro "${n.name}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("neighborhoods")
      .delete()
      .eq("id", n.id);
    if (error) {
      window.alert(
        "Não foi possível excluir: existem estabelecimentos vinculados a este bairro."
      );
      return;
    }
    setNeighborhoods((prev) => prev.filter((item) => item.id !== n.id));
  };

  const openNewBeach = () => {
    setEditingBeach(null);
    setBName("");
    setBSlug("");
    setBDesc("");
    setErrorMsg(null);
    setBeachModal(true);
  };

  const openEditBeach = (b: Beach) => {
    setEditingBeach(b);
    setBName(b.name);
    setBSlug(b.slug);
    setBDesc(b.description ?? "");
    setErrorMsg(null);
    setBeachModal(true);
  };

  const handleSaveBeach = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const payload = {
      name: bName.trim(),
      slug: (bSlug.trim() || slugify(bName)).toLowerCase(),
      description: bDesc.trim() || null,
      is_active: true,
    };

    setSaving(true);
    if (editingBeach) {
      const { data, error } = await supabase
        .from("beaches")
        .update(payload)
        .eq("id", editingBeach.id)
        .select("*")
        .single();
      setSaving(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setBeaches((prev) =>
        prev.map((b) => (b.id === editingBeach.id ? (data as Beach) : b))
      );
    } else {
      const { data, error } = await supabase
        .from("beaches")
        .insert(payload)
        .select("*")
        .single();
      setSaving(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setBeaches((prev) => [...prev, data as Beach]);
    }
    setBeachModal(false);
  };

  return (
    <div className="space-y-10">
      {/* Seção Bairros */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Bairros & Regiões
            </h1>
            <p className="text-sm text-slate-400">
              Associe praias aos bairros para exibição automática nas páginas do
              guia.
            </p>
          </div>
          <Button variant="primary" onClick={openNewNeigh}>
            <Plus className="h-4 w-4" />
            <span>Novo Bairro</span>
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {neighborhoods.map((n) => {
            const linkedBeaches = links
              .filter((l) => l.neighborhood_id === n.id)
              .map((l) => beaches.find((b) => b.id === l.beach_id)?.name)
              .filter(Boolean);

            return (
              <Card key={n.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#FFB800]" />
                      <h2 className="font-display text-base font-bold text-white">
                        {n.name}
                      </h2>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      <code>/guia/bairros/{n.slug}</code>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openEditNeigh(n)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDeleteNeigh(n)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {linkedBeaches.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {linkedBeaches.map((bNameItem) => (
                      <Badge key={bNameItem} variant="cyan">
                        {bNameItem}
                      </Badge>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* Seção Praias */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Praias Cadastradas
            </h2>
            <p className="text-sm text-slate-400">
              Disponíveis para vincular aos bairros e aos estabelecimentos.
            </p>
          </div>
          <Button variant="cyan" onClick={openNewBeach}>
            <Plus className="h-4 w-4" />
            <span>Nova Praia</span>
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {beaches.map((b) => (
            <Card
              key={b.id}
              className="flex items-center justify-between gap-3 p-4"
            >
              <div className="flex items-center gap-2.5">
                <Umbrella className="h-4 w-4 text-[#00D2FF]" />
                <span className="font-semibold text-sm text-white">
                  {b.name}
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => openEditBeach(b)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* Modal Bairro */}
      <Modal
        isOpen={neighModal}
        onClose={() => setNeighModal(false)}
        title={editingNeigh ? `Editar Bairro: ${editingNeigh.name}` : "Novo Bairro"}
      >
        <form onSubmit={handleSaveNeigh} className="space-y-4">
          <Input
            label="Nome do Bairro"
            value={nName}
            onChange={(e) => {
              setNName(e.target.value);
              if (!editingNeigh) setNSlug(slugify(e.target.value));
            }}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Slug"
              value={nSlug}
              onChange={(e) => setNSlug(e.target.value)}
              required
            />
            <Input
              label="Ordem"
              type="number"
              value={nOrder}
              onChange={(e) => setNOrder(e.target.value)}
            />
          </div>
          <Input
            label="URL da Imagem de Capa (opcional)"
            value={nCover}
            onChange={(e) => setNCover(e.target.value)}
            placeholder="https://..."
          />
          <Textarea
            label="Descrição do Bairro"
            value={nDesc}
            onChange={(e) => setNDesc(e.target.value)}
          />

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-200">
              Praias relacionadas a este bairro
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {beaches.map((b) => (
                <label
                  key={b.id}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070F1C] px-3 py-2 text-xs text-slate-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedBeachIds.includes(b.id)}
                    onChange={() => toggleBeach(b.id)}
                    className="h-4 w-4 accent-[#00D2FF]"
                  />
                  <span>{b.name}</span>
                </label>
              ))}
            </div>
          </div>

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setNeighModal(false)}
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
              <span>{saving ? "Salvando..." : "Salvar"}</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Praia */}
      <Modal
        isOpen={beachModal}
        onClose={() => setBeachModal(false)}
        title={editingBeach ? `Editar Praia: ${editingBeach.name}` : "Nova Praia"}
      >
        <form onSubmit={handleSaveBeach} className="space-y-4">
          <Input
            label="Nome da Praia"
            value={bName}
            onChange={(e) => {
              setBName(e.target.value);
              if (!editingBeach) setBSlug(slugify(e.target.value));
            }}
            required
          />
          <Input
            label="Slug"
            value={bSlug}
            onChange={(e) => setBSlug(e.target.value)}
            required
          />
          <Textarea
            label="Descrição"
            value={bDesc}
            onChange={(e) => setBDesc(e.target.value)}
          />
          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setBeachModal(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="cyan"
              disabled={saving}
              className="flex-1"
            >
              {saving ? "Salvando..." : "Salvar Praia"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
