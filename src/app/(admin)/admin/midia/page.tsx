import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  MediaLibraryManager,
  type MediaRow,
} from "@/components/admin/MediaLibraryManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function MediaContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/admin/midia");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("media")
        .select("*")
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <MediaLibraryManager
      initialMedia={(data as MediaRow[]) ?? []}
      userId={auth.userId ?? ""}
    />
  );
}

export default function AdminMediaPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <MediaContent />
      </Suspense>
    </AdminShell>
  );
}
