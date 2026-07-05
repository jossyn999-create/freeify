import type {
  AnalyticsSnapshot,
  Comment,
  ModerationLog,
  Notification,
  Playlist,
  Profile,
  Report,
  Song,
  ThemePreset
} from "@/lib/types";

export const demoProfiles: Profile[] = [
  {
    id: "profile-aurora",
    username: "aurora_lane",
    pulseId: "USR-000001",
    avatarUrl: "/avatars/aurora.svg",
    bannerUrl: "/wallpapers/city-grid.svg",
    bio: "Electronic producer building cinematic loops for late-night focus sessions.",
    role: "admin",
    isVerified: true,
    badges: ["Founder", "Verified", "Top Curator"],
    joinedAt: "2026-02-12T10:00:00.000Z",
    followers: 18420,
    following: 132,
    totalLikes: 92600,
    totalPlays: 844000,
    uploadedSongs: 14,
    publicPlaylists: 8,
    listeningStreak: 42
  },
  {
    id: "profile-noah",
    username: "noah_vesper",
    pulseId: "USR-000042",
    avatarUrl: "/avatars/noah.svg",
    bannerUrl: "/wallpapers/signal-field.svg",
    bio: "Moderator, crate digger, and lover of warm textures.",
    role: "moderator",
    isVerified: true,
    badges: ["Moderator", "Playlist Scholar"],
    joinedAt: "2026-03-03T14:30:00.000Z",
    followers: 8200,
    following: 408,
    totalLikes: 31800,
    totalPlays: 312000,
    uploadedSongs: 9,
    publicPlaylists: 12,
    listeningStreak: 18
  },
  {
    id: "profile-mira",
    username: "mira_sol",
    pulseId: "USR-000117",
    avatarUrl: "/avatars/mira.svg",
    bannerUrl: "/wallpapers/warm-lines.svg",
    bio: "Independent vocalist uploading original sketches and collaborative stems.",
    role: "user",
    isVerified: false,
    badges: ["Rising Artist"],
    joinedAt: "2026-04-18T09:15:00.000Z",
    followers: 2140,
    following: 304,
    totalLikes: 11200,
    totalPlays: 76000,
    uploadedSongs: 6,
    publicPlaylists: 3,
    listeningStreak: 9
  }
];

export const demoSongs: Song[] = [
  {
    id: "song-afterglow",
    title: "Afterglow Circuit",
    artist: "Aurora Lane",
    album: "Original Pulse Loops",
    genre: "Electronic",
    mood: "Bright",
    duration: 24,
    audioUrl: "/audio/afterglow-circuit.wav",
    coverUrl: "/covers/afterglow-circuit.svg",
    waveformColor: "#00e5b0",
    creatorUserId: "profile-aurora",
    creatorPulseId: "USR-000001",
    creatorUsername: "aurora_lane",
    uploadedAt: "2026-07-01T18:45:00.000Z",
    likeCount: 16824,
    playCount: 238500,
    commentCount: 324,
    visibility: "public",
    explicit: false,
    downloadEnabled: true,
    metadata: {
      bpm: 118,
      key: "A minor",
      license: "Original demo loop generated for Pulse"
    }
  },
  {
    id: "song-soft-static",
    title: "Soft Static Bloom",
    artist: "Noah Vesper",
    album: "Bedroom Satellites",
    genre: "Lo-fi",
    mood: "Warm",
    duration: 25,
    audioUrl: "/audio/soft-static-bloom.wav",
    coverUrl: "/covers/soft-static-bloom.svg",
    waveformColor: "#ff7a59",
    creatorUserId: "profile-noah",
    creatorPulseId: "USR-000042",
    creatorUsername: "noah_vesper",
    uploadedAt: "2026-06-29T11:20:00.000Z",
    likeCount: 9301,
    playCount: 144200,
    commentCount: 188,
    visibility: "public",
    explicit: false,
    downloadEnabled: false,
    metadata: {
      bpm: 82,
      key: "C major",
      license: "Original demo loop generated for Pulse"
    }
  },
  {
    id: "song-tide-index",
    title: "Tide Index",
    artist: "Mira Sol",
    album: "Sketchbook 01",
    genre: "Ambient",
    mood: "Calm",
    duration: 26,
    audioUrl: "/audio/tide-index.wav",
    coverUrl: "/covers/tide-index.svg",
    waveformColor: "#5db9ff",
    creatorUserId: "profile-mira",
    creatorPulseId: "USR-000117",
    creatorUsername: "mira_sol",
    uploadedAt: "2026-06-24T20:10:00.000Z",
    likeCount: 7310,
    playCount: 101900,
    commentCount: 92,
    visibility: "public",
    explicit: false,
    downloadEnabled: true,
    metadata: {
      bpm: 74,
      key: "F major",
      license: "Original demo loop generated for Pulse"
    }
  },
  {
    id: "song-night-marker",
    title: "Night Marker",
    artist: "Aurora Lane",
    album: "Original Pulse Loops",
    genre: "Synthwave",
    mood: "Driving",
    duration: 24,
    audioUrl: "/audio/night-marker.wav",
    coverUrl: "/covers/night-marker.svg",
    waveformColor: "#f6c85f",
    creatorUserId: "profile-aurora",
    creatorPulseId: "USR-000001",
    creatorUsername: "aurora_lane",
    uploadedAt: "2026-06-18T08:00:00.000Z",
    likeCount: 12302,
    playCount: 189600,
    commentCount: 241,
    visibility: "public",
    explicit: false,
    downloadEnabled: false,
    metadata: {
      bpm: 104,
      key: "D minor",
      license: "Original demo loop generated for Pulse"
    }
  },
  {
    id: "song-silverroom",
    title: "Silverroom Session",
    artist: "Noah Vesper",
    album: "Bedroom Satellites",
    genre: "Indie",
    mood: "Intimate",
    duration: 23,
    audioUrl: "/audio/silverroom-session.wav",
    coverUrl: "/covers/silverroom-session.svg",
    waveformColor: "#d778ff",
    creatorUserId: "profile-noah",
    creatorPulseId: "USR-000042",
    creatorUsername: "noah_vesper",
    uploadedAt: "2026-06-12T16:25:00.000Z",
    likeCount: 4880,
    playCount: 62200,
    commentCount: 77,
    visibility: "public",
    explicit: false,
    downloadEnabled: true,
    metadata: {
      bpm: 96,
      key: "G major",
      license: "Original demo loop generated for Pulse"
    }
  }
];

export const demoPlaylists: Playlist[] = [
  {
    id: "playlist-daily-pulse",
    name: "Daily Pulse",
    description: "Fast-moving originals, new uploads, and tracks the community keeps replaying.",
    coverUrl: "/covers/playlist-daily-pulse.svg",
    bannerUrl: "/wallpapers/city-grid.svg",
    icon: "sparkles",
    ownerUserId: "profile-aurora",
    ownerPulseId: "USR-000001",
    ownerUsername: "aurora_lane",
    visibility: "public",
    collaborative: false,
    songIds: ["song-afterglow", "song-night-marker", "song-soft-static"],
    likeCount: 38200,
    playCount: 551000,
    createdAt: "2026-05-01T10:00:00.000Z",
    updatedAt: "2026-07-04T09:00:00.000Z"
  },
  {
    id: "playlist-focus-lanes",
    name: "Focus Lanes",
    description: "Clean loops and low-friction momentum for deep work.",
    coverUrl: "/covers/playlist-focus-lanes.svg",
    bannerUrl: "/wallpapers/signal-field.svg",
    icon: "headphones",
    ownerUserId: "profile-noah",
    ownerPulseId: "USR-000042",
    ownerUsername: "noah_vesper",
    visibility: "collaborative",
    collaborative: true,
    songIds: ["song-tide-index", "song-soft-static", "song-silverroom"],
    likeCount: 11900,
    playCount: 178000,
    createdAt: "2026-04-16T08:30:00.000Z",
    updatedAt: "2026-07-02T13:10:00.000Z"
  },
  {
    id: "playlist-new-voices",
    name: "New Voices",
    description: "Verified originals and public uploads from rising Pulse members.",
    coverUrl: "/covers/playlist-new-voices.svg",
    bannerUrl: "/wallpapers/warm-lines.svg",
    icon: "mic",
    ownerUserId: "profile-mira",
    ownerPulseId: "USR-000117",
    ownerUsername: "mira_sol",
    visibility: "public",
    collaborative: false,
    songIds: ["song-tide-index", "song-afterglow", "song-silverroom"],
    likeCount: 6400,
    playCount: 90200,
    createdAt: "2026-06-01T12:00:00.000Z",
    updatedAt: "2026-06-30T17:30:00.000Z"
  }
];

export const demoComments: Comment[] = [
  {
    id: "comment-1",
    songId: "song-afterglow",
    profileId: "profile-noah",
    username: "noah_vesper",
    avatarUrl: "/avatars/noah.svg",
    body: "The low arpeggio sits beautifully under the lead.",
    likeCount: 128,
    createdAt: "2026-07-02T10:14:00.000Z"
  },
  {
    id: "comment-2",
    songId: "song-afterglow",
    profileId: "profile-mira",
    username: "mira_sol",
    avatarUrl: "/avatars/mira.svg",
    body: "Saved this for a night drive playlist.",
    likeCount: 93,
    createdAt: "2026-07-02T12:40:00.000Z"
  }
];

export const demoNotifications: Notification[] = [
  {
    id: "notification-1",
    userId: "profile-aurora",
    type: "song_like",
    title: "Afterglow Circuit is climbing",
    body: "1,204 people liked your upload in the last day.",
    href: "/songs/song-afterglow",
    readAt: null,
    createdAt: "2026-07-05T08:00:00.000Z"
  },
  {
    id: "notification-2",
    userId: "profile-aurora",
    type: "comment",
    title: "New comment",
    body: "mira_sol commented on Night Marker.",
    href: "/songs/song-night-marker",
    readAt: null,
    createdAt: "2026-07-05T07:15:00.000Z"
  },
  {
    id: "notification-3",
    userId: "profile-aurora",
    type: "announcement",
    title: "Moderator note",
    body: "Three reports are waiting for review.",
    href: "/admin",
    readAt: "2026-07-05T09:00:00.000Z",
    createdAt: "2026-07-04T18:30:00.000Z"
  }
];

export const demoThemes: ThemePreset[] = [
  {
    id: "theme-night-radio",
    ownerUserId: "profile-aurora",
    name: "Night Radio",
    accentColor: "#00e5b0",
    sidebarColor: "#10131e",
    backgroundGradient: "linear-gradient(135deg, #080a10 0%, #12201f 48%, #2a1824 100%)",
    wallpaperUrl: "/wallpapers/signal-field.svg",
    animatedBackground: true,
    font: "Inter",
    borderRadius: 24,
    transparency: 74,
    blur: 28,
    compact: false,
    playerStyle: "glass"
  },
  {
    id: "theme-studio-light",
    ownerUserId: "profile-aurora",
    name: "Studio Light",
    accentColor: "#e85d75",
    sidebarColor: "#f7f5ef",
    backgroundGradient: "linear-gradient(135deg, #f8f6ef 0%, #e4edf5 52%, #fff0ea 100%)",
    wallpaperUrl: "/wallpapers/warm-lines.svg",
    animatedBackground: false,
    font: "Manrope",
    borderRadius: 18,
    transparency: 82,
    blur: 18,
    compact: true,
    playerStyle: "bar"
  }
];

export const demoReports: Report[] = [
  {
    id: "report-1",
    reporterUserId: "profile-mira",
    targetType: "comment",
    targetId: "comment-1",
    reason: "Possible spam link in a reply thread",
    status: "reviewing",
    createdAt: "2026-07-05T06:45:00.000Z"
  },
  {
    id: "report-2",
    reporterUserId: "profile-noah",
    targetType: "song",
    targetId: "song-silverroom",
    reason: "Metadata needs ownership verification",
    status: "open",
    createdAt: "2026-07-04T22:10:00.000Z"
  }
];

export const demoModerationLogs: ModerationLog[] = [
  {
    id: "mod-log-1",
    actorUserId: "profile-aurora",
    actorRole: "admin",
    action: "featured_song",
    targetType: "song",
    targetId: "song-afterglow",
    metadata: { placement: "Discover hero" },
    createdAt: "2026-07-04T11:05:00.000Z"
  },
  {
    id: "mod-log-2",
    actorUserId: "profile-noah",
    actorRole: "moderator",
    action: "reviewed_report",
    targetType: "comment",
    targetId: "comment-1",
    metadata: { outcome: "No action" },
    createdAt: "2026-07-03T15:44:00.000Z"
  }
];

export const demoAnalytics: AnalyticsSnapshot = {
  totalUsers: 28420,
  totalSongs: 9312,
  totalPlaylists: 18440,
  totalPlays: 4284000,
  activeReports: 18,
  storageUsedGb: 812.4
};

export function getSongById(id: string) {
  return demoSongs.find((song) => song.id === id);
}

export function getPlaylistById(id: string) {
  return demoPlaylists.find((playlist) => playlist.id === id);
}

export function getProfileByPulseId(pulseId: string) {
  return demoProfiles.find((profile) => profile.pulseId === pulseId || profile.id === pulseId);
}

