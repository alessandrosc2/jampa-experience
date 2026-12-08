import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { GuideShell } from "@/components/layout/GuideShell";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { GuideHomeClient } from "@/components/guide/GuideHomeClient";
import { getServerAuthContext } from "@/lib/auth/access";
import { getGuideHomeData } from "@/lib/guide/queries";

async function GuideContent() {
  const auth = await getServerAuthContext();

  if (auth.isConfigured && !auth.userId) {
    redirect("/login?redirect=/guia");
  }

  if (auth.isConfigured && !auth.hasActiveAccess) {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-lg text-center">
          <Card className="space-y-5 p-8">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FFB800]/30 bg-[#FFB800]/10 text-[#FFB800]">
              <Lock className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              Acesso ainda não liberado
            </h1>
            <p className="text-sm text-slate-400">
              Sua conta está autenticada, mas ainda não possui acesso ativo ao
              Jampa Experience. Conclua a aquisição por R$ 47,90 para liberar
              todo o guia.
            </p>
            <Link href="/checkout" className="block">
              <Button variant="primary" size="lg" fullWidth>
                Adquirir Acesso — R$ 47,90
              </Button>
            </Link>
          </Card>
        </div>
      </Container>
    );
  }

  const data = await getGuideHomeData();

  return (
    <Container className="py-8 sm:py-10">
      <GuideHomeClient
        categories={data.categories}
        neighborhoods={data.neighborhoods}
        establishments={data.establishments}
        tips={data.tips}
        accommodations={data.accommodations}
        emergencies={data.emergencies}
        isAdmin={auth.isAdminOrModerator}
      />
    </Container>
  );
}

export default function PrivateGuidePage() {
  return (
    <GuideShell>
      <Suspense
        fallback={
          <Container className="py-10">
            <SkeletonCard />
          </Container>
        }
      >
        <GuideContent />
      </Suspense>
    </GuideShell>
  );
}
