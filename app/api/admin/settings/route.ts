import type { NextRequest } from "next/server";
import { z } from "zod";

import { handleLocalApiError, requireSessionUser } from "@/lib/local-auth";
import { readStore, updateSettings } from "@/lib/local-store";
import { errorResponse, jsonResponse } from "@/lib/security";

const settingsSchema = z.object({
  siteName: z.string().min(1).max(40).optional(),
  uploadLimitMb: z.number().min(1).max(500).optional(),
  allowPublicUploads: z.boolean().optional(),
  announcement: z.string().max(240).optional()
});

export async function GET(request: NextRequest) {
  try {
    requireSessionUser(request, "admin");
    return jsonResponse({ settings: readStore().settings });
  } catch (error) {
    return handleLocalApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    requireSessionUser(request, "admin");
    const body = settingsSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return errorResponse("Invalid settings update.", 422);
    return jsonResponse({ settings: updateSettings(body.data) });
  } catch (error) {
    return handleLocalApiError(error);
  }
}
