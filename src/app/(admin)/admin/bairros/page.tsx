import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { NeighborhoodsManager } from "@/components/admin/NeighborhoodsManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Neighborhood, Beach } from "@/types/database";

async function NeighborhoodsContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId) redirect("/login?redirect=/admin/bairros");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  const [neighRes, beachRes, linkRes] = supabase
    ? await Promise.all([
        supabase
          .from("neighborhoods")
          .select("*")
          .order("display_order", { ascending: true }),
        supabase.from("beaches").select("*").order("name"),
        supabase.from("neighborhood_beaches").select("*"),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <NeighborhoodsManager
      initialNeighborhoods={(neighRes.data as Neighborhood[]) ?? []}
      initialBeaches={(beachRes.data as Beach[]) ?? []}
      initialLinks={
        (linkRes.data as { neighborhood_id: string; beach_id: string }[]) ?? []
      }
    />
  );
}

export default function AdminNeighborhoodsPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <NeighborhoodsContent />
      </Suspense>
    </AdminShell>
  );
}
