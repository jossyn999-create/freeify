import type { GENRES, PLAYER_STYLES, THEME_FONTS } from "@/lib/constants";

export type Role = "user" | "moderator" | "admin";

export type ThemeFont = (typeof THEME_FONTS)[number];

export type PlayerStyle = (typeof PLAYER_STYLES)[number];

export type Genre = (typeof GENRES)[number];

export type RepeatMode = "off" | "one" | "all";

export type SongVisibility = "public" | "private" | "unlisted";

export type PlaylistVisibility = "public" | "private" | "collaborative";

export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

export interface Profile {
  id: string;
  authUserId?: string;
  username: string;
  pulseId: string;
  avatarUrl: string;
  bannerUrl?: string;
  bio: string;
  role: Role;
  isVerified: boolean;
  badges: string[];
  joinedAt: string;
  followers: number;
  following: number;
  totalLikes: number;
  totalPlays: number;
  uploadedSongs: number;
  publicPlaylists: number;
  listeningStreak: number;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre: Genre;
  mood: string;
  duration: number;
  audioUrl: string;
  coverUrl: string;
  waveformColor: string;
  creatorUserId: string;
  creatorPulseId: string;
  creatorUsername: string;
  uploadedAt: string;
  likeCount: number;
  playCount: number;
  commentCount: number;
  visibility: SongVisibility;
  explicit: boolean;
  downloadEnabled: boolean;
  metadata: Record<string, string | number | boolean | null>;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  bannerUrl?: string;
  icon: string;
  ownerUserId: string;
  ownerPulseId: string;
  ownerUsername: string;
  visibility: PlaylistVisibility;
  collaborative: boolean;
  songIds: string[];
  likeCount: number;
  playCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  songId: string;
  parentId?: string;
  profileId: string;
  username: string;
  avatarUrl: string;
  body: string;
  likeCount: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: "song_like" | "comment" | "follow" | "playlist_like" | "announcement";
  title: string;
  body: string;
  href: string;
  readAt?: string | null;
  createdAt: string;
}

export interface ThemePreset {
  id: string;
  ownerUserId: string;
  name: string;
  accentColor: string;
  sidebarColor: string;
  backgroundGradient: string;
  wallpaperUrl?: string;
  animatedBackground: boolean;
  font: ThemeFont;
  borderRadius: number;
  transparency: number;
  blur: number;
  compact: boolean;
  playerStyle: PlayerStyle;
  exportedAt?: string;
}

export interface Report {
  id: string;
  reporterUserId: string;
  targetType: "song" | "playlist" | "comment" | "profile";
  targetId: string;
  reason: string;
  status: ReportStatus;
  createdAt: string;
}

export interface ModerationLog {
  id: string;
  actorUserId: string;
  actorRole: Role;
  action: string;
  targetType: "song" | "playlist" | "comment" | "profile" | "announcement" | "role";
  targetId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface AnalyticsSnapshot {
  totalUsers: number;
  totalSongs: number;
  totalPlaylists: number;
  totalPlays: number;
  activeReports: number;
  storageUsedGb: number;
}

export interface QueueItem {
  song: Song;
  source?: string;
}

