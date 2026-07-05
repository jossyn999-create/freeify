import type { NextRequest } from "next/server";

import { handleLocalApiError, requireSessionUser } from "@/lib/local-auth";
import { listPublicSongs, removeSong } from "@/lib/local-store";
import { errorResponse, jsonResponse } from "@/lib/security";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const song = listPublicSongs().find((item) => item.id === id);
  return song ? jsonResponse({ song }) : errorResponse("Song not found.", 404);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = requireSessionUser(request);
    removeSong(user, id);
    return jsonResponse({ success: true });
  } catch (error) {
    return handleLocalApiError(error);
  }
}
