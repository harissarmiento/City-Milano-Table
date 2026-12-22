import { requirePasscode } from "@/lib/passcode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = requirePasscode(request);
  if (denied) return denied;
  return Response.json({ ok: true });
}
