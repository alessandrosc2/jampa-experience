import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  TipsManager,
  type AdminTipRow,
} from "@/components/admin/TipsManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Category, Neighborhood, Beach } from "@/types/database";

async function TipsContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId) redirect("/login?redirect=/admin/dicas");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  const [tipsRes, catRes, neighRes, beachRes] = supabase
    ? await Promise.all([
        supabase
          .from("tips")
          .select("*, tip_categories(category_id), tip_regions(neighborhood_id, beach_id)")
          .order("created_at", { ascending: false }),
        supabase.from("categories").select("*").order("display_order"),
        supabase.from("neighborhoods").select("*").order("display_order"),
        supabase.from("beaches").select("*").order("name"),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];

  return (
    <TipsManager
      initialTips={(tipsRes.data as AdminTipRow[]) ?? []}
      categories={(catRes.data as Category[]) ?? []}
      neighborhoods={(neighRes.data as Neighborhood[]) ?? []}
      beaches={(beachRes.data as Beach[]) ?? []}
    />
  );
}

export default function AdminTipsPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <TipsContent />
      </Suspense>
    </AdminShell>
  );
}
