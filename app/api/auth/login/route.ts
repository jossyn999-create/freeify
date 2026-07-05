import type { NextRequest } from "next/server";

import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/local-crypto";
import { authenticateUser } from "@/lib/local-store";
import { errorResponse, jsonResponse } from "@/lib/security";
import { signInSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const body = signInSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return errorResponse("Enter a valid email and password.", 422);

  const user = authenticateUser(body.data.email, body.data.password);
  if (!user) return errorResponse("Invalid credentials or suspended account.", 401);

  const response = jsonResponse({ user });
  response.cookies.set(SESSION_COOKIE, createSessionToken(user.id), sessionCookieOptions);
  return response;
}
