import type { NextRequest } from "next/server";

import { handleLocalApiError, requireSessionUser } from "@/lib/local-auth";
import { addSongToPlaylist, removeSongFromPlaylist, reorderPlaylistSongs } from "@/lib/local-store";
import { errorResponse, jsonResponse } from "@/lib/security";
import { playlistSongSchema, reorderPlaylistSchema } from "@/lib/validators";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const user = requireSessionUser(request);
    const { id } = await context.params;
    const body = playlistSongSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return errorResponse(body.error.issues[0]?.message ?? "Invalid song details.", 422);

    const playlist = addSongToPlaylist(user, id, body.data.songId, body.data.position);
    return jsonResponse({ playlist });
  } catch (error) {
    return handleLocalApiError(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const user = requireSessionUser(request);
    const { id } = await context.params;
    const body = reorderPlaylistSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return errorResponse(body.error.issues[0]?.message ?? "Invalid playlist order.", 422);

    const playlist = reorderPlaylistSongs(user, id, body.data.songIds);
    return jsonResponse({ playlist });
  } catch (error) {
    return handleLocalApiError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const user = requireSessionUser(request);
    const { id } = await context.params;
    const songId = new URL(request.url).searchParams.get("songId");
    if (!songId) return errorResponse("Missing songId.", 422);

    const playlist = removeSongFromPlaylist(user, id, songId);
    return jsonResponse({ playlist });
  } catch (error) {
    return handleLocalApiError(error);
  }
}
