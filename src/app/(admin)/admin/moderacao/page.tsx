import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  ModerationManager,
  type AdminReviewRow,
  type AdminBlockRow,
  type AdminAuditRow,
} from "@/components/admin/ModerationManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function ModerationContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/admin/moderacao");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  if (!supabase || !auth.userId) {
    return (
      <ModerationManager
        moderatorId=""
        initialReviews={[]}
        initialBlocks={[]}
        initialAudit={[]}
      />
    );
  }

  const [{ data: reviewsData }, { data: blocksData }, { data: auditData }] =
    await Promise.all([
      supabase
        .from("reviews")
        .select(
          "id, establishment_id, user_id, rating, comment, status, created_at, establishments(name), profiles(full_name, email, is_globally_review_blocked), review_reports(id, reason, details, status, created_at)"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("establishment_review_blocks")
        .select(
          "id, establishment_id, user_id, reason, created_at, establishments(name), profiles!establishment_review_blocks_user_id_fkey(email)"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("review_moderation_actions")
        .select(
          "id, action, reason, created_at, establishments(name), affected:profiles!review_moderation_actions_affected_user_id_fkey(email), moderator:profiles!review_moderation_actions_moderator_id_fkey(email)"
        )
        .order("created_at", { ascending: false })
        .limit(100),
    ]);

  const initialReviews: AdminReviewRow[] = (reviewsData ?? []).map((r) => {
    const estObj = r.establishments as unknown as { name: string } | null;
    const profObj = r.profiles as unknown as {
      full_name: string | null;
      email: string;
      is_globally_review_blocked: boolean;
    } | null;

    return {
      id: r.id,
      establishment_id: r.establishment_id,
      user_id: r.user_id,
      rating: r.rating,
      comment: r.comment,
      status: r.status,
      created_at: r.created_at,
      establishment_name: estObj?.name ?? "Estabelecimento",
      user_name: profObj?.full_name?.trim() || "Usuário",
      user_email: profObj?.email ?? "",
      is_globally_blocked: Boolean(profObj?.is_globally_review_blocked),
      reports:
        (r.review_reports as AdminReviewRow["reports"]) ?? [],
    };
  });

  const initialBlocks: AdminBlockRow[] = (blocksData ?? []).map((b) => {
    const estObj = b.establishments as unknown as { name: string } | null;
    const profObj = b.profiles as unknown as { email: string } | null;
    return {
      id: b.id,
      establishment_id: b.establishment_id,
      establishment_name: estObj?.name ?? "Estabelecimento",
      user_id: b.user_id,
      user_email: profObj?.email ?? "",
      reason: b.reason,
      created_at: b.created_at,
    };
  });

  const initialAudit: AdminAuditRow[] = (auditData ?? []).map((a) => {
    const estObj = a.establishments as unknown as { name: string } | null;
    const affectedObj = a.affected as unknown as { email: string } | null;
    const modObj = a.moderator as unknown as { email: string } | null;
    return {
      id: a.id,
      action: a.action,
      reason: a.reason,
      created_at: a.created_at,
      establishment_name: estObj?.name ?? "Estabelecimento",
      affected_user_email: affectedObj?.email ?? "",
      moderator_email: modObj?.email ?? "",
    };
  });

  return (
    <ModerationManager
      moderatorId={auth.userId}
      initialReviews={initialReviews}
      initialBlocks={initialBlocks}
      initialAudit={initialAudit}
    />
  );
}

export default function AdminModerationPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <ModerationContent />
      </Suspense>
    </AdminShell>
  );
}
