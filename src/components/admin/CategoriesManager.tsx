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
import type { Category } from "@/types/database";

const iconOptions = [
  { value: "Utensils", label: "Restaurantes (Utensils)" },
  { value: "GlassWater", label: "Bares (GlassWater)" },
  { value: "Compass", label: "Passeios (Compass)" },
  { value: "Palette", label: "Artesanato (Palette)" },
  { value: "Landmark", label: "Cultura (Landmark)" },
  { value: "ShoppingBag", label: "Compras (ShoppingBag)" },
  { value: "Soup", label: "Gastronomia (Soup)" },
  { value: "Coffee", label: "Cafeterias (Coffee)" },
  { value: "Umbrella", label: "Praias (Umbrella)" },
  { value: "Briefcase", label: "Serviços (Briefcase)" },
];

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [iconName, setIconName] = useState("Utensils");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setIconName("Utensils");
    setDisplayOrder(String(categories.length + 1));
    setIsActive(true);
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? "");
    setIconName(cat.icon_name ?? "Utensils");
    setDisplayOrder(String(cat.display_order));
    setIsActive(cat.is_active);
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase não configurado.");
      return;
    }

    const payload = {
      name: name.trim(),
      slug: (slug.trim() || slugify(name)).toLowerCase(),
      description: description.trim() || null,
      icon_name: iconName,
      display_order: Number(displayOrder) || 0,
      is_active: isActive,
    };

    setSaving(true);
    if (editing) {
      const { data, error } = await supabase
        .from("categories")
        .update(payload)
        .eq("id", editing.id)
        .select("*")
        .single();
      setSaving(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setCategories((prev) =>
        prev
          .map((c) => (c.id === editing.id ? (data as Category) : c))
          .sort((a, b) => a.display_order - b.display_order)
      );
    } else {
      const { data, error } = await supabase
        .from("categories")
        .insert(payload)
        .select("*")
        .single();
      setSaving(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setCategories((prev) =>
        [...prev, data as Category].sort(
          (a, b) => a.display_order - b.display_order
        )
      );
    }

    setIsModalOpen(false);
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Excluir a categoria "${cat.name}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", cat.id);
    if (error) {
      window.alert(
        "Não foi possível excluir: verifique se existem estabelecimentos vinculados a esta categoria."
      );
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Categorias do Guia
          </h1>
          <p className="text-sm text-slate-400">
            Crie, edite, ordene ou ative/desative categorias exibidas no menu.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          <span>Nova Categoria</span>
        </Button>
      </div>

      <div className="grid gap-3">
        {categories.map((cat) => (
          <Card
            key={cat.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono text-slate-400">
                  #{cat.display_order}
                </span>
                <h2 className="font-display text-base font-bold text-white">
                  {cat.name}
                </h2>
                <Badge variant={cat.is_active ? "cyan" : "neutral"}>
                  {cat.is_active ? "Ativa" : "Inativa"}
                </Badge>
              </div>
              <p className="text-xs text-slate-400">
                Slug: <code>/guia/categorias/{cat.slug}</code>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => openEdit(cat)}
              >
                <Pencil className="h-4 w-4" />
                <span>Editar</span>
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDelete(cat)}
                aria-label={`Excluir ${cat.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? `Editar: ${editing.name}` : "Nova Categoria"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nome da Categoria"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editing) setSlug(slugify(e.target.value));
            }}
            required
          />
          <Input
            label="Slug (URL amigável)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Ícone"
              value={iconName}
              onChange={(e) => setIconName(e.target.value)}
              options={iconOptions}
            />
            <Input
              label="Ordem"
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
            />
          </div>
          <Textarea
            label="Descrição (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <label className="flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#00D2FF]"
            />
            <span>Categoria ativa no guia</span>
          </label>

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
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
    </div>
  );
}
