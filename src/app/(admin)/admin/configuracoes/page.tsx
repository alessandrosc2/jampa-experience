import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function SettingsContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/admin/configuracoes");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase.from("site_settings").select("*")
    : { data: [] };

  const pricing = (data ?? []).find((s) => s.key === "product_pricing")
    ?.value as { price_brl?: number; access_duration_days?: number | null } | undefined;
  const contacts = (data ?? []).find((s) => s.key === "support_contacts")
    ?.value as { email?: string; whatsapp?: string } | undefined;

  return (
    <SettingsManager
      initialPriceBrl={pricing?.price_brl ?? 47.9}
      initialDurationDays={pricing?.access_duration_days ?? null}
      initialSupportEmail={contacts?.email ?? ""}
      initialSupportWhatsapp={contacts?.whatsapp ?? ""}
    />
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <SettingsContent />
      </Suspense>
    </AdminShell>
  );
}
