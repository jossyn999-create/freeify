import type { NextRequest } from "next/server";

import { getProfileForUser, requireUser } from "@/lib/auth";
import { guardRequest, handleApiError, requireSupabaseConfigured } from "@/lib/api";
import { demoNotifications } from "@/lib/demo-data";
import { jsonResponse } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    if (!isSupabaseConfigured()) return jsonResponse({ notifications: demoNotifications, demo: true });

    const supabase = await createSupabaseServerClient();
    const user = await requireUser(supabase);
    const profile = await getProfileForUser(supabase, user.id);
    if (!profile) return jsonResponse({ notifications: [] });

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(80);

    if (error) throw error;

    return jsonResponse({
      notifications: data.map((item) => ({
        id: item.id,
        userId: item.user_id,
        type: item.type,
        title: item.title,
        body: item.body,
        href: item.href,
        readAt: item.read_at,
        createdAt: item.created_at
      })),
      demo: false
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    guardRequest(request, "notifications:update");
    requireSupabaseConfigured();

    const supabase = await createSupabaseServerClient();
    const user = await requireUser(supabase);
    const profile = await getProfileForUser(supabase, user.id);
    if (!profile) return jsonResponse({ error: "Profile not found." }, 403);

    const { error } = await supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", profile.id)
      .is("read_at", null);

    if (error) throw error;
    return jsonResponse({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

