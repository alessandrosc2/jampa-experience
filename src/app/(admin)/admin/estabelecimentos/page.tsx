import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  EstablishmentsManager,
  type AdminEstablishmentRow,
} from "@/components/admin/EstablishmentsManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Category, Neighborhood, Beach } from "@/types/database";

async function EstablishmentsContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/admin/estabelecimentos");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  const [estRes, catRes, neighRes, beachRes] = supabase
    ? await Promise.all([
        supabase
          .from("establishments")
          .select(
            "*, establishment_categories(category_id), establishment_regions(neighborhood_id, beach_id), establishment_tags(tag), establishment_photos(*)"
          )
          .order("created_at", { ascending: false }),
        supabase
          .from("categories")
          .select("*")
          .order("display_order", { ascending: true }),
        supabase
          .from("neighborhoods")
          .select("*")
          .order("display_order", { ascending: true }),
        supabase.from("beaches").select("*").order("name"),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];

  return (
    <EstablishmentsManager
      initialEstablishments={
        (estRes.data as AdminEstablishmentRow[]) ?? []
      }
      categories={(catRes.data as Category[]) ?? []}
      neighborhoods={(neighRes.data as Neighborhood[]) ?? []}
      beaches={(beachRes.data as Beach[]) ?? []}
    />
  );
}

export default function AdminEstablishmentsPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <EstablishmentsContent />
      </Suspense>
    </AdminShell>
  );
}
