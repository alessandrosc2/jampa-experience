import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  UsersManager,
  type AdminUserRow,
} from "@/components/admin/UsersManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AccessStatus, UserRole } from "@/types/database";

async function UsersContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/admin/usuarios");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  if (!supabase || !auth.userId) {
    return <UsersManager initialUsers={[]} currentAdminId="" />;
  }

  const [{ data: profilesData }, { data: accessData }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, role, is_globally_review_blocked, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("user_access")
      .select("user_id, status, granted_at, expires_at"),
  ]);

  const accessMap = new Map<
    string,
    { status: AccessStatus; granted_at: string | null; expires_at: string | null }
  >();
  (accessData ?? []).forEach((a) => {
    accessMap.set(a.user_id, {
      status: a.status as AccessStatus,
      granted_at: a.granted_at,
      expires_at: a.expires_at,
    });
  });

  const initialUsers: AdminUserRow[] = (profilesData ?? []).map((p) => {
    const acc = accessMap.get(p.id);
    return {
      id: p.id,
      full_name: p.full_name,
      email: p.email,
      role: p.role as UserRole,
      is_globally_review_blocked: Boolean(p.is_globally_review_blocked),
      created_at: p.created_at,
      access_status: acc?.status ?? "none",
      granted_at: acc?.granted_at ?? null,
      expires_at: acc?.expires_at ?? null,
    };
  });

  return (
    <UsersManager
      initialUsers={initialUsers}
      currentAdminId={auth.userId}
    />
  );
}

export default function AdminUsersPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <UsersContent />
      </Suspense>
    </AdminShell>
  );
}
