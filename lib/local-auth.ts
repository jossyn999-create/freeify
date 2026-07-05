import type { NextRequest } from "next/server";

import { SESSION_COOKIE, verifySessionToken } from "@/lib/local-crypto";
import { getUserById, roleAtLeastLocal, type PublicUser } from "@/lib/local-store";
import { errorResponse } from "@/lib/security";
import type { Role } from "@/lib/types";

export class LocalAuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export function getSessionUser(request: NextRequest): PublicUser | null {
  const userId = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  return userId ? getUserById(userId) : null;
}

export function requireSessionUser(request: NextRequest, minimumRole: Role = "user") {
  const user = getSessionUser(request);
  if (!user) throw new LocalAuthError("Sign in to continue.", 401);
  if (user.status !== "active") throw new LocalAuthError("This account is suspended.", 403);
  if (!roleAtLeastLocal(user.role, minimumRole)) throw new LocalAuthError("You do not have permission to do that.", 403);
  return user;
}

export function handleLocalApiError(error: unknown) {
  if (error instanceof LocalAuthError) return errorResponse(error.message, error.status);
  if (error instanceof Error) return errorResponse(error.message, 500);
  return errorResponse("Unexpected server error.", 500);
}
