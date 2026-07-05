import type { NextRequest } from "next/server";
import { z } from "zod";

import { handleLocalApiError, requireSessionUser } from "@/lib/local-auth";
import { getPublicUsers, updateUserRole, updateUserStatus } from "@/lib/local-store";
import { errorResponse, jsonResponse } from "@/lib/security";

const updateUserSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["user", "moderator", "admin"]).optional(),
  status: z.enum(["active", "suspended"]).optional()
});

export async function GET(request: NextRequest) {
  try {
    requireSessionUser(request, "moderator");
    return jsonResponse({ users: getPublicUsers() });
  } catch (error) {
    return handleLocalApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const actor = requireSessionUser(request, "moderator");
    const body = updateUserSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return errorResponse("Invalid user update.", 422);
    if (body.data.role && actor.role !== "admin") return errorResponse("Only admins can manage roles.", 403);
    if (body.data.userId === actor.id && body.data.status === "suspended") {
      return errorResponse("You cannot suspend your own account.", 400);
    }

    let user = body.data.role ? updateUserRole(actor, body.data.userId, body.data.role) : null;
    if (body.data.status) user = updateUserStatus(actor, body.data.userId, body.data.status);
    return jsonResponse({ user });
  } catch (error) {
    return handleLocalApiError(error);
  }
}
