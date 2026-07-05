import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";

import { DEFAULT_UPLOAD_LIMIT_MB, ROLE_WEIGHT } from "@/lib/constants";
import { hashPassword, verifyPassword } from "@/lib/local-crypto";
import type { Playlist, Role, Song } from "@/lib/types";

export type LocalUserStatus = "active" | "suspended";

export type PublicUser = {
  id: string;
  email: string;
  username: string;
  role: Role;
  status: LocalUserStatus;
  bio: string;
  joinedAt: string;
};

type StoredUser = PublicUser & {
  passwordHash: string;
};

type LocalSettings = {
  siteName: string;
  uploadLimitMb: number;
  allowPublicUploads: boolean;
  announcement: string;
};

type LocalStore = {
  users: StoredUser[];
  songs: (Song & { deletedAt?: string | null })[];
  playlists: (Playlist & { deletedAt?: string | null })[];
  likes: Record<string, string[]>;
  settings: LocalSettings;
  moderationLogs: {
    id: string;
    actorUserId: string;
    actorRole: Role;
    action: string;
    targetType: string;
    targetId: string;
    metadata: Record<string, unknown>;
    createdAt: string;
  }[];
};

const dbPath = path.join(process.cwd(), "data", "freeify-db.json");
const OWNER_ID = "user-owner";
const OWNER_EMAIL = "jossyn999@gmail.com";
const OWNER_PASSWORD = "Borrisnoah92";
const OWNER_USERNAME = "jossyn";

function now() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}-${randomUUID()}`;
}

function publicUser(user: StoredUser): PublicUser {
  const { passwordHash, ...safe } = user;
  void passwordHash;
  return safe;
}

function ownerUser(joinedAt = now()): StoredUser {
  return {
    id: OWNER_ID,
    email: OWNER_EMAIL,
    username: OWNER_USERNAME,
    role: "admin",
    status: "active",
    bio: "Freeify owner.",
    joinedAt,
    passwordHash: hashPassword(OWNER_PASSWORD)
  };
}

function seedStore(): LocalStore {
  const seededAt = now();
  return {
    users: [ownerUser(seededAt)],
    songs: [],
    playlists: [],
    likes: {},
    settings: {
      siteName: "Freeify",
      uploadLimitMb: DEFAULT_UPLOAD_LIMIT_MB,
      allowPublicUploads: true,
      announcement: "Upload original MP3s and build shared playlists."
    },
    moderationLogs: []
  };
}

function normalizeStore(store: LocalStore) {
  let changed = false;
  const existingOwner = store.users.find((user) => user.email.toLowerCase() === OWNER_EMAIL);
  const ownerJoinedAt = existingOwner?.joinedAt ?? now();
  const owner = existingOwner ?? ownerUser(ownerJoinedAt);

  if (
    store.users.length !== 1 ||
    owner.id !== OWNER_ID ||
    owner.username !== OWNER_USERNAME ||
    owner.role !== "admin" ||
    owner.status !== "active" ||
    !verifyPassword(OWNER_PASSWORD, owner.passwordHash)
  ) {
    store.users = [ownerUser(ownerJoinedAt)];
    changed = true;
  }

  for (const playlist of store.playlists) {
    if (playlist.ownerUserId !== OWNER_ID || playlist.ownerPulseId !== OWNER_ID || playlist.ownerUsername !== OWNER_USERNAME) {
      playlist.ownerUserId = OWNER_ID;
      playlist.ownerPulseId = OWNER_ID;
      playlist.ownerUsername = OWNER_USERNAME;
      changed = true;
    }
  }

  const ownerLikes = store.likes[OWNER_ID] ?? [];
  if (Object.keys(store.likes).length !== 1 || !store.likes[OWNER_ID]) {
    store.likes = { [OWNER_ID]: ownerLikes };
    changed = true;
  }

  if (changed) writeFileSync(dbPath, JSON.stringify(store, null, 2));
  return store;
}

function ensureStore() {
  const directory = path.dirname(dbPath);
  if (!existsSync(directory)) mkdirSync(directory, { recursive: true });
  if (!existsSync(dbPath)) writeFileSync(dbPath, JSON.stringify(seedStore(), null, 2));
}

export function readStore(): LocalStore {
  ensureStore();
  return normalizeStore(JSON.parse(readFileSync(dbPath, "utf8")) as LocalStore);
}

export function writeStore(store: LocalStore) {
  ensureStore();
  writeFileSync(dbPath, JSON.stringify(store, null, 2));
}

export function roleAtLeastLocal(role: Role, minimum: Role) {
  return ROLE_WEIGHT[role] >= ROLE_WEIGHT[minimum];
}

export function listPublicSongs(query = "") {
  const q = query.trim().toLowerCase();
  return readStore()
    .songs.filter((song) => !song.deletedAt && song.visibility === "public")
    .filter((song) => (q ? `${song.title} ${song.artist} ${song.album ?? ""}`.toLowerCase().includes(q) : true))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
}

export function listPlaylists(query = "") {
  const q = query.trim().toLowerCase();
  const store = readStore();
  const publicSongIds = new Set(store.songs.filter((song) => !song.deletedAt && song.visibility === "public").map((song) => song.id));
  return store.playlists
    .map((playlist) => ({
      ...playlist,
      songIds: playlist.songIds.filter((songId) => publicSongIds.has(songId))
    }))
    .filter((playlist) => !playlist.deletedAt && playlist.visibility !== "private")
    .filter((playlist) => (q ? `${playlist.name} ${playlist.description}`.toLowerCase().includes(q) : true))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getPlaylistByIdLocal(playlistId: string) {
  const store = readStore();
  const publicSongIds = new Set(store.songs.filter((song) => !song.deletedAt && song.visibility === "public").map((song) => song.id));
  const playlist = store.playlists.find((item) => item.id === playlistId && !item.deletedAt);
  if (!playlist || playlist.visibility === "private") return null;
  return {
    ...playlist,
    songIds: playlist.songIds.filter((songId) => publicSongIds.has(songId))
  };
}

export function getPublicUsers() {
  return readStore().users.map(publicUser);
}

export function getUserById(userId: string) {
  const user = readStore().users.find((item) => item.id === userId);
  return user ? publicUser(user) : null;
}

export function authenticateUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== OWNER_EMAIL) return null;
  const user = readStore().users.find((item) => item.email.toLowerCase() === normalizedEmail);
  if (!user || user.status !== "active" || !verifyPassword(password, user.passwordHash)) return null;
  return publicUser(user);
}

export function createUser(input: { email: string; username: string; password: string; bio?: string }) {
  void input;
  throw new Error("Registration is disabled. Use the owner account.");
}

export function createSong(input: {
  title: string;
  artist: string;
  album?: string;
  genre: Song["genre"];
  duration: number;
  audioUrl: string;
  creator: PublicUser;
}) {
  const store = readStore();
  const song: Song = {
    id: id("song"),
    title: input.title,
    artist: input.artist,
    album: input.album || "Community Uploads",
    genre: input.genre,
    mood: "Fresh",
    duration: input.duration,
    audioUrl: input.audioUrl,
    coverUrl: "/covers/community-upload.svg",
    waveformColor: "#1ed760",
    creatorUserId: input.creator.id,
    creatorPulseId: input.creator.id,
    creatorUsername: input.creator.username,
    uploadedAt: now(),
    likeCount: 0,
    playCount: 0,
    commentCount: 0,
    visibility: "public",
    explicit: false,
    downloadEnabled: false,
    metadata: { uploadedVia: "local drag and drop" }
  };
  store.songs.unshift({ ...song, deletedAt: null });
  writeStore(store);
  return song;
}

export function setSongLiked(userId: string, songId: string, liked: boolean) {
  const store = readStore();
  const song = store.songs.find((item) => item.id === songId && !item.deletedAt && item.visibility === "public");
  if (!song) throw new Error("Song not found.");

  const likedSongs = new Set(store.likes[userId] ?? []);
  if (liked) likedSongs.add(songId);
  else likedSongs.delete(songId);
  store.likes[userId] = [...likedSongs];

  const count = Object.values(store.likes).filter((ids) => ids.includes(songId)).length;
  song.likeCount = count;
  writeStore(store);
  return { liked, likeCount: count };
}

export function createPlaylist(input: { name: string; description?: string; songIds: string[]; owner: PublicUser }) {
  const store = readStore();
  const publicSongIds = new Set(store.songs.filter((song) => !song.deletedAt && song.visibility === "public").map((song) => song.id));
  const songIds = [...new Set(input.songIds)].filter((songId) => publicSongIds.has(songId));
  const createdAt = now();
  const playlist: Playlist & { deletedAt: null } = {
    id: id("playlist"),
    name: input.name,
    description: input.description ?? "",
    coverUrl: "/covers/night-drive.svg",
    icon: "list-music",
    ownerUserId: input.owner.id,
    ownerPulseId: input.owner.id,
    ownerUsername: input.owner.username,
    visibility: "public",
    collaborative: false,
    songIds,
    likeCount: 0,
    playCount: 0,
    createdAt,
    updatedAt: createdAt,
    deletedAt: null
  };
  store.playlists.unshift(playlist);
  writeStore(store);
  return playlist;
}

function assertPlaylistWritable(store: LocalStore, actor: PublicUser, playlistId: string) {
  const playlist = store.playlists.find((item) => item.id === playlistId && !item.deletedAt);
  if (!playlist) throw new Error("Playlist not found.");
  if (actor.role === "user" && playlist.ownerUserId !== actor.id) throw new Error("You can only edit your own playlists.");
  return playlist;
}

function publicSongIds(store: LocalStore) {
  return new Set(store.songs.filter((song) => !song.deletedAt && song.visibility === "public").map((song) => song.id));
}

export function updatePlaylist(
  actor: PublicUser,
  playlistId: string,
  input: Partial<Pick<Playlist, "name" | "description" | "coverUrl" | "icon" | "visibility" | "collaborative">>
) {
  const store = readStore();
  const playlist = assertPlaylistWritable(store, actor, playlistId);
  if (input.name !== undefined) playlist.name = input.name.trim();
  if (input.description !== undefined) playlist.description = input.description;
  if (input.coverUrl !== undefined) playlist.coverUrl = input.coverUrl;
  if (input.icon !== undefined) playlist.icon = input.icon;
  if (input.visibility !== undefined) playlist.visibility = input.visibility;
  if (input.collaborative !== undefined) playlist.collaborative = input.collaborative;
  playlist.updatedAt = now();
  writeStore(store);
  return playlist;
}

export function deletePlaylist(actor: PublicUser, playlistId: string) {
  const store = readStore();
  const playlist = assertPlaylistWritable(store, actor, playlistId);
  playlist.deletedAt = now();
  playlist.updatedAt = now();
  store.moderationLogs.unshift({
    id: id("log"),
    actorUserId: actor.id,
    actorRole: actor.role,
    action: actor.role === "user" ? "deleted_own_playlist" : "removed_playlist",
    targetType: "playlist",
    targetId: playlistId,
    metadata: { name: playlist.name },
    createdAt: now()
  });
  writeStore(store);
}

export function addSongToPlaylist(actor: PublicUser, playlistId: string, songId: string, position?: number) {
  const store = readStore();
  const playlist = assertPlaylistWritable(store, actor, playlistId);
  if (!publicSongIds(store).has(songId)) throw new Error("Song not found.");

  const withoutSong = playlist.songIds.filter((id) => id !== songId);
  const targetPosition = Math.max(0, Math.min(position ?? withoutSong.length, withoutSong.length));
  withoutSong.splice(targetPosition, 0, songId);
  playlist.songIds = withoutSong;
  playlist.updatedAt = now();
  writeStore(store);
  return playlist;
}

export function reorderPlaylistSongs(actor: PublicUser, playlistId: string, songIds: string[]) {
  const store = readStore();
  const playlist = assertPlaylistWritable(store, actor, playlistId);
  const validSongIds = publicSongIds(store);
  playlist.songIds = [...new Set(songIds)].filter((songId) => validSongIds.has(songId));
  playlist.updatedAt = now();
  writeStore(store);
  return playlist;
}

export function removeSongFromPlaylist(actor: PublicUser, playlistId: string, songId: string) {
  const store = readStore();
  const playlist = assertPlaylistWritable(store, actor, playlistId);
  playlist.songIds = playlist.songIds.filter((id) => id !== songId);
  playlist.updatedAt = now();
  writeStore(store);
  return playlist;
}

export function removeSong(actor: PublicUser, songId: string) {
  const store = readStore();
  const song = store.songs.find((item) => item.id === songId);
  if (!song) throw new Error("Song not found.");
  if (actor.role === "user" && song.creatorUserId !== actor.id) throw new Error("You can only remove your own songs.");
  song.deletedAt = now();
  store.playlists = store.playlists.map((playlist) => ({
    ...playlist,
    songIds: playlist.songIds.filter((id) => id !== songId)
  }));
  for (const userId of Object.keys(store.likes)) {
    store.likes[userId] = store.likes[userId].filter((id) => id !== songId);
  }
  store.moderationLogs.unshift({
    id: id("log"),
    actorUserId: actor.id,
    actorRole: actor.role,
    action: actor.role === "user" ? "deleted_own_song" : "removed_song",
    targetType: "song",
    targetId: songId,
    metadata: { title: song.title },
    createdAt: now()
  });
  writeStore(store);
}

export function updateUserRole(actor: PublicUser, userId: string, role: Role) {
  void actor;
  void role;
  if (userId === OWNER_ID) throw new Error("The owner account role cannot be changed.");
  const store = readStore();
  const user = store.users.find((item) => item.id === userId);
  if (!user) throw new Error("User not found.");
  user.role = role;
  store.moderationLogs.unshift({
    id: id("log"),
    actorUserId: actor.id,
    actorRole: actor.role,
    action: "set_role",
    targetType: "profile",
    targetId: userId,
    metadata: { role },
    createdAt: now()
  });
  writeStore(store);
  return publicUser(user);
}

export function updateUserStatus(actor: PublicUser, userId: string, status: LocalUserStatus) {
  void actor;
  void status;
  if (userId === OWNER_ID) throw new Error("The owner account status cannot be changed.");
  const store = readStore();
  const user = store.users.find((item) => item.id === userId);
  if (!user) throw new Error("User not found.");
  user.status = status;
  store.moderationLogs.unshift({
    id: id("log"),
    actorUserId: actor.id,
    actorRole: actor.role,
    action: status === "suspended" ? "suspend_user" : "restore_user",
    targetType: "profile",
    targetId: userId,
    metadata: {},
    createdAt: now()
  });
  writeStore(store);
  return publicUser(user);
}

export function updateSettings(settings: Partial<LocalSettings>) {
  const store = readStore();
  store.settings = { ...store.settings, ...settings };
  writeStore(store);
  return store.settings;
}
