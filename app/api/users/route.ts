import { getPublicUsers } from "@/lib/local-store";
import { jsonResponse } from "@/lib/security";

export async function GET() {
  return jsonResponse({ users: getPublicUsers() });
}
