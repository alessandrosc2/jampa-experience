import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  HeartPulse,
  PhoneCall,
  Navigation,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { GuideShell } from "@/components/layout/GuideShell";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { getServerAuthContext } from "@/lib/auth/access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { EmergencyService } from "@/types/database";

const emergencyGroups: {
  type: EmergencyService["service_type"];
  title: string;
}[] = [
  { type: "hospital", title: "Hospitais" },
  { type: "upa", title: "UPAs (Pronto Atendimento)" },
  { type: "pharmacy_24h", title: "Farmácias 24 horas" },
  { type: "emergency", title: "Serviços de Emergência" },
];

const nationalNumbers = [
  { label: "SAMU (Urgência Médica)", number: "192" },
  { label: "Corpo de Bombeiros", number: "193" },
  { label: "Polícia Militar", number: "190" },
];

async function EmergencyContent() {
  const auth = await getServerAuthContext();
  if (auth.isConfigured && !auth.userId)
    redirect("/login?redirect=/guia/emergencia");
  if (auth.isConfigured && !auth.hasActiveAccess) redirect("/checkout");

  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("emergency_services")
        .select("*")
        .eq("is_active", true)
        .order("name")
    : { data: [] };

  const services = (data as EmergencyService[]) ?? [];

  return (
    <Container className="py-8 sm:py-10 space-y-10">
      <Link
        href="/guia"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar para o Guia</span>
      </Link>

      <div className="space-y-2">
        <Badge variant="danger">
          <HeartPulse className="h-3.5 w-3.5" />
          <span>UTILIDADE PÚBLICA & EMERGÊNCIA</span>
        </Badge>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
          Emergência e Saúde 24h
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
          Acesso rápido para ligação e localização de hospitais, UPAs, farmácias
          24 horas e telefones nacionais de emergência.
        </p>
      </div>

      {/* Números Nacionais de Emergência */}
      <section className="grid gap-3 sm:grid-cols-3">
        {nationalNumbers.map((item) => (
          <a key={item.number} href={`tel:${item.number}`} className="block">
            <Card className="border-red-500/40 bg-red-500/10 hover:bg-red-500/15 transition-colors flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-semibold text-red-200">
                  {item.label}
                </p>
                <p className="font-display text-2xl font-extrabold text-white">
                  {item.number}
                </p>
              </div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white">
                <PhoneCall className="h-5 w-5" />
              </div>
            </Card>
          </a>
        ))}
      </section>

      {/* Grupos de Serviços Cadastrados */}
      {services.length > 0 ? (
        <div className="space-y-10">
          {emergencyGroups.map((group) => {
            const list = services.filter((s) => s.service_type === group.type);
            if (list.length === 0) return null;

            return (
              <section key={group.type} className="space-y-4">
                <h2 className="font-display text-xl font-bold text-white border-b border-white/10 pb-2">
                  {group.title}
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {list.map((srv) => {
                    const mapsQuery =
                      srv.latitude !== null && srv.longitude !== null
                        ? `${srv.latitude},${srv.longitude}`
                        : encodeURIComponent(`${srv.name}, ${srv.address}, João Pessoa`);

                    return (
                      <Card key={srv.id} className="space-y-3 p-5">
                        <h3 className="font-display text-lg font-bold text-white">
                          {srv.name}
                        </h3>
                        <p className="text-sm text-slate-300">{srv.address}</p>
                        <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#00D2FF]" />
                            {srv.opening_hours}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#FFB800]" />
                            Verificado em{" "}
                            {new Date(srv.verified_at).toLocaleDateString(
                              "pt-BR"
                            )}
                          </span>
                        </div>
                        {srv.notes && (
                          <p className="text-xs text-slate-400">{srv.notes}</p>
                        )}
                        <div className="flex flex-wrap gap-2 pt-2">
                          <a href={`tel:${srv.phone}`}>
                            <Button variant="danger" size="sm">
                              <PhoneCall className="h-3.5 w-3.5" />
                              <span>Ligar ({srv.phone})</span>
                            </Button>
                          </a>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button variant="secondary" size="sm">
                              <Navigation className="h-3.5 w-3.5 text-[#00D2FF]" />
                              <span>Localização</span>
                            </Button>
                          </a>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<HeartPulse className="h-6 w-6" />}
          title="Nenhum serviço local cadastrado ainda"
          description="Os hospitais, UPAs e farmácias 24h cadastrados no Painel Administrativo aparecerão aqui com data de verificação."
        />
      )}
    </Container>
  );
}

export default function GuideEmergencyPage() {
  return (
    <GuideShell>
      <Suspense
        fallback={
          <Container className="py-10">
            <SkeletonCard />
          </Container>
        }
      >
        <EmergencyContent />
      </Suspense>
    </GuideShell>
  );
}
