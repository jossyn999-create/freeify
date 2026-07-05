import { z } from "zod";

import { GENRES, PLAYER_STYLES, SUPPORTED_AUDIO_EXTENSIONS, THEME_FONTS } from "@/lib/constants";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex color.");

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128)
});

export const registerSchema = signInSchema.extend({
  username: z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/, "Use letters, numbers, and underscores only."),
  bio: z.string().max(240).optional()
});

export const profileSchema = z.object({
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/).optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().or(z.string().startsWith("/")).optional(),
  bannerUrl: z.string().url().or(z.string().startsWith("/")).optional()
});

export const songSchema = z.object({
  title: z.string().min(1).max(120),
  artist: z.string().min(1).max(120),
  album: z.string().max(120).optional().nullable(),
  genre: z.enum(GENRES),
  mood: z.string().max(80).optional().nullable(),
  duration: z.number().nonnegative().max(24 * 60 * 60).default(0),
  audioPath: z.string().min(1).max(500),
  coverPath: z.string().max(500).optional().nullable(),
  waveformColor: hexColor.default("#00e5b0"),
  visibility: z.enum(["public", "private", "unlisted"]).default("public"),
  explicit: z.boolean().default(false),
  downloadEnabled: z.boolean().default(false),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).default({})
});

export const songUpdateSchema = songSchema.partial();

export const playlistSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(600).optional().nullable(),
  coverPath: z.string().max(500).optional().nullable(),
  bannerPath: z.string().max(500).optional().nullable(),
  icon: z.string().max(40).default("music"),
  visibility: z.enum(["public", "private", "collaborative"]).default("public"),
  collaborative: z.boolean().default(false)
});

export const playlistUpdateSchema = playlistSchema.partial();

export const playlistSongSchema = z.object({
  songId: z.string().uuid().or(z.string().min(1)),
  position: z.number().int().nonnegative().default(0)
});

export const reorderPlaylistSchema = z.object({
  songIds: z.array(z.string().min(1)).max(500)
});

export const commentSchema = z.object({
  songId: z.string().min(1),
  parentId: z.string().min(1).optional().nullable(),
  body: z.string().min(1).max(1200)
});

export const reportSchema = z.object({
  targetType: z.enum(["song", "playlist", "comment", "profile"]),
  targetId: z.string().min(1),
  reason: z.string().min(8).max(1000)
});

export const themeSchema = z.object({
  name: z.string().min(1).max(80),
  accentColor: hexColor,
  sidebarColor: hexColor,
  backgroundGradient: z.string().min(8).max(500),
  wallpaperUrl: z.string().max(500).optional().nullable(),
  animatedBackground: z.boolean(),
  font: z.enum(THEME_FONTS),
  borderRadius: z.number().min(4).max(32),
  transparency: z.number().min(20).max(100),
  blur: z.number().min(0).max(40),
  compact: z.boolean(),
  playerStyle: z.enum(PLAYER_STYLES)
});

export const uploadPolicySchema = z.object({
  fileName: z.string().min(1).max(180),
  contentType: z.string().min(1),
  extension: z.enum(SUPPORTED_AUDIO_EXTENSIONS)
});

export const adminActionSchema = z.object({
  action: z.enum([
    "remove_song",
    "restore_song",
    "remove_playlist",
    "remove_comment",
    "suspend_user",
    "feature_song",
    "pin_playlist",
    "broadcast",
    "set_role"
  ]),
  targetType: z.enum(["song", "playlist", "comment", "profile", "announcement", "role"]),
  targetId: z.string().min(1),
  role: z.enum(["user", "moderator", "admin"]).optional(),
  message: z.string().max(1200).optional(),
  metadata: z.record(z.string(), z.unknown()).default({})
});
