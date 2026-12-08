import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { AccommodationsManager } from "@/components/admin/AccommodationsManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Accommodation, Neighborhood } from "@/types/database";

async function AccommodationsContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/admin/hospedagens");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  const [accRes, neighRes] = supabase
    ? await Promise.all([
        supabase
          .from("accommodations")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("neighborhoods")
          .select("*")
          .order("display_order", { ascending: true }),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <AccommodationsManager
      initialAccommodations={
        (accRes.data as (Accommodation & { photos?: string[] })[]) ?? []
      }
      neighborhoods={(neighRes.data as Neighborhood[]) ?? []}
    />
  );
}

export default function AdminAccommodationsPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <AccommodationsContent />
      </Suspense>
    </AdminShell>
  );
}
