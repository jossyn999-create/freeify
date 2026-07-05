import type { NextRequest } from "next/server";

import { handleLocalApiError, requireSessionUser } from "@/lib/local-auth";
import { createSong, listPublicSongs } from "@/lib/local-store";
import { errorResponse, jsonResponse } from "@/lib/security";
import { songSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return jsonResponse({ songs: listPublicSongs(searchParams.get("q") ?? ""), demo: false });
}

export async function POST(request: NextRequest) {
  try {
    const user = requireSessionUser(request);
    const body = songSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return errorResponse(body.error.issues[0]?.message ?? "Invalid song details.", 422);

    const song = createSong({
      title: body.data.title,
      artist: body.data.artist,
      album: body.data.album ?? undefined,
      genre: body.data.genre,
      duration: body.data.duration,
      audioUrl: body.data.audioPath,
      creator: user
    });

    return jsonResponse({ song }, 201);
  } catch (error) {
    return handleLocalApiError(error);
  }
}
