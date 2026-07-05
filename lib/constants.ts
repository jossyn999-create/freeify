export const APP_NAME = "Pulse";

export const SUPPORTED_AUDIO_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/flac",
  "audio/ogg"
] as const;

export const SUPPORTED_AUDIO_EXTENSIONS = ["mp3", "wav", "flac", "ogg"] as const;

export const SUPPORTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export const DEFAULT_UPLOAD_LIMIT_MB = 100;

export const ROLE_WEIGHT = {
  user: 1,
  moderator: 2,
  admin: 3
} as const;

export const THEME_FONTS = [
  "Inter",
  "Space Grotesk",
  "Manrope",
  "IBM Plex Sans",
  "JetBrains Mono"
] as const;

export const PLAYER_STYLES = ["glass", "bar", "minimal", "immersive"] as const;

export const GENRES = [
  "Ambient",
  "Electronic",
  "Indie",
  "Lo-fi",
  "Pop",
  "R&B",
  "Rock",
  "Soundtrack",
  "Synthwave"
] as const;

