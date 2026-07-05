import type { NextRequest } from "next/server";

import { getSessionUser } from "@/lib/local-auth";
import { readStore } from "@/lib/local-store";
import { jsonResponse } from "@/lib/security";

export async function GET(request: NextRequest) {
  const user = getSessionUser(request);
  const store = readStore();
  const publicSongIds = new Set(store.songs.filter((song) => !song.deletedAt && song.visibility === "public").map((song) => song.id));
  const likedSongIds = user ? (store.likes[user.id] ?? []).filter((songId) => publicSongIds.has(songId)) : [];
  return jsonResponse({ user, likedSongIds, settings: store.settings });
}
