import { createClient } from "@/lib/supabase/server";

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  phone?: string;
  createdAt: string;
}

export interface Session {
  userId: string;
  email: string;
}

/** Returns a thin session object derived from Supabase Auth. */
export async function getSession(): Promise<Session | null> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return {
    userId: data.user.id,
    email: data.user.email ?? "",
  };
}

/** Returns the live user (profile + auth) for the current session. */
export async function getSessionUser(): Promise<PublicUser | null> {
  const supabase = createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name, phone, created_at")
    .eq("id", userData.user.id)
    .maybeSingle();

  return {
    id: userData.user.id,
    email: userData.user.email ?? "",
    name: profile?.name || (userData.user.user_metadata?.name as string) || "",
    phone:
      profile?.phone ||
      (userData.user.user_metadata?.phone as string | undefined) ||
      undefined,
    createdAt:
      profile?.created_at ?? userData.user.created_at ?? new Date().toISOString(),
  };
}

/** Resolve the live user id (Supabase auth.uid). */
export async function getSessionUserId(): Promise<string | null> {
  const session = await getSession();
  return session?.userId ?? null;
}
