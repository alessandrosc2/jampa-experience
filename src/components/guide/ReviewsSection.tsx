"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Star,
  Flag,
  Pencil,
  Trash2,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select, Textarea } from "@/components/ui/FormFields";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { PublishedReviewItem } from "@/lib/guide/queries";
import type { ReportReason } from "@/types/database";

interface ReviewsSectionProps {
  establishmentId: string;
  establishmentName: string;
  userId: string | null;
  hasActiveAccess: boolean;
  isBlocked: boolean;
  initialReviews: PublishedReviewItem[];
  averageRating: number;
  reviewsCount: number;
}

const reportReasonOptions: { value: ReportReason; label: string }[] = [
  { value: "racism_discrimination", label: "Racismo ou discriminação" },
  { value: "offense_threat", label: "Ofensa ou ameaça" },
  { value: "spam", label: "Spam" },
  { value: "fake_fraudulent", label: "Conteúdo falso ou fraudulento" },
  {
    value: "personal_data_exposure",
    label: "Exposição de informações pessoais",
  },
  { value: "other", label: "Outro motivo" },
];

export function ReviewsSection({
  establishmentId,
  establishmentName,
  userId,
  hasActiveAccess,
  isBlocked,
  initialReviews,
  averageRating,
  reviewsCount,
}: ReviewsSectionProps) {
  const router = useRouter();
  const [reviews, setReviews] = useState<PublishedReviewItem[]>(initialReviews);
  const [sortBy, setSortBy] = useState<"recent" | "highest" | "lowest">(
    "recent"
  );

  const myReview = useMemo(
    () => (userId ? reviews.find((r) => r.user_id === userId) ?? null : null),
    [reviews, userId]
  );

  const [isEditingMyReview, setIsEditingMyReview] = useState(false);
  const [rating, setRating] = useState<number>(myReview?.rating ?? 5);
  const [comment, setComment] = useState<string>(myReview?.comment ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  // Modal de Denúncia
  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason>(
    "racism_discrimination"
  );
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reportMsg, setReportMsg] = useState<string | null>(null);

  const distribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } as Record<number, number>;
    reviews.forEach((r) => {
      if (counts[r.rating] !== undefined) counts[r.rating] += 1;
    });
    return counts;
  }, [reviews]);

  const sortedReviews = useMemo(() => {
    const copy = [...reviews];
    if (sortBy === "highest") {
      return copy.sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === "lowest") {
      return copy.sort((a, b) => a.rating - b.rating);
    }
    return copy.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [reviews, sortBy]);

  const handleSaveReview = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!userId || !hasActiveAccess) return;
    if (comment.trim().length < 3) {
      setFeedback({
        type: "error",
        text: "Escreva um comentário com pelo menos 3 caracteres.",
      });
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setSubmitting(true);

    if (myReview) {
      const { data, error } = await supabase
        .from("reviews")
        .update({
          rating,
          comment: comment.trim(),
        })
        .eq("id", myReview.id)
        .eq("user_id", userId)
        .select("id, user_id, rating, comment, created_at, profiles(full_name)")
        .single();

      setSubmitting(false);
      if (error) {
        setFeedback({ type: "error", text: error.message });
        return;
      }

      const profileObj = data.profiles as unknown as {
        full_name: string | null;
      } | null;
      const updatedItem: PublishedReviewItem = {
        id: data.id,
        user_id: data.user_id,
        rating: data.rating,
        comment: data.comment,
        created_at: data.created_at,
        author_name: profileObj?.full_name?.trim() || "Você",
      };

      setReviews((prev) =>
        prev.map((r) => (r.id === updatedItem.id ? updatedItem : r))
      );
      setIsEditingMyReview(false);
      setFeedback({
        type: "success",
        text: "Sua avaliação foi atualizada com sucesso.",
      });
      router.refresh();
    } else {
      const { data, error } = await supabase
        .from("reviews")
        .insert({
          establishment_id: establishmentId,
          user_id: userId,
          rating,
          comment: comment.trim(),
        })
        .select("id, user_id, rating, comment, created_at, profiles(full_name)")
        .single();

      setSubmitting(false);
      if (error) {
        setFeedback({
          type: "error",
          text: error.message.includes("uq_one_review_per_user_establishment")
            ? "Você já possui uma avaliação neste estabelecimento."
            : error.message,
        });
        return;
      }

      const profileObj = data.profiles as unknown as {
        full_name: string | null;
      } | null;
      const createdItem: PublishedReviewItem = {
        id: data.id,
        user_id: data.user_id,
        rating: data.rating,
        comment: data.comment,
        created_at: data.created_at,
        author_name: profileObj?.full_name?.trim() || "Você",
      };

      setReviews((prev) => [createdItem, ...prev]);
      setFeedback({
        type: "success",
        text: "Avaliação publicada! Obrigado por contribuir.",
      });
      router.refresh();
    }
  };

  const handleDeleteMyReview = async () => {
    if (!myReview || !userId) return;
    if (!window.confirm("Deseja excluir sua avaliação deste estabelecimento?")) {
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", myReview.id)
      .eq("user_id", userId);

    if (!error) {
      setReviews((prev) => prev.filter((r) => r.id !== myReview.id));
      setRating(5);
      setComment("");
      setIsEditingMyReview(false);
      setFeedback({ type: "success", text: "Sua avaliação foi excluída." });
      router.refresh();
    }
  };

  const handleSubmitReport = async (e: FormEvent) => {
    e.preventDefault();
    if (!reportTargetId || !userId) return;

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setReporting(true);
    const { error } = await supabase.from("review_reports").insert({
      review_id: reportTargetId,
      reporter_user_id: userId,
      reason: reportReason,
      details: reportDetails.trim() || null,
    });
    setReporting(false);

    if (error) {
      setReportMsg(error.message);
      return;
    }

    setReportTargetId(null);
    setReportDetails("");
    setReportMsg(null);
    setFeedback({
      type: "success",
      text: "Denúncia registrada para análise da moderação.",
    });
  };

  const totalForBar = Math.max(reviews.length, 1);
  const computedAvg =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        ).toFixed(1)
      : reviewsCount > 0
      ? Number(averageRating).toFixed(1)
      : "—";

  return (
    <Card className="space-y-6">
      {/* Cabeçalho e Distribuição por Estrelas */}
      <div className="grid gap-6 md:grid-cols-12 border-b border-white/10 pb-6">
        <div className="md:col-span-5 space-y-2">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Avaliações — {establishmentName}
          </h2>
          <div className="flex items-baseline gap-3 pt-1">
            <span className="font-display text-4xl font-extrabold text-white">
              {computedAvg}
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    reviews.length > 0 && star <= Math.round(Number(computedAvg))
                      ? "fill-[#FFB800] text-[#FFB800]"
                      : "text-slate-600"
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Baseado em {reviews.length}{" "}
            {reviews.length === 1
              ? "avaliação publicada"
              : "avaliações publicadas"}
            .
          </p>
        </div>

        <div className="md:col-span-7 space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = distribution[star] ?? 0;
            const pct = Math.round((count / totalForBar) * 100);
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-8 font-semibold text-slate-300">
                  {star} ★
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#FFB800]"
                    style={{ width: `${reviews.length > 0 ? pct : 0}%` }}
                  />
                </div>
                <span className="w-8 text-right text-slate-400">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Área da Avaliação do Usuário */}
      {isBlocked ? (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
          <span>
            Seu usuário está bloqueado pela moderação para publicar novas
            avaliações neste estabelecimento.
          </span>
        </div>
      ) : userId && hasActiveAccess ? (
        myReview && !isEditingMyReview ? (
          <div className="rounded-2xl border border-[#00D2FF]/30 bg-[#070F1C] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#00D2FF]">
                Sua avaliação publicada
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setRating(myReview.rating);
                    setComment(myReview.comment);
                    setIsEditingMyReview(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Editar</span>
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={handleDeleteMyReview}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Excluir</span>
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[#FFB800]">
              {Array.from({ length: myReview.rating }).map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-[#FFB800]" />
              ))}
            </div>
            <p className="text-sm text-slate-200">{myReview.comment}</p>
          </div>
        ) : (
          <form
            onSubmit={handleSaveReview}
            className="rounded-2xl border border-white/10 bg-[#070F1C] p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-base font-bold text-white">
                {myReview ? "Editar sua avaliação" : "Deixe sua avaliação"}
              </p>
              <div
                className="flex items-center gap-1"
                role="radiogroup"
                aria-label="Nota de 1 a 5 estrelas"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} estrela${star > 1 ? "s" : ""}`}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating
                          ? "fill-[#FFB800] text-[#FFB800]"
                          : "text-slate-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <Textarea
              label="Seu comentário"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Conte como foi sua experiência neste local..."
              required
            />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting
                  ? "Salvando..."
                  : myReview
                  ? "Salvar alterações"
                  : "Publicar avaliação"}
              </Button>
              {isEditingMyReview && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsEditingMyReview(false)}
                >
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        )
      ) : null}

      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
            feedback.type === "error"
              ? "border-red-500/35 bg-red-500/10 text-red-300"
              : "border-[#00D2FF]/35 bg-[#00D2FF]/10 text-[#00D2FF]"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Lista e Ordenação */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-white">
            Comentários ({sortedReviews.length})
          </h3>
          {sortedReviews.length > 1 && (
            <select
              aria-label="Ordenar avaliações"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "recent" | "highest" | "lowest")
              }
              className="min-h-[40px] rounded-xl border border-white/15 bg-[#070F1C] px-3 text-xs font-medium text-white"
            >
              <option value="recent">Mais recentes</option>
              <option value="highest">Maior nota</option>
              <option value="lowest">Menor nota</option>
            </select>
          )}
        </div>

        {sortedReviews.length > 0 ? (
          <div className="space-y-3">
            {sortedReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-white/10 bg-[#070F1C] p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-sm text-white">
                      {rev.author_name}
                    </span>
                    <span className="ml-2 text-xs text-slate-500">
                      {new Date(rev.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FFB800]">
                      <Star className="h-3.5 w-3.5 fill-[#FFB800]" />
                      {rev.rating}.0
                    </span>
                    {userId && rev.user_id !== userId && (
                      <button
                        type="button"
                        onClick={() => {
                          setReportTargetId(rev.id);
                          setReportMsg(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-400"
                      >
                        <Flag className="h-3.5 w-3.5" />
                        <span>Denunciar</span>
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            Nenhuma avaliação publicada ainda. Seja o primeiro viajante a
            avaliar este local!
          </p>
        )}
      </div>

      {/* Modal de Denúncia */}
      <Modal
        isOpen={Boolean(reportTargetId)}
        onClose={() => setReportTargetId(null)}
        title="Denunciar Comentário"
      >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          <Select
            label="Motivo da denúncia"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value as ReportReason)}
            options={reportReasonOptions}
          />
          <Textarea
            label="Detalhes adicionais (opcional)"
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Descreva brevemente o ocorrido..."
          />
          {reportMsg && <p className="text-xs text-red-400">{reportMsg}</p>}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setReportTargetId(null)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="danger"
              disabled={reporting}
              className="flex-1"
            >
              {reporting ? "Enviando..." : "Enviar denúncia"}
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
