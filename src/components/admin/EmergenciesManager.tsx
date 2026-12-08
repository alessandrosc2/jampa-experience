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
import type { EmergencyService } from "@/types/database";

const typeOptions = [
  { value: "hospital", label: "Hospital" },
  { value: "upa", label: "UPA" },
  { value: "pharmacy_24h", label: "Farmácia 24 horas" },
  { value: "emergency", label: "Serviço de Emergência" },
];

export function EmergenciesManager({
  initialServices,
}: {
  initialServices: EmergencyService[];
}) {
  const [items, setItems] = useState<EmergencyService[]>(initialServices);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmergencyService | null>(null);

  const [name, setName] = useState("");
  const [serviceType, setServiceType] =
    useState<EmergencyService["service_type"]>("hospital");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [openingHours, setOpeningHours] = useState("24 horas");
  const [notes, setNotes] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setName("");
    setServiceType("hospital");
    setAddress("");
    setPhone("");
    setOpeningHours("24 horas");
    setNotes("");
    setLat("");
    setLng("");
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEdit = (s: EmergencyService) => {
    setEditing(s);
    setName(s.name);
    setServiceType(s.service_type);
    setAddress(s.address);
    setPhone(s.phone);
    setOpeningHours(s.opening_hours);
    setNotes(s.notes ?? "");
    setLat(s.latitude !== null ? String(s.latitude) : "");
    setLng(s.longitude !== null ? String(s.longitude) : "");
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const payload = {
      name: name.trim(),
      service_type: serviceType,
      address: address.trim(),
      phone: phone.trim(),
      opening_hours: openingHours.trim(),
      notes: notes.trim() || null,
      latitude: lat.trim() ? Number(lat) : null,
      longitude: lng.trim() ? Number(lng) : null,
      verified_at: new Date().toISOString(),
      is_active: true,
    };

    setSaving(true);
    if (editing) {
      const { data, error } = await supabase
        .from("emergency_services")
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
        prev.map((x) => (x.id === editing.id ? (data as EmergencyService) : x))
      );
    } else {
      const { data, error } = await supabase
        .from("emergency_services")
        .insert(payload)
        .select("*")
        .single();
      setSaving(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setItems((prev) => [data as EmergencyService, ...prev]);
    }
    setModalOpen(false);
  };

  const handleDelete = async (s: EmergencyService) => {
    if (!window.confirm(`Excluir "${s.name}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("emergency_services")
      .delete()
      .eq("id", s.id);
    if (!error) setItems((prev) => prev.filter((x) => x.id !== s.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Serviços de Emergência
          </h1>
          <p className="text-sm text-slate-400">
            Hospitais, UPAs, farmácias 24h e serviços de emergência com data de
            verificação.
          </p>
        </div>
        <Button variant="primary" onClick={openNew}>
          <Plus className="h-4 w-4" />
          <span>Novo Serviço</span>
        </Button>
      </div>

      {items.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-400">
          Nenhum serviço de emergência cadastrado ainda.
        </Card>
      ) : (
        <div className="grid gap-3">
          {items.map((s) => (
            <Card
              key={s.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-base font-bold text-white">
                    {s.name}
                  </h2>
                  <Badge variant="danger">{s.service_type}</Badge>
                </div>
                <p className="text-xs text-slate-400">
                  {s.address} • Tel: {s.phone} • Verificado em{" "}
                  {new Date(s.verified_at).toLocaleDateString("pt-BR")}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEdit(s)}
                >
                  <Pencil className="h-4 w-4" />
                  <span>Editar</span>
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(s)}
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
        title={editing ? `Editar: ${editing.name}` : "Novo Serviço de Emergência"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nome *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Select
            label="Tipo *"
            value={serviceType}
            onChange={(e) =>
              setServiceType(e.target.value as EmergencyService["service_type"])
            }
            options={typeOptions}
          />
          <Input
            label="Endereço *"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Telefone *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Input
              label="Horário *"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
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
            label="Observações"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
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
              <span>{saving ? "Salvando..." : "Salvar"}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
