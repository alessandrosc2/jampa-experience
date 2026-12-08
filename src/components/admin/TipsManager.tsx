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
import type {
  Tip,
  Category,
  Neighborhood,
  Beach,
  PublishStatus,
} from "@/types/database";

export interface AdminTipRow extends Tip {
  tip_categories: { category_id: string }[];
  tip_regions: { neighborhood_id: string | null; beach_id: string | null }[];
}

export function TipsManager({
  initialTips,
  categories,
  neighborhoods,
  beaches,
}: {
  initialTips: AdminTipRow[];
  categories: Category[];
  neighborhoods: Neighborhood[];
  beaches: Beach[];
}) {
  const [tips, setTips] = useState<AdminTipRow[]>(initialTips);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminTipRow | null>(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<PublishStatus>("published");
  const [catIds, setCatIds] = useState<string[]>([]);
  const [neighIds, setNeighIds] = useState<string[]>([]);
  const [beachIds, setBeachIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setSubtitle("");
    setCoverUrl("");
    setContent("");
    setStatus("published");
    setCatIds([]);
    setNeighIds([]);
    setBeachIds([]);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEdit = (t: AdminTipRow) => {
    setEditing(t);
    setTitle(t.title);
    setSubtitle(t.subtitle ?? "");
    setCoverUrl(t.cover_image_url ?? "");
    setContent(t.content);
    setStatus(t.status);
    setCatIds((t.tip_categories ?? []).map((c) => c.category_id));
    setNeighIds(
      (t.tip_regions ?? [])
        .map((r) => r.neighborhood_id)
        .filter((id): id is string => Boolean(id))
    );
    setBeachIds(
      (t.tip_regions ?? [])
        .map((r) => r.beach_id)
        .filter((id): id is string => Boolean(id))
    );
    setErrorMsg(null);
    setModalOpen(true);
  };

  const toggle = (
    id: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      cover_image_url: coverUrl.trim() || null,
      content: content.trim(),
      status,
      published_at:
        status === "published"
          ? editing?.published_at ?? new Date().toISOString()
          : null,
    };

    setSaving(true);
    let savedId = editing?.id ?? "";
    if (editing) {
      const { error } = await supabase
        .from("tips")
        .update(payload)
        .eq("id", editing.id);
      if (error) {
        setSaving(false);
        setErrorMsg(error.message);
        return;
      }
    } else {
      const { data, error } = await supabase
        .from("tips")
        .insert(payload)
        .select("id")
        .single();
      if (error || !data) {
        setSaving(false);
        setErrorMsg(error?.message ?? "Erro ao criar dica.");
        return;
      }
      savedId = data.id;
    }

    await supabase.from("tip_categories").delete().eq("tip_id", savedId);
    if (catIds.length > 0) {
      await supabase
        .from("tip_categories")
        .insert(catIds.map((category_id) => ({ tip_id: savedId, category_id })));
    }

    await supabase.from("tip_regions").delete().eq("tip_id", savedId);
    const regionRows = [
      ...neighIds.map((neighborhood_id) => ({
        tip_id: savedId,
        neighborhood_id,
        beach_id: null,
      })),
      ...beachIds.map((beach_id) => ({
        tip_id: savedId,
        neighborhood_id: null,
        beach_id,
      })),
    ];
    if (regionRows.length > 0) {
      await supabase.from("tip_regions").insert(regionRows);
    }

    const { data: refreshed } = await supabase
      .from("tips")
      .select("*, tip_categories(category_id), tip_regions(neighborhood_id, beach_id)")
      .eq("id", savedId)
      .single();

    setSaving(false);
    if (refreshed) {
      const row = refreshed as AdminTipRow;
      setTips((prev) =>
        editing
          ? prev.map((item) => (item.id === row.id ? row : item))
          : [row, ...prev]
      );
    }
    setModalOpen(false);
  };

  const handleDelete = async (tip: AdminTipRow) => {
    if (!window.confirm(`Excluir a dica "${tip.title}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from("tips").delete().eq("id", tip.id);
    if (!error) setTips((prev) => prev.filter((t) => t.id !== tip.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Dicas Editoriais
          </h1>
          <p className="text-sm text-slate-400">
            Cadastre conteúdos turísticos associados a categorias, bairros e
            praias.
          </p>
        </div>
        <Button variant="primary" onClick={openNew}>
          <Plus className="h-4 w-4" />
          <span>Nova Dica</span>
        </Button>
      </div>

      {tips.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-400">
          Nenhuma dica cadastrada ainda.
        </Card>
      ) : (
        <div className="grid gap-3">
          {tips.map((t) => (
            <Card
              key={t.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-base font-bold text-white">
                    {t.title}
                  </h2>
                  <Badge variant={t.status === "published" ? "cyan" : "gold"}>
                    {t.status}
                  </Badge>
                </div>
                {t.subtitle && (
                  <p className="text-xs text-slate-400">{t.subtitle}</p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEdit(t)}
                >
                  <Pencil className="h-4 w-4" />
                  <span>Editar</span>
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(t)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar Dica: ${editing.title}` : "Nova Dica"}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Título *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            label="Subtítulo"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
          <Input
            label="Imagem de Capa (URL)"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="https://..."
          />
          <Textarea
            label="Texto completo *"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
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

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-300">Categorias:</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map((c) => (
                <label
                  key={c.id}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070F1C] px-3 py-2 text-xs text-slate-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={catIds.includes(c.id)}
                    onChange={() => toggle(c.id, setCatIds)}
                    className="h-4 w-4 accent-[#00D2FF]"
                  />
                  <span>{c.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-300">
              Bairros & Praias relacionados:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {neighborhoods.map((n) => (
                <label
                  key={n.id}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070F1C] px-3 py-2 text-xs text-slate-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={neighIds.includes(n.id)}
                    onChange={() => toggle(n.id, setNeighIds)}
                    className="h-4 w-4 accent-[#FFB800]"
                  />
                  <span>{n.name}</span>
                </label>
              ))}
              {beaches.map((b) => (
                <label
                  key={b.id}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070F1C] px-3 py-2 text-xs text-slate-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={beachIds.includes(b.id)}
                    onChange={() => toggle(b.id, setBeachIds)}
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
              <span>{saving ? "Salvando..." : "Salvar Dica"}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
