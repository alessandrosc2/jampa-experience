"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowLeft, AlertCircle } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setStatusMsg(
        "Autenticação aguardando configuração das variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no arquivo .env.local (Fase 3)."
      );
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);

    if (error) {
      setStatusMsg(error.message);
      return;
    }

    router.push("/guia");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#070F1C] px-4 py-12 text-white">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" href="/" />
          <h1 className="mt-5 font-display text-2xl font-bold text-white">
            Acessar Jampa Experience
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Entre com sua conta para acessar o guia turístico privado.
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

            <Input
              label="Senha"
              type="password"
              placeholder="••••••••"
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

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={loading}
            >
              <Lock className="h-4 w-4" />
              <span>{loading ? "Validando..." : "Entrar no Guia"}</span>
            </Button>
          </form>

          <div className="mt-5 flex flex-col gap-2 border-t border-white/10 pt-4 text-center text-sm text-slate-400">
            <Link
              href="/recuperar-senha"
              className="text-xs text-slate-400 hover:text-[#00D2FF] transition-colors"
            >
              Esqueceu sua senha?
            </Link>
            <p>
              Ainda não tem conta?{" "}
              <Link
                href="/cadastro"
                className="font-semibold text-[#00D2FF] hover:underline"
              >
                Criar conta
              </Link>
            </p>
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
