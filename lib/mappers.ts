import type { Database } from "@/lib/database.types";
import type { Playlist, Song, ThemePreset } from "@/lib/types";

type SongRow = Database["public"]["Tables"]["songs"]["Row"];
type PlaylistRow = Database["public"]["Tables"]["playlists"]["Row"];
type ThemeRow = Database["public"]["Tables"]["themes"]["Row"];

export function publicStorageUrl(path: string | null | undefined, bucket = "song-assets") {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("/")) return path;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return url ? `${url}/storage/v1/object/public/${bucket}/${path}` : path;
}

export function mapSong(row: SongRow): Song {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    album: row.album ?? undefined,
    genre: row.genre as Song["genre"],
    mood: row.mood ?? "Original",
    duration: row.duration,
    audioUrl: publicStorageUrl(row.audio_path, "songs"),
    coverUrl: publicStorageUrl(row.cover_path, "song-assets") || "/covers/afterglow-circuit.svg",
    waveformColor: row.waveform_color,
    creatorUserId: row.creator_user_id,
    creatorPulseId: row.creator_pulse_id,
    creatorUsername: row.creator_username,
    uploadedAt: row.uploaded_at,
    likeCount: row.like_count,
    playCount: row.play_count,
    commentCount: row.comment_count,
    visibility: row.visibility,
    explicit: row.explicit,
    downloadEnabled: row.download_enabled,
    metadata: typeof row.metadata === "object" && row.metadata ? (row.metadata as Song["metadata"]) : {}
  };
}

export function mapPlaylist(row: PlaylistRow, songIds: string[] = []): Playlist {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    coverUrl: publicStorageUrl(row.cover_path, "playlist-assets") || "/covers/playlist-daily-pulse.svg",
    bannerUrl: publicStorageUrl(row.banner_path, "playlist-assets") || undefined,
    icon: row.icon,
    ownerUserId: row.owner_user_id,
    ownerPulseId: row.owner_pulse_id,
    ownerUsername: row.owner_username,
    visibility: row.visibility,
    collaborative: row.collaborative,
    songIds,
    likeCount: row.like_count,
    playCount: row.play_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function mapTheme(row: ThemeRow): ThemePreset {
  return {
    id: row.id,
    ownerUserId: row.owner_user_id,
    name: row.name,
    accentColor: row.accent_color,
    sidebarColor: row.sidebar_color,
    backgroundGradient: row.background_gradient,
    wallpaperUrl: row.wallpaper_url ?? undefined,
    animatedBackground: row.animated_background,
    font: row.font as ThemePreset["font"],
    borderRadius: row.border_radius,
    transparency: row.transparency,
    blur: row.blur,
    compact: row.compact,
    playerStyle: row.player_style as ThemePreset["playerStyle"]
  };
}

