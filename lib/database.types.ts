export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          auth_user_id: string;
          pulse_id: string;
          email: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          auth_user_id: string;
          pulse_id: string;
          email?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
      };
      profiles: {
        Row: {
          id: string;
          auth_user_id: string;
          username: string;
          pulse_id: string;
          avatar_url: string | null;
          banner_url: string | null;
          bio: string | null;
          is_verified: boolean;
          badges: string[];
          joined_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          auth_user_id: string;
          username: string;
          pulse_id: string;
          avatar_url?: string | null;
          banner_url?: string | null;
          bio?: string | null;
          is_verified?: boolean;
          badges?: string[];
          joined_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      roles: {
        Row: {
          user_id: string;
          role: "user" | "moderator" | "admin";
          assigned_by: string | null;
          assigned_at: string;
        };
        Insert: {
          user_id: string;
          role?: "user" | "moderator" | "admin";
          assigned_by?: string | null;
          assigned_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["roles"]["Insert"]>;
      };
      songs: {
        Row: {
          id: string;
          creator_user_id: string;
          creator_username: string;
          creator_pulse_id: string;
          title: string;
          artist: string;
          album: string | null;
          genre: string;
          mood: string | null;
          duration: number;
          audio_path: string;
          cover_path: string | null;
          waveform_color: string;
          visibility: "public" | "private" | "unlisted";
          explicit: boolean;
          download_enabled: boolean;
          metadata: Json;
          like_count: number;
          play_count: number;
          comment_count: number;
          featured_at: string | null;
          deleted_at: string | null;
          uploaded_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          creator_user_id: string;
          creator_username: string;
          creator_pulse_id: string;
          title: string;
          artist: string;
          album?: string | null;
          genre: string;
          mood?: string | null;
          duration?: number;
          audio_path: string;
          cover_path?: string | null;
          waveform_color?: string;
          visibility?: "public" | "private" | "unlisted";
          explicit?: boolean;
          download_enabled?: boolean;
          metadata?: Json;
          like_count?: number;
          play_count?: number;
          comment_count?: number;
          featured_at?: string | null;
          deleted_at?: string | null;
          uploaded_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["songs"]["Insert"]>;
      };
      playlists: {
        Row: {
          id: string;
          owner_user_id: string;
          owner_username: string;
          owner_pulse_id: string;
          name: string;
          description: string | null;
          cover_path: string | null;
          banner_path: string | null;
          icon: string;
          visibility: "public" | "private" | "collaborative";
          collaborative: boolean;
          like_count: number;
          play_count: number;
          pinned_at: string | null;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_user_id: string;
          owner_username: string;
          owner_pulse_id: string;
          name: string;
          description?: string | null;
          cover_path?: string | null;
          banner_path?: string | null;
          icon?: string;
          visibility?: "public" | "private" | "collaborative";
          collaborative?: boolean;
          like_count?: number;
          play_count?: number;
          pinned_at?: string | null;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["playlists"]["Insert"]>;
      };
      playlist_songs: {
        Row: {
          playlist_id: string;
          song_id: string;
          position: number;
          added_by: string;
          added_at: string;
        };
        Insert: {
          playlist_id: string;
          song_id: string;
          position: number;
          added_by: string;
          added_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["playlist_songs"]["Insert"]>;
      };
      likes: {
        Row: {
          user_id: string;
          target_type: "song" | "playlist" | "comment";
          target_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          target_type: "song" | "playlist" | "comment";
          target_id: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["likes"]["Insert"]>;
      };
      follows: {
        Row: {
          follower_id: string;
          following_id: string;
          created_at: string;
        };
        Insert: {
          follower_id: string;
          following_id: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["follows"]["Insert"]>;
      };
      comments: {
        Row: {
          id: string;
          song_id: string;
          parent_id: string | null;
          profile_id: string;
          body: string;
          like_count: number;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          song_id: string;
          parent_id?: string | null;
          profile_id: string;
          body: string;
          like_count?: number;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["comments"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          href: string;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          href: string;
          read_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
      themes: {
        Row: {
          id: string;
          owner_user_id: string;
          name: string;
          accent_color: string;
          sidebar_color: string;
          background_gradient: string;
          wallpaper_url: string | null;
          animated_background: boolean;
          font: string;
          border_radius: number;
          transparency: number;
          blur: number;
          compact: boolean;
          player_style: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_user_id: string;
          name: string;
          accent_color: string;
          sidebar_color: string;
          background_gradient: string;
          wallpaper_url?: string | null;
          animated_background?: boolean;
          font?: string;
          border_radius?: number;
          transparency?: number;
          blur?: number;
          compact?: boolean;
          player_style?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["themes"]["Insert"]>;
      };
      reports: {
        Row: {
          id: string;
          reporter_user_id: string;
          target_type: "song" | "playlist" | "comment" | "profile";
          target_id: string;
          reason: string;
          status: "open" | "reviewing" | "resolved" | "dismissed";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reporter_user_id: string;
          target_type: "song" | "playlist" | "comment" | "profile";
          target_id: string;
          reason: string;
          status?: "open" | "reviewing" | "resolved" | "dismissed";
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reports"]["Insert"]>;
      };
      moderation_logs: {
        Row: {
          id: string;
          actor_user_id: string;
          actor_role: "user" | "moderator" | "admin";
          action: string;
          target_type: string;
          target_id: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_user_id: string;
          actor_role: "user" | "moderator" | "admin";
          action: string;
          target_type: string;
          target_id: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["moderation_logs"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

