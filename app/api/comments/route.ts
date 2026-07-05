import type { NextRequest } from "next/server";

import { getProfileForUser, requireUser } from "@/lib/auth";
import { guardRequest, handleApiError, parseBody, requireSupabaseConfigured } from "@/lib/api";
import { demoComments } from "@/lib/demo-data";
import { jsonResponse } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { commentSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const songId = new URL(request.url).searchParams.get("songId");

    if (!isSupabaseConfigured()) {
      return jsonResponse({ comments: demoComments.filter((comment) => !songId || comment.songId === songId), demo: true });
    }

    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("comments")
      .select("*, profiles(username, avatar_url)")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(100);

    if (songId) query = query.eq("song_id", songId);

    const { data, error } = await query;
    if (error) throw error;

    const comments = data.map((comment) => {
      const profile = Array.isArray(comment.profiles) ? comment.profiles[0] : comment.profiles;
      return {
        id: comment.id,
        songId: comment.song_id,
        parentId: comment.parent_id ?? undefined,
        profileId: comment.profile_id,
        username: profile?.username ?? "unknown",
        avatarUrl: profile?.avatar_url ?? "/avatars/aurora.svg",
        body: comment.body,
        likeCount: comment.like_count,
        createdAt: comment.created_at
      };
    });

    return jsonResponse({ comments, demo: false });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    guardRequest(request, "comments:create");
    requireSupabaseConfigured();

    const body = await parseBody(request, commentSchema);
    const supabase = await createSupabaseServerClient();
    const user = await requireUser(supabase);
    const profile = await getProfileForUser(supabase, user.id);
    if (!profile) return jsonResponse({ error: "Profile not found." }, 403);

    const { data, error } = await supabase
      .from("comments")
      .insert({
        song_id: body.songId,
        parent_id: body.parentId,
        profile_id: profile.id,
        body: body.body
      })
      .select("*")
      .single();

    if (error) throw error;

    const { data: song } = await supabase.from("songs").select("creator_user_id,title,comment_count").eq("id", body.songId).single();
    if (song) {
      await supabase.from("songs").update({ comment_count: song.comment_count + 1 }).eq("id", body.songId);
      if (song.creator_user_id !== profile.id) {
        await supabase.from("notifications").insert({
          user_id: song.creator_user_id,
          type: "comment",
          title: `${profile.username} commented`,
          body: song.title,
          href: `/songs/${body.songId}`
        });
      }
    }

    return jsonResponse({ comment: data }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

