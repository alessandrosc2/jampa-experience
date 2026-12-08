import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getServerAuthContext } from "@/lib/auth/access";

async function CheckoutContent() {
  const auth = await getServerAuthContext();
  const isMercadoPagoConfigured = Boolean(
    process.env.MERCADOPAGO_ACCESS_TOKEN?.trim()
  );

  return (
    <CheckoutClient
      isAuthenticated={Boolean(auth.userId)}
      userEmail={auth.email}
      hasActiveAccess={auth.hasActiveAccess}
      isMercadoPagoConfigured={isMercadoPagoConfigured}
    />
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#070F1C] text-white">
      <PublicHeader />
      <main className="flex-1 py-10 sm:py-16">
        <Container className="max-w-4xl space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar para a apresentação</span>
          </Link>

          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">
            Checkout — Jampa Experience
          </h1>

          <Suspense fallback={<SkeletonCard />}>
            <CheckoutContent />
          </Suspense>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
