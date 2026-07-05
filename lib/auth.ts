import type { SupabaseClient, User } from "@supabase/supabase-js";

import { ROLE_WEIGHT } from "@/lib/constants";
import type { Role } from "@/lib/types";

export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function getCurrentUser(supabase: SupabaseClient) {
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

export async function requireUser(supabase: SupabaseClient): Promise<User> {
  const user = await getCurrentUser(supabase);
  if (!user) throw new AuthError("You must be signed in.", 401);
  return user;
}

export async function getProfileForUser(supabase: SupabaseClient, authUserId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("auth_user_id", authUserId)
    .single();

  if (error) return null;
  return data;
}

export async function getRoleForProfile(supabase: SupabaseClient, profileId: string): Promise<Role> {
  const { data } = await supabase.from("roles").select("role").eq("user_id", profileId).single();
  return data?.role ?? "user";
}

export function roleAtLeast(role: Role, minimum: Role) {
  return ROLE_WEIGHT[role] >= ROLE_WEIGHT[minimum];
}

export async function requireRole(supabase: SupabaseClient, minimum: Role) {
  const user = await requireUser(supabase);
  const profile = await getProfileForUser(supabase, user.id);
  const role = profile ? await getRoleForProfile(supabase, profile.id) : "user";

  if (!roleAtLeast(role, minimum)) {
    throw new AuthError("You do not have permission to do that.", 403);
  }

  return { user, profile, role };
}

export function isOwnerOrModerator(ownerUserId: string, currentUserId: string, role: Role) {
  return ownerUserId === currentUserId || roleAtLeast(role, "moderator");
}
