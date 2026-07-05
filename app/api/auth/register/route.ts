import { errorResponse } from "@/lib/security";

export async function POST() {
  return errorResponse("Registration is disabled. Use the owner account.", 403);
}
