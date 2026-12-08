import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Category } from "@/types/database";

async function CategoriesContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId) redirect("/login?redirect=/admin/categorias");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("categories")
        .select("*")
        .order("display_order", { ascending: true })
    : { data: [] };

  return (
    <CategoriesManager initialCategories={(data as Category[]) ?? []} />
  );
}

export default function AdminCategoriesPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <CategoriesContent />
      </Suspense>
    </AdminShell>
  );
}
