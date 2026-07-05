import type { NextRequest } from "next/server";
import { z } from "zod";

import { handleLocalApiError, requireSessionUser } from "@/lib/local-auth";
import { createPlaylist, listPlaylists } from "@/lib/local-store";
import { errorResponse, jsonResponse } from "@/lib/security";
import { playlistSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return jsonResponse({ playlists: listPlaylists(searchParams.get("q") ?? ""), demo: false });
}

export async function POST(request: NextRequest) {
  try {
    const user = requireSessionUser(request);
    const body = playlistSchema
      .extend({
        songIds: z.array(z.string().min(1)).optional()
      })
      .safeParse(await request.json().catch(() => null));

    if (!body.success) return errorResponse(body.error.issues[0]?.message ?? "Invalid playlist details.", 422);
    const playlist = createPlaylist({
      name: body.data.name,
      description: body.data.description ?? "",
      songIds: body.data.songIds ?? [],
      owner: user
    });
    return jsonResponse({ playlist }, 201);
  } catch (error) {
    return handleLocalApiError(error);
  }
}
