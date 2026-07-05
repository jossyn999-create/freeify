import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/local-crypto";
import { jsonResponse } from "@/lib/security";

export async function POST() {
  const response = jsonResponse({ success: true });
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
