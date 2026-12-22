import { readFloor } from "@/lib/floor-store";
import { requirePasscode } from "@/lib/passcode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requirePasscode(request);
  if (denied) return denied;
  const floor = await readFloor();
  return Response.json({ ...floor, serverNow: Date.now() });
}
