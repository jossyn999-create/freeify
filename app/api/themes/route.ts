import type { NextRequest } from "next/server";

import { getProfileForUser, requireUser } from "@/lib/auth";
import { guardRequest, handleApiError, parseBody, requireSupabaseConfigured } from "@/lib/api";
import { demoThemes } from "@/lib/demo-data";
import { mapTheme } from "@/lib/mappers";
import { jsonResponse } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { themeSchema } from "@/lib/validators";

export async function GET() {
  try {
    if (!isSupabaseConfigured()) return jsonResponse({ themes: demoThemes, demo: true });

    const supabase = await createSupabaseServerClient();
    const user = await requireUser(supabase);
    const profile = await getProfileForUser(supabase, user.id);
    if (!profile) return jsonResponse({ themes: [] });

    const { data, error } = await supabase
      .from("themes")
      .select("*")
      .eq("owner_user_id", profile.id)
      .order("updated_at", { ascending: false });

    if (error) throw error;
    return jsonResponse({ themes: data.map(mapTheme), demo: false });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    guardRequest(request, "themes:create");
    requireSupabaseConfigured();

    const body = await parseBody(request, themeSchema);
    const supabase = await createSupabaseServerClient();
    const user = await requireUser(supabase);
    const profile = await getProfileForUser(supabase, user.id);
    if (!profile) return jsonResponse({ error: "Profile not found." }, 403);

    const { data, error } = await supabase
      .from("themes")
      .insert({
        owner_user_id: profile.id,
        name: body.name,
        accent_color: body.accentColor,
        sidebar_color: body.sidebarColor,
        background_gradient: body.backgroundGradient,
        wallpaper_url: body.wallpaperUrl,
        animated_background: body.animatedBackground,
        font: body.font,
        border_radius: body.borderRadius,
        transparency: body.transparency,
        blur: body.blur,
        compact: body.compact,
        player_style: body.playerStyle
      })
      .select("*")
      .single();

    if (error) throw error;
    return jsonResponse({ theme: mapTheme(data) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

