import type { NextRequest } from "next/server";

import { getProfileForUser, requireUser } from "@/lib/auth";
import { guardRequest, handleApiError, parseBody, requireSupabaseConfigured } from "@/lib/api";
import { demoProfiles } from "@/lib/demo-data";
import { jsonResponse } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validators";

export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      return jsonResponse({ profile: demoProfiles[0], demo: true });
    }

    const supabase = await createSupabaseServerClient();
    const user = await requireUser(supabase);
    const profile = await getProfileForUser(supabase, user.id);
    return jsonResponse({ profile, user, demo: false });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    guardRequest(request, "profile:update");
    requireSupabaseConfigured();

    const body = await parseBody(request, profileSchema);
    const supabase = await createSupabaseServerClient();
    const user = await requireUser(supabase);

    const { data, error } = await supabase
      .from("profiles")
      .update({
        username: body.username,
        bio: body.bio,
        avatar_url: body.avatarUrl,
        banner_url: body.bannerUrl,
        updated_at: new Date().toISOString()
      })
      .eq("auth_user_id", user.id)
      .select("*")
      .single();

    if (error) throw error;
    return jsonResponse({ profile: data });
  } catch (error) {
    return handleApiError(error);
  }
}

