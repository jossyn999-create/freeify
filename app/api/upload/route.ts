import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { NextRequest } from "next/server";

import { handleLocalApiError, requireSessionUser } from "@/lib/local-auth";
import { readStore } from "@/lib/local-store";
import { errorResponse, jsonResponse } from "@/lib/security";

export const runtime = "nodejs";

function cleanFileName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-").replace(/-+/g, "-");
}

export async function POST(request: NextRequest) {
  try {
    const user = requireSessionUser(request);
    const store = readStore();
    if (!store.settings.allowPublicUploads) return errorResponse("Uploads are currently disabled.", 403);

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return errorResponse("Attach an MP3 file.", 422);
    if (!file.name.toLowerCase().endsWith(".mp3")) return errorResponse("Only MP3 uploads are accepted.", 422);
    if (file.size > store.settings.uploadLimitMb * 1024 * 1024) {
      return errorResponse(`Files must be ${store.settings.uploadLimitMb} MB or smaller.`, 413);
    }

    const safeName = `${Date.now()}-${user.id}-${cleanFileName(file.name)}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", "audio");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, safeName), Buffer.from(await file.arrayBuffer()));

    return jsonResponse({ audioUrl: `/uploads/audio/${safeName}` }, 201);
  } catch (error) {
    return handleLocalApiError(error);
  }
}
