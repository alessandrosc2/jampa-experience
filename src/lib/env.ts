/**
 * Validação segura de variáveis de ambiente públicas.
 * Chaves privadas (SUPABASE_SERVICE_ROLE_KEY, MERCADOPAGO_ACCESS_TOKEN)
 * nunca devem ser importadas em componentes Client.
 */

export function getSupabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  const isConfigured =
    url.length > 0 &&
    anonKey.length > 0 &&
    !url.includes("your-project-ref") &&
    !anonKey.includes("your-anon-key");

  return {
    url,
    anonKey,
    isConfigured,
  };
}

export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
}
