import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmergenciesManager } from "@/components/admin/EmergenciesManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { EmergencyService } from "@/types/database";

async function EmergenciesContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/admin/emergencias");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("emergency_services")
        .select("*")
        .order("service_type")
        .order("name")
    : { data: [] };

  return (
    <EmergenciesManager initialServices={(data as EmergencyService[]) ?? []} />
  );
}

export default function AdminEmergenciesPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <EmergenciesContent />
      </Suspense>
    </AdminShell>
  );
}
