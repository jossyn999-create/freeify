import type { NextRequest } from "next/server";

import { handleLocalApiError, requireSessionUser } from "@/lib/local-auth";
import { setSongLiked } from "@/lib/local-store";
import { jsonResponse } from "@/lib/security";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const user = requireSessionUser(request);
    const { id } = await context.params;
    return jsonResponse(setSongLiked(user.id, id, true));
  } catch (error) {
    return handleLocalApiError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const user = requireSessionUser(request);
    const { id } = await context.params;
    return jsonResponse(setSongLiked(user.id, id, false));
  } catch (error) {
    return handleLocalApiError(error);
  }
}
