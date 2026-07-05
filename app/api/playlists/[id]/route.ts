import type { NextRequest } from "next/server";

import { handleLocalApiError, requireSessionUser } from "@/lib/local-auth";
import { deletePlaylist, getPlaylistByIdLocal, updatePlaylist } from "@/lib/local-store";
import { errorResponse, jsonResponse } from "@/lib/security";
import { playlistUpdateSchema } from "@/lib/validators";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const playlist = getPlaylistByIdLocal(id);
  return playlist ? jsonResponse({ playlist, demo: false }) : errorResponse("Playlist not found.", 404);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const user = requireSessionUser(request);
    const { id } = await context.params;
    const body = playlistUpdateSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return errorResponse(body.error.issues[0]?.message ?? "Invalid playlist details.", 422);

    const playlist = updatePlaylist(user, id, {
      name: body.data.name,
      description: body.data.description ?? undefined,
      coverUrl: body.data.coverPath ?? undefined,
      icon: body.data.icon,
      visibility: body.data.visibility,
      collaborative: body.data.collaborative
    });

    return jsonResponse({ playlist });
  } catch (error) {
    return handleLocalApiError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const user = requireSessionUser(request);
    const { id } = await context.params;
    deletePlaylist(user, id);
    return jsonResponse({ success: true });
  } catch (error) {
    return handleLocalApiError(error);
  }
}
