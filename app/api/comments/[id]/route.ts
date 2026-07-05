import type { NextRequest } from "next/server";

import { isOwnerOrModerator, requireRole } from "@/lib/auth";
import { guardRequest, handleApiError, requireSupabaseConfigured } from "@/lib/api";
import { errorResponse, jsonResponse } from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    guardRequest(request, "comments:delete");
    requireSupabaseConfigured();

    const { id } = await context.params;
    const supabase = await createSupabaseServerClient();
    const { profile, role } = await requireRole(supabase, "user");
    const { data: comment } = await supabase.from("comments").select("*").eq("id", id).single();

    if (!comment) return errorResponse("Comment not found.", 404);
    if (!profile || !isOwnerOrModerator(comment.profile_id, profile.id, role)) return errorResponse("Not allowed.", 403);

    const { error } = await supabase.from("comments").update({ deleted_at: new Date().toISOString() }).eq("id", id);
    if (error) throw error;

    await supabase.from("moderation_logs").insert({
      actor_user_id: profile.id,
      actor_role: role,
      action: role === "user" ? "deleted_own_comment" : "removed_comment",
      target_type: "comment",
      target_id: id,
      metadata: {}
    });

    return jsonResponse({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

