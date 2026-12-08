"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2, Copy, Check, Images } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface MediaRow {
  id: string;
  storage_path: string;
  public_url: string;
  alt_text: string | null;
  created_at: string;
}

export function MediaLibraryManager({
  initialMedia,
  userId,
}: {
  initialMedia: MediaRow[];
  userId: string;
}) {
  const [items, setItems] = useState<MediaRow[]>(initialMedia);
  const [publicUrl, setPublicUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAddMedia = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanUrl = publicUrl.trim();
    if (!cleanUrl) return;

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setSaving(true);
    const { data, error } = await supabase
      .from("media")
      .insert({
        storage_path: `external/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,
        public_url: cleanUrl,
        alt_text: altText.trim() || null,
        uploaded_by: userId || null,
      })
      .select("*")
      .single();
    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setItems((prev) => [data as MediaRow, ...prev]);
    setPublicUrl("");
    setAltText("");
  };

  const handleCopy = async (id: string, url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remover este registro da biblioteca de imagens?"))
      return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from("media").delete().eq("id", id);
    if (!error) setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Biblioteca de Imagens
        </h1>
        <p className="text-sm text-slate-400">
          Centralize URLs de fotografias de João Pessoa para reutilizar nos
          estabelecimentos, bairros e dicas.
        </p>
      </div>

      <Card>
        <form onSubmit={handleAddMedia} className="grid gap-4 sm:grid-cols-12 items-end">
          <div className="sm:col-span-6">
            <Input
              label="URL da Imagem *"
              type="url"
              value={publicUrl}
              onChange={(e) => setPublicUrl(e.target.value)}
              placeholder="https://..."
              required
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              label="Descrição / Alt Text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Ex: Praia de Tambaú ao amanhecer"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" fullWidth disabled={saving}>
              <Plus className="h-4 w-4" />
              <span>{saving ? "..." : "Adicionar"}</span>
            </Button>
          </div>
        </form>
        {errorMsg && <p className="mt-2 text-xs text-red-400">{errorMsg}</p>}
      </Card>

      {items.length === 0 ? (
        <Card className="p-10 text-center space-y-2">
          <Images className="h-8 w-8 text-slate-500 mx-auto" />
          <p className="text-sm text-slate-400">
            Nenhuma imagem salva na biblioteca ainda.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden p-0 flex flex-col">
              <div className="h-44 w-full bg-[#070F1C] border-b border-white/10 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.public_url}
                  alt={item.alt_text || "Imagem da biblioteca"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <p className="text-xs text-slate-300 line-clamp-2">
                  {item.alt_text || item.public_url}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleCopy(item.id, item.public_url)}
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#00D2FF]" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar URL</span>
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
