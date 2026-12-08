"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  QrCode,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface CheckoutClientProps {
  isAuthenticated: boolean;
  userEmail: string | null;
  hasActiveAccess: boolean;
  isMercadoPagoConfigured: boolean;
}

export function CheckoutClient({
  isAuthenticated,
  userEmail,
  hasActiveAccess,
  isMercadoPagoConfigured,
}: CheckoutClientProps) {
  const [method, setMethod] = useState<"pix" | "card">("pix");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setFeedback(null);
    if (!isMercadoPagoConfigured) {
      setFeedback(
        "Gateway Mercado Pago aguardando configuração das credenciais (MERCADOPAGO_ACCESS_TOKEN e SUPABASE_SERVICE_ROLE_KEY) no .env.local. Nenhum pagamento simulado será processado."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/checkout/create-preference", {
        method: "POST",
      });
      const data = (await res.json()) as {
        initPoint?: string;
        error?: string;
      };
      if (!res.ok || !data.initPoint) {
        setFeedback(
          data.error ?? "Não foi possível iniciar o pagamento no Mercado Pago."
        );
        setLoading(false);
        return;
      }
      window.location.href = data.initPoint;
    } catch {
      setFeedback("Erro de comunicação com o servidor de pagamentos.");
      setLoading(false);
    }
  };

  if (hasActiveAccess) {
    return (
      <Card className="space-y-5 text-center p-8">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00D2FF]/15 text-[#00D2FF]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-white">
          Seu acesso já está ativo!
        </h2>
        <p className="text-sm text-slate-400">
          Conta conectada: <strong className="text-white">{userEmail}</strong>
        </p>
        <Link href="/guia" className="block">
          <Button variant="cyan" size="lg" fullWidth>
            <span>Entrar no Guia Turístico</span>
            <ArrowRight className="h-5 w-5" />
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Resumo do Pedido */}
      <Card className="lg:col-span-5 space-y-5 h-fit">
        <Badge variant="gold">RESUMO DO PEDIDO</Badge>
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            Jampa Experience — Acesso Individual
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Guia turístico completo de João Pessoa/PB com acesso web
            responsivo.
          </p>
        </div>

        <div className="border-y border-white/10 py-4 flex items-baseline justify-between">
          <span className="text-sm text-slate-300">Valor total</span>
          <span className="font-display text-3xl font-extrabold text-[#FFB800]">
            R$ 47,90
          </span>
        </div>

        <div className="flex items-start gap-2.5 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#00D2FF] mt-0.5" />
          <span>
            Processamento seguro via Mercado Pago. Não armazenamos dados de
            cartão.
          </span>
        </div>
      </Card>

      {/* Etapa de Conta e Pagamento */}
      <Card className="lg:col-span-7 space-y-6">
        {!isAuthenticated ? (
          <div className="space-y-4">
            <Badge variant="cyan">PASSO 1 DE 2 • SUA CONTA</Badge>
            <h2 className="font-display text-xl font-bold text-white">
              Entre ou crie sua conta para vincular o acesso
            </h2>
            <p className="text-sm text-slate-400">
              O acesso ao Jampa Experience é individual. Ao concluir o
              pagamento, ele é liberado diretamente no seu e-mail cadastrado.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link href="/cadastro?redirect=/checkout" className="flex-1">
                <Button variant="primary" size="lg" fullWidth>
                  Criar minha conta
                </Button>
              </Link>
              <Link href="/login?redirect=/checkout" className="flex-1">
                <Button variant="secondary" size="lg" fullWidth>
                  Já tenho conta
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-1">
              <Badge variant="cyan">CONTA CONECTADA</Badge>
              <p className="text-sm text-slate-300 pt-1">
                Liberar acesso para:{" "}
                <strong className="text-white">{userEmail}</strong>
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-white">
                Escolha a forma de pagamento
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMethod("pix")}
                  className={`flex min-h-[56px] items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-colors ${
                    method === "pix"
                      ? "border-[#00D2FF] bg-[#00D2FF]/15 text-[#00D2FF]"
                      : "border-white/15 bg-[#070F1C] text-slate-300 hover:border-white/30"
                  }`}
                >
                  <QrCode className="h-5 w-5" />
                  <span>Pix</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMethod("card")}
                  className={`flex min-h-[56px] items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-colors ${
                    method === "card"
                      ? "border-[#00D2FF] bg-[#00D2FF]/15 text-[#00D2FF]"
                      : "border-white/15 bg-[#070F1C] text-slate-300 hover:border-white/30"
                  }`}
                >
                  <CreditCard className="h-5 w-5" />
                  <span>Cartão</span>
                </button>
              </div>
            </div>

            {feedback && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#FFB800]/35 bg-[#FFB800]/10 p-3.5 text-xs leading-relaxed text-[#FFB800]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{feedback}</span>
              </div>
            )}

            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              disabled={loading}
              onClick={handleCheckout}
            >
              <span>
                {loading
                  ? "Redirecionando para o Mercado Pago..."
                  : `Finalizar com ${
                      method === "pix" ? "Pix" : "Cartão"
                    } — R$ 47,90`}
              </span>
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
