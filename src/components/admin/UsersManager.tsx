"use client";

import { useMemo, useState } from "react";
import { Search, ShieldCheck, CheckCircle2, Ban, UserCog } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/FormFields";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AccessStatus, UserRole } from "@/types/database";

export interface AdminUserRow {
  id: string;
  full_name: string | null;
  email: string;
  role: UserRole;
  is_globally_review_blocked: boolean;
  created_at: string;
  access_status: AccessStatus | "none";
  granted_at: string | null;
  expires_at: string | null;
}

export function UsersManager({
  initialUsers,
  currentAdminId,
}: {
  initialUsers: AdminUserRow[];
  currentAdminId: string;
}) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [accessFilter, setAccessFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (accessFilter !== "all" && u.access_status !== accessFilter)
        return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !(u.full_name ?? "").toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [users, roleFilter, accessFilter, search]);

  const handleRoleChange = async (userId: string, nextRole: UserRole) => {
    if (userId === currentAdminId && nextRole !== "admin") {
      window.alert("Você não pode remover sua própria permissão de admin.");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusyId(userId);
    const { error } = await supabase
      .from("profiles")
      .update({ role: nextRole })
      .eq("id", userId);
    setBusyId(null);
    if (!error) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
      );
    }
  };

  const handleAccessChange = async (
    userId: string,
    nextStatus: "active" | "revoked"
  ) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusyId(userId);
    const now = new Date().toISOString();
    const { error } = await supabase.from("user_access").upsert(
      {
        user_id: userId,
        status: nextStatus,
        granted_at: nextStatus === "active" ? now : null,
        revoked_reason:
          nextStatus === "revoked" ? "Revogado pelo administrador" : null,
      },
      { onConflict: "user_id" }
    );
    setBusyId(null);
    if (!error) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                access_status: nextStatus,
                granted_at: nextStatus === "active" ? now : u.granted_at,
              }
            : u
        )
      );
    }
  };

  const handleToggleGlobalReviewBlock = async (user: AdminUserRow) => {
    const nextVal = !user.is_globally_review_blocked;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusyId(user.id);
    const { error } = await supabase
      .from("profiles")
      .update({ is_globally_review_blocked: nextVal })
      .eq("id", user.id);
    setBusyId(null);
    if (!error) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id ? { ...u, is_globally_review_blocked: nextVal } : u
        )
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Usuários & Controle de Acesso
        </h1>
        <p className="text-sm text-slate-400">
          Gerencie perfis, permissões administrativas, liberação/revogação de
          acesso e bloqueios de avaliações.
        </p>
      </div>

      <Card className="grid gap-3 sm:grid-cols-3 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome ou e-mail..."
            className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070F1C] pl-9 pr-3 text-sm text-white"
          />
        </div>

        <Select
          label=""
          aria-label="Filtrar por perfil"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          options={[
            { value: "all", label: "Todos os perfis" },
            { value: "tourist", label: "Turista" },
            { value: "moderator", label: "Moderador" },
            { value: "admin", label: "Administrador" },
          ]}
        />

        <Select
          label=""
          aria-label="Filtrar por status de acesso"
          value={accessFilter}
          onChange={(e) => setAccessFilter(e.target.value)}
          options={[
            { value: "all", label: "Todos os acessos" },
            { value: "active", label: "Acesso Ativo" },
            { value: "pending", label: "Pendente" },
            { value: "revoked", label: "Revogado" },
            { value: "none", label: "Sem compra" },
          ]}
        />
      </Card>

      <div className="space-y-3">
        {filtered.map((u) => (
          <Card
            key={u.id}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:p-5"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-white">
                  {u.full_name?.trim() || "Sem nome informado"}
                </h2>
                <Badge
                  variant={
                    u.role === "admin"
                      ? "gold"
                      : u.role === "moderator"
                      ? "cyan"
                      : "neutral"
                  }
                >
                  <ShieldCheck className="h-3 w-3" />
                  <span>{u.role}</span>
                </Badge>
                <Badge
                  variant={
                    u.access_status === "active"
                      ? "cyan"
                      : u.access_status === "revoked"
                      ? "danger"
                      : "neutral"
                  }
                >
                  {u.access_status === "active"
                    ? "Acesso Ativo"
                    : u.access_status === "revoked"
                    ? "Revogado"
                    : u.access_status === "pending"
                    ? "Pendente"
                    : "Sem acesso"}
                </Badge>
                {u.is_globally_review_blocked && (
                  <Badge variant="danger">Avaliação Bloqueada</Badge>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {u.email} • Cadastrado em{" "}
                {new Date(u.created_at).toLocaleDateString("pt-BR")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={`Alterar perfil de ${u.email}`}
                value={u.role}
                disabled={busyId === u.id}
                onChange={(e) =>
                  handleRoleChange(u.id, e.target.value as UserRole)
                }
                className="min-h-[38px] rounded-xl border border-white/15 bg-[#070F1C] px-3 text-xs font-semibold text-white"
              >
                <option value="tourist">Turista</option>
                <option value="moderator">Moderador</option>
                <option value="admin">Admin</option>
              </select>

              {u.access_status !== "active" ? (
                <Button
                  type="button"
                  variant="cyan"
                  size="sm"
                  disabled={busyId === u.id}
                  onClick={() => handleAccessChange(u.id, "active")}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Liberar Acesso</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={busyId === u.id}
                  onClick={() => handleAccessChange(u.id, "revoked")}
                >
                  <Ban className="h-3.5 w-3.5" />
                  <span>Revogar</span>
                </Button>
              )}

              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busyId === u.id}
                onClick={() => handleToggleGlobalReviewBlock(u)}
              >
                <UserCog className="h-3.5 w-3.5" />
                <span>
                  {u.is_globally_review_blocked
                    ? "Desbloquear Aval."
                    : "Bloquear Aval."}
                </span>
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
