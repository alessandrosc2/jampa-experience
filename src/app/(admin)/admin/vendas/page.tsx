import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CreditCard, CheckCircle2, Clock, XCircle } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function SalesContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/admin/vendas");
  if (auth.isConfigured && !auth.isAdminOrModerator) redirect("/guia");

  const supabase = await createSupabaseServerClient();
  const { data: purchasesData } = supabase
    ? await supabase
        .from("purchases")
        .select(
          "id, amount_cents, currency, status, created_at, profiles(full_name, email), payments(provider, provider_payment_id, payment_method, status)"
        )
        .order("created_at", { ascending: false })
    : { data: [] };

  const purchases = purchasesData ?? [];
  const approved = purchases.filter((p) => p.status === "approved");
  const pending = purchases.filter((p) => p.status === "pending");
  const totalRevenueBrl =
    approved.reduce((sum, p) => sum + (p.amount_cents || 0), 0) / 100;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Vendas & Pagamentos
        </h1>
        <p className="text-sm text-slate-400">
          Histórico real de pedidos e transações registradas no PostgreSQL.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Receita Aprovada</span>
            <CheckCircle2 className="h-4 w-4 text-[#00D2FF]" />
          </div>
          <p className="font-display text-2xl font-extrabold text-white">
            R$ {totalRevenueBrl.toFixed(2).replace(".", ",")}
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Vendas Aprovadas</span>
            <CreditCard className="h-4 w-4 text-[#FFB800]" />
          </div>
          <p className="font-display text-2xl font-extrabold text-white">
            {approved.length}
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pedidos Pendentes</span>
            <Clock className="h-4 w-4 text-slate-400" />
          </div>
          <p className="font-display text-2xl font-extrabold text-white">
            {pending.length}
          </p>
        </Card>
      </div>

      {purchases.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-400">
          Nenhuma transação registrada ainda. A integração ao vivo com o Mercado
          Pago será ativada na Fase 13.
        </Card>
      ) : (
        <div className="space-y-3">
          {purchases.map((p) => {
            const prof = p.profiles as unknown as {
              full_name: string | null;
              email: string;
            } | null;
            const paymentList =
              (p.payments as unknown as {
                provider: string;
                provider_payment_id: string | null;
                payment_method: string | null;
                status: string;
              }[]) ?? [];

            return (
              <Card
                key={p.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold text-white">
                      {prof?.full_name?.trim() || prof?.email || "Usuário"}
                    </span>
                    <Badge
                      variant={
                        p.status === "approved"
                          ? "cyan"
                          : p.status === "pending"
                          ? "gold"
                          : "danger"
                      }
                    >
                      {p.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400">
                    {prof?.email} •{" "}
                    {new Date(p.created_at).toLocaleString("pt-BR")}
                    {paymentList[0]?.payment_method
                      ? ` • ${paymentList[0].payment_method}`
                      : ""}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-display text-lg font-extrabold text-[#FFB800]">
                    R$ {(p.amount_cents / 100).toFixed(2).replace(".", ",")}
                  </span>
                  {p.status === "rejected" || p.status === "chargeback" ? (
                    <XCircle className="h-4 w-4 text-red-400" />
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminSalesPage() {
  return (
    <AdminShell>
      <Suspense fallback={<SkeletonCard />}>
        <SalesContent />
      </Suspense>
    </AdminShell>
  );
}
