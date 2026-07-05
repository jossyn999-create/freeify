"use client";

import {
  AudioLines,
  Crown,
  Heart,
  ListMusic,
  ListPlus,
  Lock,
  LogOut,
  Mail,
  MoreHorizontal,
  Music,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  SkipForward,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserRound,
  X
} from "lucide-react";
import { type CSSProperties, FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { GENRES } from "@/lib/constants";
import type { Playlist, Role, Song } from "@/lib/types";

type UserStatus = "active" | "suspended";

type AppUser = {
  id: string;
  email: string;
  username: string;
  role: Role;
  status: UserStatus;
  bio: string;
  joinedAt: string;
};

type AppSettings = {
  siteName: string;
  uploadLimitMb: number;
  allowPublicUploads: boolean;
  announcement: string;
};

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...options?.headers
    }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "Request failed.");
  return body as T;
}

function formatTime(value: number) {
  if (!Number.isFinite(value)) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function getAudioDuration(file: File) {
  return new Promise<number>((resolve) => {
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    audio.src = URL.createObjectURL(file);
    audio.onloadedmetadata = () => {
      URL.revokeObjectURL(audio.src);
      resolve(Math.round(audio.duration || 0));
    };
    audio.onerror = () => resolve(0);
  });
}

export default function Home() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    siteName: "Freeify",
    uploadLimitMb: 100,
    allowPublicUploads: true,
    announcement: ""
  });
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [likedSongIds, setLikedSongIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authFields, setAuthFields] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [current, setCurrent] = useState<Song | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [playlistName, setPlaylistName] = useState("Weekend Mix");
  const [activeSongMenuId, setActiveSongMenuId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const isAdmin = user?.role === "admin";

  const filteredSongs = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return songs.filter((song) =>
      needle ? `${song.title} ${song.artist} ${song.album ?? ""} ${song.creatorUsername}`.toLowerCase().includes(needle) : true
    );
  }, [query, songs]);

  const songsById = useMemo(() => new Map(songs.map((song) => [song.id, song])), [songs]);

  async function loadAppState() {
    const me = await api<{ user: AppUser | null; likedSongIds: string[]; settings: AppSettings }>("/api/auth/me");
    setUser(me.user);
    setLikedSongIds(me.likedSongIds);
    setSettings(me.settings);
    if (!me.user) {
      setSongs([]);
      setPlaylists([]);
      setCurrent(null);
      setQueue([]);
      return;
    }

    const [songData, playlistData] = await Promise.all([
      api<{ songs: Song[] }>("/api/songs"),
      api<{ playlists: Playlist[] }>("/api/playlists")
    ]);
    setSongs(songData.songs);
    setPlaylists(playlistData.playlists);
    if (current && !songData.songs.some((song) => song.id === current.id)) {
      setCurrent(songData.songs[0] ?? null);
      setQueue(songData.songs.slice(1));
    } else if (!current && songData.songs[0]) {
      setCurrent(songData.songs[0]);
      setQueue(songData.songs.slice(1));
    } else if (!songData.songs.length) {
      setCurrent(null);
      setQueue([]);
    }
  }

  useEffect(() => {
    loadAppState().catch((error) => setMessage(error.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (!audioRef.current || !current) return;
    audioRef.current.src = current.audioUrl;
    setProgress(0);
    if (isPlaying) audioRef.current.play().catch(() => setIsPlaying(false));
  }, [current, isPlaying]);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthBusy(true);
    try {
      await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(authFields)
      });
      setMessage("Signed in.");
      await loadAppState();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
    setUser(null);
    setLikedSongIds([]);
    setSongs([]);
    setPlaylists([]);
    setCurrent(null);
    setQueue([]);
    setActiveSongMenuId(null);
    setMessage("Signed out.");
  }

  function playSong(song: Song, nextQueue = songs.filter((item) => item.id !== song.id)) {
    setCurrent(song);
    setQueue(nextQueue);
    setIsPlaying(true);
  }

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio || !current) {
      setMessage("Upload or choose a song first.");
      return;
    }
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => setMessage("Audio could not be played."));
    }
  }

  function nextSong() {
    const [next, ...rest] = queue;
    if (!next) return;
    setCurrent(next);
    setQueue(rest);
    setIsPlaying(true);
  }

  async function toggleLike(song: Song) {
    if (!user) {
      setMessage("Sign in to favorite songs.");
      return;
    }
    try {
      const liked = likedSongIds.includes(song.id);
      const data = await api<{ liked: boolean; likeCount: number }>(`/api/songs/${song.id}/like`, {
        method: liked ? "DELETE" : "POST",
        body: "{}"
      });
      setLikedSongIds((ids) =>
        data.liked ? [...new Set([...ids, song.id])] : ids.filter((id) => id !== song.id)
      );
      setSongs((items) => items.map((item) => (item.id === song.id ? { ...item, likeCount: data.likeCount } : item)));
      setMessage(data.liked ? "Added to liked songs." : "Removed from liked songs.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update liked songs.");
    }
  }

  async function uploadFiles(files: FileList | File[]) {
    if (!user) {
      setMessage("Sign in to upload.");
      return;
    }
    for (const file of Array.from(files).filter((item) => item.name.toLowerCase().endsWith(".mp3"))) {
      const durationSeconds = await getAudioDuration(file);
      const form = new FormData();
      form.append("file", file);
      const uploadResponse = await fetch("/api/upload", { method: "POST", body: form });
      const uploaded = await uploadResponse.json();
      if (!uploadResponse.ok) throw new Error(uploaded.error ?? "Upload failed.");
      await api("/api/songs", {
        method: "POST",
        body: JSON.stringify({
          title: file.name.replace(/\.mp3$/i, "").replace(/[-_]+/g, " "),
          artist: user.username,
          genre: "Electronic",
          duration: durationSeconds,
          audioPath: uploaded.audioUrl,
          visibility: "public",
          explicit: false,
          downloadEnabled: false,
          metadata: {}
        })
      });
    }
    setMessage("Upload complete.");
    await loadAppState();
  }

  async function createNewPlaylist() {
    if (!user) {
      setMessage("Sign in to create playlists.");
      return;
    }
    if (!playlistName.trim()) {
      setMessage("Name the playlist first.");
      return;
    }
    try {
      await api("/api/playlists", {
        method: "POST",
        body: JSON.stringify({ name: playlistName.trim(), description: "Created in Freeify", songIds: [] })
      });
      setMessage("Playlist created.");
      await loadAppState();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create playlist.");
    }
  }

  async function addSongToPlaylist(song: Song, playlist: Playlist) {
    try {
      await api(`/api/playlists/${playlist.id}/songs`, {
        method: "POST",
        body: JSON.stringify({ songId: song.id, position: playlist.songIds.length })
      });
      setActiveSongMenuId(null);
      setMessage(`Added "${song.title}" to ${playlist.name}.`);
      await loadAppState();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add song to playlist.");
    }
  }

  function playPlaylist(playlist: Playlist) {
    const playlistSongs = playlist.songIds.map((songId) => songsById.get(songId)).filter((song): song is Song => Boolean(song));
    const [first, ...rest] = playlistSongs;
    if (!first) {
      setMessage("That playlist has no available songs.");
      return;
    }
    playSong(first, rest);
  }

  async function removeSong(song: Song) {
    try {
      await api(`/api/songs/${song.id}`, { method: "DELETE", body: "{}" });
      if (current?.id === song.id) setCurrent(null);
      setMessage("Song removed.");
      await loadAppState();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove song.");
    }
  }

  async function removePlaylist(playlist: Playlist) {
    try {
      await api(`/api/playlists/${playlist.id}`, { method: "DELETE", body: "{}" });
      setMessage("Playlist removed.");
      await loadAppState();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove playlist.");
    }
  }

  async function saveSettings(nextSettings: Partial<AppSettings>) {
    const data = await api<{ settings: AppSettings }>("/api/admin/settings", {
      method: "PATCH",
      body: JSON.stringify(nextSettings)
    });
    setSettings(data.settings);
  }

  if (!user) {
    return (
      <main className="login-shell">
        <section className="login-card">
          <div className="brand login-brand">
            <div className="brand-mark">
              <Music size={22} />
            </div>
            <div>
              <strong>{settings.siteName}</strong>
              <span>Owner access only</span>
            </div>
          </div>
          <div className="login-copy">
            <span className="eyebrow">Private library</span>
            <h1>Sign in to Freeify</h1>
            <p>Everything stays locked until the owner account is signed in.</p>
          </div>
          {message && <div className="notice">{message}</div>}
          <form className="login-form" onSubmit={submitAuth}>
            <label className="field">
              <Mail size={18} />
              <input
                name="email"
                placeholder="Owner email"
                type="email"
                value={authFields.email}
                onChange={(event) => setAuthFields({ ...authFields, email: event.target.value })}
                required
              />
            </label>
            <label className="field">
              <Lock size={18} />
              <input
                name="password"
                placeholder="Password"
                type="password"
                minLength={8}
                value={authFields.password}
                onChange={(event) => setAuthFields({ ...authFields, password: event.target.value })}
                required
              />
            </label>
            <button className="primary auth-submit" type="submit" disabled={authBusy}>
              <UserRound size={18} /> {authBusy ? "Checking..." : "Sign in"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="shell">
      <audio
        ref={audioRef}
        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={nextSong}
      />

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Music size={22} />
          </div>
          <div>
            <strong>{settings.siteName}</strong>
            <span>Open library</span>
          </div>
        </div>
        <nav>
          <a href="#library">
            <Music size={18} /> Library
          </a>
          <a href="#playlists">
            <ListMusic size={18} /> Playlists
          </a>
          <a href="#upload">
            <Upload size={18} /> Upload
          </a>
          {isAdmin && (
            <a href="#admin">
              <Crown size={18} /> Admin
            </a>
          )}
        </nav>
        <div className="account">
          {user ? (
            <>
              <div className="avatar">{user.username.slice(0, 2).toUpperCase()}</div>
              <div>
                <strong>{user.username}</strong>
                <span>{user.role}</span>
              </div>
              <button className="icon-button" onClick={logout} title="Sign out">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <span>Guest session</span>
          )}
        </div>
      </aside>

      <section className="content">
        <header className="topbar">
          <label className="search">
            <Search size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search songs, artists, albums" />
          </label>
          <div className="status-pill">{settings.announcement}</div>
        </header>

        <section className="hero">
          <div>
            <span className="eyebrow">Freeify radio</span>
            <h1>{current ? current.title : "Your uploads start here"}</h1>
            <p>{current ? `${current.artist} • ${current.album ?? "Single"}` : "Sign in and upload MP3s to fill the library."}</p>
            <button className="primary" onClick={togglePlay} disabled={!current}>
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              {isPlaying ? "Pause" : "Play"}
            </button>
          </div>
          <img src={current?.coverUrl ?? "/covers/night-drive.svg"} alt="" />
        </section>

        {message && <div className="notice">{message}</div>}

        <section className="grid-two">
          <section className="panel" id="library">
            <div className="panel-heading">
              <h2>Songs</h2>
              <span>{filteredSongs.length} tracks</span>
            </div>
            <div className="song-list">
              {!filteredSongs.length && (
                <div className="empty-state">
                  <Music size={24} />
                  <strong>No songs yet</strong>
                  <span>{query ? "No songs match that search." : "Upload an MP3 to publish the first track."}</span>
                </div>
              )}
              {filteredSongs.map((song, index) => (
                <article className="song-row" key={song.id}>
                  <button className="play-dot" onClick={() => playSong(song, songs.slice(index + 1))} title="Play">
                    <Play size={15} />
                  </button>
                  <img src={song.coverUrl} alt="" />
                  <div className="song-main">
                    <strong>{song.title}</strong>
                    <span>{song.artist} • {song.likeCount} likes</span>
                  </div>
                  <span className="hide-mobile">{song.genre}</span>
                  <span className="hide-mobile">{formatTime(song.duration)}</span>
                  <div className="song-actions">
                    <button
                      className={`icon-button ${likedSongIds.includes(song.id) ? "active" : ""}`}
                      onClick={() => toggleLike(song)}
                      title="Favorite"
                    >
                      <Heart size={17} />
                    </button>
                    <div className="song-menu-wrap">
                      <button
                        className="icon-button"
                        onClick={() => setActiveSongMenuId((id) => (id === song.id ? null : song.id))}
                        title="More song actions"
                      >
                        <MoreHorizontal size={17} />
                      </button>
                      {activeSongMenuId === song.id && (
                        <div className="song-menu">
                          <div className="song-menu-title">
                            <ListPlus size={15} />
                            <span>Add to playlist</span>
                            <button className="plain-icon" onClick={() => setActiveSongMenuId(null)} title="Close menu">
                              <X size={14} />
                            </button>
                          </div>
                          {playlists.length ? (
                            playlists.map((playlist) => (
                              <button key={playlist.id} onClick={() => addSongToPlaylist(song, playlist)}>
                                <strong>{playlist.name}</strong>
                                <span>{playlist.songIds.length} songs</span>
                              </button>
                            ))
                          ) : (
                            <span className="menu-empty">Create a playlist first.</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  {(isAdmin || song.creatorUserId === user?.id) && (
                    <button className="icon-button danger" onClick={() => removeSong(song)} title="Remove song">
                      <Trash2 size={17} />
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section className="panel" id="upload">
            <div className="panel-heading">
              <h2>Upload</h2>
              <span>MP3</span>
            </div>
            <div
              className={`dropzone ${dragActive ? "dragging" : ""}`}
              onDragEnter={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={() => setDragActive(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragActive(false);
                uploadFiles(event.dataTransfer.files).catch((error) => setMessage(error.message));
              }}
            >
              <Upload size={30} />
              <strong>Drop MP3</strong>
              <label>
                <input
                  type="file"
                  accept=".mp3,audio/mpeg"
                  multiple
                  onChange={(event) => event.target.files && uploadFiles(event.target.files).catch((error) => setMessage(error.message))}
                />
                Browse files
              </label>
            </div>
            <div className="genre-strip">
              {GENRES.slice(0, 6).map((genre) => (
                <span key={genre}>{genre}</span>
              ))}
            </div>
          </section>
        </section>

        <section className="panel" id="playlists">
          <div className="panel-heading">
            <div>
              <h2>Playlists</h2>
              <span>Create a playlist, then add songs from the three-dot song menu</span>
            </div>
            <div className="inline-form">
              <input aria-label="Playlist name" value={playlistName} onChange={(event) => setPlaylistName(event.target.value)} />
              <button className="primary small" onClick={createNewPlaylist}>
                <Plus size={16} /> Create
              </button>
            </div>
          </div>
          <div className="playlist-grid">
            {!playlists.length && (
              <div className="empty-state playlist-empty">
                <ListMusic size={24} />
                <strong>No playlists yet</strong>
                <span>Select songs from the library, then create one.</span>
              </div>
            )}
            {playlists.map((playlist) => (
              <article className="playlist-card" key={playlist.id}>
                <img src={playlist.coverUrl} alt="" />
                <div className="playlist-copy">
                  <strong>{playlist.name}</strong>
                  <span>{playlist.songIds.length} songs • {playlist.ownerUsername}</span>
                </div>
                <div className="playlist-actions">
                  <button className="ghost playlist-play" onClick={() => playPlaylist(playlist)} disabled={!playlist.songIds.length}>
                    <Play size={15} /> Play
                  </button>
                  {(isAdmin || playlist.ownerUserId === user?.id) && (
                    <button className="icon-button danger" onClick={() => removePlaylist(playlist)} title="Remove playlist">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {isAdmin && (
          <section className="panel" id="admin">
            <div className="panel-heading">
              <h2>Site Settings</h2>
              <Settings size={18} />
            </div>
            <div className="settings-grid">
              <label>
                Site name
                <input value={settings.siteName} onChange={(event) => setSettings({ ...settings, siteName: event.target.value })} />
              </label>
              <label>
                Upload MB
                <input
                  type="number"
                  value={settings.uploadLimitMb}
                  onChange={(event) => setSettings({ ...settings, uploadLimitMb: Number(event.target.value) })}
                />
              </label>
              <label>
                Announcement
                <input value={settings.announcement} onChange={(event) => setSettings({ ...settings, announcement: event.target.value })} />
              </label>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={settings.allowPublicUploads}
                  onChange={(event) => setSettings({ ...settings, allowPublicUploads: event.target.checked })}
                />
                Public uploads
              </label>
              <button className="primary" onClick={() => saveSettings(settings)}>
                <SlidersHorizontal size={18} /> Save
              </button>
            </div>
          </section>
        )}
      </section>

      <footer className="player">
        <div className="now-playing">
          <img src={current?.coverUrl ?? "/covers/community-upload.svg"} alt="" />
          <div>
            <strong>{current?.title ?? "Nothing playing"}</strong>
            <span>{current?.artist ?? "Pick a song"}</span>
          </div>
        </div>
        <div className="transport">
          <div className="transport-buttons">
            <button className="round" onClick={togglePlay}>
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button className="icon-button" onClick={nextSong} title="Next">
              <SkipForward size={19} />
            </button>
          </div>
          <div className="timeline">
            <span>{formatTime(progress)}</span>
            <input
              type="range"
              min={0}
              max={duration || current?.duration || 0}
              value={progress}
              onChange={(event) => {
                const value = Number(event.target.value);
                setProgress(value);
                if (audioRef.current) audioRef.current.currentTime = value;
              }}
            />
            <span>{formatTime(duration || current?.duration || 0)}</span>
          </div>
        </div>
        <div className="queue">
          <div className={`visualizer ${isPlaying ? "playing" : ""}`} aria-label="Audio visualizer">
            <AudioLines size={16} />
            {Array.from({ length: 12 }, (_, index) => (
              <span
                key={index}
                style={
                  {
                    "--bar": index,
                    "--height": `${0.45 + (index % 5) * 0.18}rem`
                  } as CSSProperties
                }
              />
            ))}
          </div>
          <div className="queue-count">
            <ListMusic size={17} />
            <span>{queue.length}</span>
          </div>
          <input type="range" min={0} max={1} step={0.01} value={volume} onChange={(event) => setVolume(Number(event.target.value))} />
        </div>
      </footer>
    </main>
  );
}
