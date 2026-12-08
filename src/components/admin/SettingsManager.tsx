"use client";

import { useState, type FormEvent } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SettingsManager({
  initialPriceBrl,
  initialDurationDays,
  initialSupportEmail,
  initialSupportWhatsapp,
}: {
  initialPriceBrl: number;
  initialDurationDays: number | null;
  initialSupportEmail: string;
  initialSupportWhatsapp: string;
}) {
  const [priceBrl, setPriceBrl] = useState(String(initialPriceBrl));
  const [durationDays, setDurationDays] = useState(
    initialDurationDays !== null ? String(initialDurationDays) : ""
  );
  const [supportEmail, setSupportEmail] = useState(initialSupportEmail);
  const [supportWhatsapp, setSupportWhatsapp] = useState(initialSupportWhatsapp);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const parsedPrice = Number(priceBrl);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg("Informe um preço válido maior que zero.");
      return;
    }

    const parsedDays = durationDays.trim() ? Number(durationDays) : null;

    setSaving(true);
    const [res1, res2] = await Promise.all([
      supabase.from("site_settings").upsert({
        key: "product_pricing",
        value: {
          price_brl: parsedPrice,
          access_duration_days: parsedDays,
        },
        updated_at: new Date().toISOString(),
      }),
      supabase.from("site_settings").upsert({
        key: "support_contacts",
        value: {
          email: supportEmail.trim(),
          whatsapp: supportWhatsapp.trim(),
        },
        updated_at: new Date().toISOString(),
      }),
    ]);
    setSaving(false);

    if (res1.error || res2.error) {
      setErrorMsg(res1.error?.message || res2.error?.message || "Erro ao salvar.");
      return;
    }

    setSavedMsg("Configurações atualizadas com sucesso.");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Configurações da Plataforma
        </h1>
        <p className="text-sm text-slate-400">
          Defina o valor do acesso, duração configurável e canais oficiais de
          suporte.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Preço do Acesso (R$)"
              type="number"
              step="0.01"
              value={priceBrl}
              onChange={(e) => setPriceBrl(e.target.value)}
              required
            />
            <Input
              label="Duração do Acesso em dias (vazio = vitalício)"
              type="number"
              min="1"
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              placeholder="Ex: 365 ou vazio para vitalício"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="E-mail de Suporte"
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              placeholder="suporte@jampaexperience.com.br"
            />
            <Input
              label="WhatsApp de Suporte"
              value={supportWhatsapp}
              onChange={(e) => setSupportWhatsapp(e.target.value)}
              placeholder="5583999999999"
            />
          </div>

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
          {savedMsg && (
            <div className="flex items-center gap-2 text-xs text-[#00D2FF]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{savedMsg}</span>
            </div>
          )}

          <Button type="submit" variant="primary" disabled={saving}>
            <Check className="h-4 w-4" />
            <span>{saving ? "Salvando..." : "Salvar Configurações"}</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
