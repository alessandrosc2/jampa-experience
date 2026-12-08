import { connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabasePublicConfig } from "@/lib/env";
import type { Profile, UserAccess } from "@/types/database";

export interface ServerAuthContext {
  isConfigured: boolean;
  userId: string | null;
  email: string | null;
  profile: Profile | null;
  access: UserAccess | null;
  hasActiveAccess: boolean;
  isAdmin: boolean;
  isAdminOrModerator: boolean;
}

export async function getServerAuthContext(): Promise<ServerAuthContext> {
  await connection();
  const { isConfigured } = getSupabasePublicConfig();

  if (!isConfigured) {
    return {
      isConfigured: false,
      userId: null,
      email: null,
      profile: null,
      access: null,
      hasActiveAccess: false,
      isAdmin: false,
      isAdminOrModerator: false,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      isConfigured: false,
      userId: null,
      email: null,
      profile: null,
      access: null,
      hasActiveAccess: false,
      isAdmin: false,
      isAdminOrModerator: false,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      isConfigured: true,
      userId: null,
      email: null,
      profile: null,
      access: null,
      hasActiveAccess: false,
      isAdmin: false,
      isAdminOrModerator: false,
    };
  }

  const [{ data: profileData }, { data: accessData }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("user_access").select("*").eq("user_id", user.id).maybeSingle(),
  ]);

  const profile = (profileData as Profile | null) ?? null;
  const access = (accessData as UserAccess | null) ?? null;

  const isAdmin = profile?.role === "admin";
  const isAdminOrModerator =
    profile?.role === "admin" || profile?.role === "moderator";

  const isAccessValid =
    access?.status === "active" &&
    (!access.expires_at || new Date(access.expires_at) > new Date());

  return {
    isConfigured: true,
    userId: user.id,
    email: user.email ?? null,
    profile,
    access,
    hasActiveAccess: Boolean(isAccessValid || isAdminOrModerator),
    isAdmin,
    isAdminOrModerator,
  };
}
