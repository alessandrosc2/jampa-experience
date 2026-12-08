"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setSuccessMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setStatusMsg(
        "Recuperação de senha aguardando configuração do Supabase no arquivo .env.local (Fase 3)."
      );
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/login`,
    });
    setLoading(false);

    if (error) {
      setStatusMsg(error.message);
      return;
    }

    setSuccessMsg(
      "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha."
    );
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#070F1C] px-4 py-12 text-white">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" href="/" />
          <h1 className="mt-5 font-display text-2xl font-bold text-white">
            Recuperar Senha
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Informe seu e-mail cadastrado para receber as instruções.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {statusMsg && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#FFB800]/30 bg-[#FFB800]/10 p-3.5 text-xs leading-relaxed text-[#FFB800]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{statusMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#00D2FF]/30 bg-[#00D2FF]/10 p-3.5 text-xs leading-relaxed text-[#00D2FF]">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="cyan"
              size="lg"
              fullWidth
              disabled={loading}
            >
              <Mail className="h-4 w-4" />
              <span>{loading ? "Enviando..." : "Enviar link de recuperação"}</span>
            </Button>
          </form>
        </Card>

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar para o login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
