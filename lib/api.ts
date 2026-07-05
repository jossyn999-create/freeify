import { ZodError, type ZodSchema } from "zod";
import type { NextRequest } from "next/server";

import { AuthError } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { assertSafeMutation, errorResponse } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function parseBody<T>(request: NextRequest, schema: ZodSchema<T>) {
  const json = await request.json().catch(() => null);
  return schema.parse(json);
}

export function guardRequest(request: NextRequest, scope: string) {
  const rate = checkRateLimit(request, scope);
  if (!rate.ok) {
    throw new Response(JSON.stringify({ error: "Rate limit exceeded." }), {
      status: 429,
      headers: {
        "content-type": "application/json",
        "retry-after": Math.ceil((rate.resetAt - Date.now()) / 1000).toString()
      }
    });
  }

  assertSafeMutation(request);
}

export function requireSupabaseConfigured() {
  if (!isSupabaseConfigured()) {
    throw new AuthError("Supabase is not configured for writes. Add environment keys to enable this action.", 503);
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof Response) return error;
  if (error instanceof AuthError) return errorResponse(error.message, error.status);
  if (error instanceof ZodError) {
    return errorResponse(error.issues.map((issue) => issue.message).join(" "), 422);
  }
  if (error instanceof Error) return errorResponse(error.message, 500);
  return errorResponse("Unexpected server error.", 500);
}

