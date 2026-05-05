import { createClient } from "@/lib/supabase/server";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
}

/**
 * User accounts now live in Supabase Auth (`auth.users`) with extended
 * metadata in the `profiles` table. The functions below preserve the old
 * API surface used by the rest of the codebase, but resolve to Supabase.
 */

export async function findUserById(id: string): Promise<PublicUser | null> {
  const supabase = createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name, phone, created_at")
    .eq("id", id)
    .maybeSingle();
  if (!profile) return null;

  // We can't read the user's email from the profiles table — only the
  // currently signed-in user has access via auth.getUser(). For other
  // users we return the id-based profile only; email is irrelevant in
  // that path because the only consumer is the booking author display.
  return {
    id: profile.id,
    name: profile.name ?? "",
    email: "",
    phone: profile.phone ?? undefined,
    createdAt: profile.created_at,
  };
}
