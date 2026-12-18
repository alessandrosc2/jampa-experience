import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicConfig } from "@/lib/env";

const AUTH_CHECK_TIMEOUT_MS = 4000;

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Se o Supabase redirecionar para "/" com ?code=..., encaminha para /auth/callback
  if (pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    return NextResponse.redirect(callbackUrl);
  }

  const isProtectedRoute =
    pathname.startsWith("/guia") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/estabelecimentos");

  const response = NextResponse.next({
    request,
  });

  // Rotas públicas (Landing, Checkout, Login, Termos) não devem depender de chamada remota ao Supabase no Middleware
  if (!isProtectedRoute) {
    return response;
  }

  const { url, anonKey, isConfigured } = getSupabasePublicConfig();

  // Sem credenciais configuradas, mantém a navegação estrutural sem simular autenticação
  if (!isConfigured) {
    return response;
  }

  // Sem cookie de sessão Supabase, redireciona imediatamente para /login sem chamada de rede
  const hasAuthCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  if (!hasAuthCookie) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  try {
    const authResult = await Promise.race([
      supabase.auth.getUser(),
      new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), AUTH_CHECK_TIMEOUT_MS)
      ),
    ]);

    const user = authResult ? authResult.data.user : null;

    // Se o Supabase respondeu explicitamente que não há usuário válido, redireciona
    if (authResult && !user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  } catch {
    // Em caso de falha transitória de rede, a verificação no Server Component assume o controle
  }

  return response;
}
