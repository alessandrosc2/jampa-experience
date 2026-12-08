"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { UserPlus, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function CadastroPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
        "Cadastro aguardando configuração das variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no arquivo .env.local (Fase 3)."
      );
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);

    if (error) {
      setStatusMsg(error.message);
      return;
    }

    setSuccessMsg(
      "Conta criada! Verifique seu e-mail para confirmar o cadastro."
    );
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#070F1C] px-4 py-12 text-white">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" href="/" />
          <h1 className="mt-5 font-display text-2xl font-bold text-white">
            Criar Conta
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Cadastre-se para adquirir e acessar o Jampa Experience.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Nome completo"
              type="text"
              placeholder="Seu nome"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Senha"
              type="password"
              placeholder="Mínimo de 6 caracteres"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
              variant="primary"
              size="lg"
              fullWidth
              disabled={loading}
            >
              <UserPlus className="h-4 w-4" />
              <span>{loading ? "Criando conta..." : "Criar minha conta"}</span>
            </Button>
          </form>

          <div className="mt-5 border-t border-white/10 pt-4 text-center text-sm text-slate-400">
            Já possui conta?{" "}
            <Link href="/login" className="font-semibold text-[#00D2FF] hover:underline">
              Entrar
            </Link>
          </div>
        </Card>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00D2FF] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar para a página inicial</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
