import type { NextRequest } from "next/server";

import { getProfileForUser, requireUser } from "@/lib/auth";
import { guardRequest, handleApiError, requireSupabaseConfigured } from "@/lib/api";
import { errorResponse, jsonResponse } from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    guardRequest(request, "follows:create");
    requireSupabaseConfigured();

    const followingId = new URL(request.url).searchParams.get("followingId");
    if (!followingId) return errorResponse("Missing followingId.", 422);

    const supabase = await createSupabaseServerClient();
    const user = await requireUser(supabase);
    const profile = await getProfileForUser(supabase, user.id);
    if (!profile) return errorResponse("Profile not found.", 403);
    if (profile.id === followingId) return errorResponse("You cannot follow yourself.", 422);

    const { error } = await supabase.from("follows").upsert({ follower_id: profile.id, following_id: followingId });
    if (error) throw error;

    await supabase.from("notifications").insert({
      user_id: followingId,
      type: "follow",
      title: `${profile.username} followed you`,
      body: "Your community is growing.",
      href: `/u/${profile.pulse_id}`
    });

    return jsonResponse({ following: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    guardRequest(request, "follows:delete");
    requireSupabaseConfigured();

    const followingId = new URL(request.url).searchParams.get("followingId");
    if (!followingId) return errorResponse("Missing followingId.", 422);

    const supabase = await createSupabaseServerClient();
    const user = await requireUser(supabase);
    const profile = await getProfileForUser(supabase, user.id);
    if (!profile) return errorResponse("Profile not found.", 403);

    const { error } = await supabase.from("follows").delete().eq("follower_id", profile.id).eq("following_id", followingId);
    if (error) throw error;

    return jsonResponse({ following: false });
  } catch (error) {
    return handleApiError(error);
  }
}

