import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/env";

export function createSupabaseBrowserClient() {
  const { url, anonKey, isConfigured } = getSupabasePublicConfig();

  if (!isConfigured) {
    return null;
  }

  return createBrowserClient(url, anonKey);
}
