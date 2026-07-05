import type { NextRequest } from "next/server";

import { listPlaylists, listPublicSongs } from "@/lib/local-store";
import { jsonResponse } from "@/lib/security";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  return jsonResponse({
    songs: listPublicSongs(q),
    playlists: listPlaylists(q),
    profiles: []
  });
}
