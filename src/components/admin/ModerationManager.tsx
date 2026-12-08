"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Star,
  Flag,
  EyeOff,
  RotateCcw,
  Trash2,
  ShieldBan,
  History,
  MessageSquareWarning,
  Search,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select, Textarea } from "@/components/ui/FormFields";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ReviewStatus } from "@/types/database";

export interface AdminReviewRow {
  id: string;
  establishment_id: string;
  user_id: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  created_at: string;
  establishment_name: string;
  user_name: string;
  user_email: string;
  is_globally_blocked: boolean;
  reports: {
    id: string;
    reason: string;
    details: string | null;
    status: string;
    created_at: string;
  }[];
}

export interface AdminBlockRow {
  id: string;
  establishment_id: string;
  establishment_name: string;
  user_id: string;
  user_email: string;
  reason: string;
  created_at: string;
}

export interface AdminAuditRow {
  id: string;
  action: string;
  reason: string;
  created_at: string;
  establishment_name: string;
  affected_user_email: string;
  moderator_email: string;
}

const reasonLabels: Record<string, string> = {
  racism_discrimination: "Racismo ou discriminação",
  offense_threat: "Ofensa ou ameaça",
  spam: "Spam",
  fake_fraudulent: "Conteúdo falso ou fraudulento",
  personal_data_exposure: "Exposição de informações pessoais",
  other: "Outro motivo",
};

const actionLabels: Record<string, string> = {
  hide: "Ocultada temporariamente",
  restore: "Restaurada",
  remove: "Excluída por violação",
  block_establishment: "Bloqueio no estabelecimento",
  block_global: "Bloqueio geral de avaliações",
  appeal_received: "Recurso do usuário registrado",
};

export function ModerationManager({
  moderatorId,
  initialReviews,
  initialBlocks,
  initialAudit,
}: {
  moderatorId: string;
  initialReviews: AdminReviewRow[];
  initialBlocks: AdminBlockRow[];
  initialAudit: AdminAuditRow[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"reviews" | "blocks" | "audit">("reviews");
  const [reviews, setReviews] = useState<AdminReviewRow[]>(initialReviews);
  const [blocks, setBlocks] = useState<AdminBlockRow[]>(initialBlocks);
  const [audit] = useState<AdminAuditRow[]>(initialAudit);

  // Filtros
  const [estFilter, setEstFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [starFilter, setStarFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [onlyReported, setOnlyReported] = useState(false);

  // Modal de Moderação
  const [selectedReview, setSelectedReview] = useState<AdminReviewRow | null>(
    null
  );
  const [modAction, setModAction] = useState<
    "hide" | "restore" | "remove" | "appeal_received"
  >("remove");
  const [modReason, setModReason] = useState("");
  const [blockEstablishment, setBlockEstablishment] = useState(true);
  const [blockGlobal, setBlockGlobal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const establishmentOptions = useMemo(() => {
    const map = new Map<string, string>();
    reviews.forEach((r) => map.set(r.establishment_id, r.establishment_name));
    return Array.from(map.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (estFilter !== "all" && r.establishment_id !== estFilter) return false;
      if (starFilter !== "all" && r.rating !== Number(starFilter)) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (
        onlyReported &&
        !r.reports.some((rep) => rep.status === "pending")
      ) {
        return false;
      }
      if (userSearch.trim()) {
        const q = userSearch.trim().toLowerCase();
        if (
          !r.user_name.toLowerCase().includes(q) &&
          !r.user_email.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [reviews, estFilter, starFilter, statusFilter, onlyReported, userSearch]);

  const openModModal = (
    rev: AdminReviewRow,
    action: "hide" | "restore" | "remove" | "appeal_received"
  ) => {
    setSelectedReview(rev);
    setModAction(action);
    setModReason("");
    setBlockEstablishment(action === "remove");
    setBlockGlobal(false);
    setErrorMsg(null);
  };

  const handleExecuteModeration = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedReview) return;
    if (modReason.trim().length < 5) {
      setErrorMsg("Informe o motivo administrativo (mínimo 5 caracteres).");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setSaving(true);
    setErrorMsg(null);

    // 1. Atualiza status da avaliação se for hide / restore / remove
    if (modAction !== "appeal_received") {
      const nextStatus: ReviewStatus =
        modAction === "hide"
          ? "hidden"
          : modAction === "restore"
          ? "published"
          : "removed";

      const { error: revErr } = await supabase
        .from("reviews")
        .update({ status: nextStatus })
        .eq("id", selectedReview.id);

      if (revErr) {
        setSaving(false);
        setErrorMsg(revErr.message);
        return;
      }

      // Marca denúncias pendentes desta avaliação como revisadas
      await supabase
        .from("review_reports")
        .update({ status: "reviewed" })
        .eq("review_id", selectedReview.id)
        .eq("status", "pending");

      setReviews((prev) =>
        prev.map((r) =>
          r.id === selectedReview.id
            ? {
                ...r,
                status: nextStatus,
                reports: r.reports.map((rep) =>
                  rep.status === "pending"
                    ? { ...rep, status: "reviewed" }
                    : rep
                ),
              }
            : r
        )
      );
    }

    // 2. Registra ação na trilha de auditoria imutável
    await supabase.from("review_moderation_actions").insert({
      review_id: selectedReview.id,
      establishment_id: selectedReview.establishment_id,
      affected_user_id: selectedReview.user_id,
      moderator_id: moderatorId,
      action: modAction,
      reason: modReason.trim(),
    });

    // 3. Bloqueio específico por estabelecimento (quando aplicável)
    if (modAction === "remove" && blockEstablishment) {
      await supabase.from("establishment_review_blocks").upsert(
        {
          establishment_id: selectedReview.establishment_id,
          user_id: selectedReview.user_id,
          reason: modReason.trim(),
          blocked_by: moderatorId,
        },
        { onConflict: "establishment_id,user_id" }
      );

      await supabase.from("review_moderation_actions").insert({
        review_id: selectedReview.id,
        establishment_id: selectedReview.establishment_id,
        affected_user_id: selectedReview.user_id,
        moderator_id: moderatorId,
        action: "block_establishment",
        reason: modReason.trim(),
      });
    }

    // 4. Bloqueio global em caso de abuso recorrente
    if (modAction === "remove" && blockGlobal) {
      await supabase
        .from("profiles")
        .update({ is_globally_review_blocked: true })
        .eq("id", selectedReview.user_id);

      await supabase.from("review_moderation_actions").insert({
        review_id: selectedReview.id,
        establishment_id: selectedReview.establishment_id,
        affected_user_id: selectedReview.user_id,
        moderator_id: moderatorId,
        action: "block_global",
        reason: modReason.trim(),
      });
    }

    setSaving(false);
    setSelectedReview(null);
    router.refresh();
  };

  const handleUnblockEstablishment = async (blockId: string) => {
    if (!window.confirm("Remover este bloqueio específico do estabelecimento?")) {
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("establishment_review_blocks")
      .delete()
      .eq("id", blockId);
    if (!error) {
      setBlocks((prev) => prev.filter((b) => b.id !== blockId));
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="gold">FASE 10 • AVALIAÇÕES E MODERAÇÃO</Badge>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Moderação & Auditoria de Avaliações
        </h1>
        <p className="text-sm text-slate-400">
          Analise denúncias, remova violações com bloqueio específico por
          estabelecimento e consulte a trilha de auditoria imutável.
        </p>
      </div>

      {/* Abas */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={tab === "reviews" ? "primary" : "secondary"}
          size="sm"
          onClick={() => setTab("reviews")}
        >
          <MessageSquareWarning className="h-4 w-4" />
          <span>Avaliações ({reviews.length})</span>
        </Button>
        <Button
          type="button"
          variant={tab === "blocks" ? "primary" : "secondary"}
          size="sm"
          onClick={() => setTab("blocks")}
        >
          <ShieldBan className="h-4 w-4" />
          <span>Bloqueios por Local ({blocks.length})</span>
        </Button>
        <Button
          type="button"
          variant={tab === "audit" ? "primary" : "secondary"}
          size="sm"
          onClick={() => setTab("audit")}
        >
          <History className="h-4 w-4" />
          <span>Histórico / Auditoria ({audit.length})</span>
        </Button>
      </div>

      {/* ABA 1: AVALIAÇÕES */}
      {tab === "reviews" && (
        <div className="space-y-5">
          <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Filtrar por usuário..."
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#070F1C] pl-9 pr-3 text-sm text-white"
              />
            </div>

            <Select
              label=""
              aria-label="Filtrar por estabelecimento"
              value={estFilter}
              onChange={(e) => setEstFilter(e.target.value)}
              options={[
                { value: "all", label: "Todos os estabelecimentos" },
                ...establishmentOptions,
              ]}
            />

            <Select
              label=""
              aria-label="Filtrar por estrelas"
              value={starFilter}
              onChange={(e) => setStarFilter(e.target.value)}
              options={[
                { value: "all", label: "Todas as notas" },
                { value: "5", label: "5 estrelas" },
                { value: "4", label: "4 estrelas" },
                { value: "3", label: "3 estrelas" },
                { value: "2", label: "2 estrelas" },
                { value: "1", label: "1 estrela" },
              ]}
            />

            <Select
              label=""
              aria-label="Filtrar por status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: "all", label: "Todos os status" },
                { value: "published", label: "Publicadas" },
                { value: "hidden", label: "Ocultas" },
                { value: "removed", label: "Removidas" },
              ]}
            />

            <label className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#070F1C] px-3 text-xs font-medium text-slate-200 cursor-pointer min-h-[42px]">
              <input
                type="checkbox"
                checked={onlyReported}
                onChange={(e) => setOnlyReported(e.target.checked)}
                className="h-4 w-4 accent-red-500"
              />
              <span>Com denúncia pendente</span>
            </label>
          </Card>

          {filteredReviews.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-400">
              Nenhuma avaliação encontrada para os filtros selecionados.
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredReviews.map((rev) => {
                const pendingReports = rev.reports.filter(
                  (r) => r.status === "pending"
                );
                return (
                  <Card key={rev.id} className="space-y-3 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold text-white">
                            {rev.establishment_name}
                          </span>
                          <Badge
                            variant={
                              rev.status === "published"
                                ? "cyan"
                                : rev.status === "hidden"
                                ? "gold"
                                : "danger"
                            }
                          >
                            {rev.status}
                          </Badge>
                          {pendingReports.length > 0 && (
                            <Badge variant="danger">
                              <Flag className="h-3 w-3" />
                              <span>{pendingReports.length} denúncia(s)</span>
                            </Badge>
                          )}
                          {rev.is_globally_blocked && (
                            <Badge variant="danger">Bloqueio Geral</Badge>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">
                          Usuário: <strong className="text-slate-200">{rev.user_name}</strong> ({rev.user_email}) •{" "}
                          {new Date(rev.created_at).toLocaleDateString("pt-BR")}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-xl border border-[#FFB800]/30 bg-[#FFB800]/10 px-2.5 py-1 text-xs font-bold text-[#FFB800]">
                        <Star className="h-3.5 w-3.5 fill-[#FFB800]" />
                        {rev.rating}.0
                      </span>
                    </div>

                    <p className="rounded-xl bg-[#070F1C] p-3.5 text-sm text-slate-200 border border-white/5">
                      {rev.comment}
                    </p>

                    {rev.reports.length > 0 && (
                      <div className="space-y-1.5 rounded-xl border border-red-500/25 bg-red-500/5 p-3 text-xs">
                        <p className="font-semibold text-red-300">
                          Denúncias registradas:
                        </p>
                        {rev.reports.map((rep) => (
                          <p key={rep.id} className="text-slate-300">
                            •{" "}
                            <strong>
                              {reasonLabels[rep.reason] ?? rep.reason}
                            </strong>{" "}
                            ({rep.status})
                            {rep.details ? ` — "${rep.details}"` : ""}
                          </p>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {rev.status === "published" && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => openModModal(rev, "hide")}
                        >
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Ocultar</span>
                        </Button>
                      )}
                      {rev.status !== "published" && (
                        <Button
                          type="button"
                          variant="cyan"
                          size="sm"
                          onClick={() => openModModal(rev, "restore")}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Restaurar</span>
                        </Button>
                      )}
                      {rev.status !== "removed" && (
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => openModModal(rev, "remove")}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Excluir por Violação</span>
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => openModModal(rev, "appeal_received")}
                      >
                        <span>Registrar Recurso</span>
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ABA 2: BLOQUEIOS POR ESTABELECIMENTO */}
      {tab === "blocks" && (
        <div className="space-y-3">
          {blocks.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-400">
              Nenhum bloqueio específico por estabelecimento registrado.
            </Card>
          ) : (
            blocks.map((b) => (
              <Card
                key={b.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
              >
                <div className="space-y-1">
                  <p className="font-display text-sm font-bold text-white">
                    {b.user_email} — bloqueado em {b.establishment_name}
                  </p>
                  <p className="text-xs text-slate-400">Motivo: {b.reason}</p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleUnblockEstablishment(b.id)}
                >
                  Desbloquear
                </Button>
              </Card>
            ))
          )}
        </div>
      )}

      {/* ABA 3: AUDITORIA IMUTÁVEL */}
      {tab === "audit" && (
        <div className="space-y-3">
          {audit.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-400">
              Nenhuma ação administrativa registrada ainda.
            </Card>
          ) : (
            audit.map((a) => (
              <Card key={a.id} className="space-y-1.5 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="gold">
                    {actionLabels[a.action] ?? a.action}
                  </Badge>
                  <span className="text-slate-400">
                    {new Date(a.created_at).toLocaleString("pt-BR")}
                  </span>
                </div>
                <p className="text-sm text-white font-semibold">
                  {a.establishment_name} — Usuário afetado: {a.affected_user_email}
                </p>
                <p className="text-slate-300">Motivo: {a.reason}</p>
                <p className="text-slate-500">
                  Responsável: {a.moderator_email}
                </p>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Modal de Confirmação de Moderação */}
      <Modal
        isOpen={Boolean(selectedReview)}
        onClose={() => setSelectedReview(null)}
        title={`Ação de Moderação — ${actionLabels[modAction] ?? modAction}`}
      >
        <form onSubmit={handleExecuteModeration} className="space-y-4">
          <Input
            label="Estabelecimento / Usuário"
            value={
              selectedReview
                ? `${selectedReview.establishment_name} (${selectedReview.user_email})`
                : ""
            }
            disabled
          />

          <Textarea
            label="Motivo administrativo (obrigatório para auditoria) *"
            value={modReason}
            onChange={(e) => setModReason(e.target.value)}
            placeholder="Descreva o motivo conforme as regras da plataforma..."
            required
          />

          {modAction === "remove" && (
            <div className="space-y-2 rounded-xl border border-red-500/25 bg-red-500/5 p-3">
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={blockEstablishment}
                  onChange={(e) => setBlockEstablishment(e.target.checked)}
                  className="h-4 w-4 accent-red-500"
                />
                <span>
                  Bloquear este usuário de avaliar novamente este
                  estabelecimento
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs text-red-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={blockGlobal}
                  onChange={(e) => setBlockGlobal(e.target.checked)}
                  className="h-4 w-4 accent-red-500"
                />
                <span>
                  Aplicar bloqueio geral de avaliações (abuso recorrente)
                </span>
              </label>
            </div>
          )}

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setSelectedReview(null)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant={modAction === "remove" ? "danger" : "primary"}
              disabled={saving}
              className="flex-1"
            >
              {saving ? "Registrando..." : "Confirmar Ação"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
