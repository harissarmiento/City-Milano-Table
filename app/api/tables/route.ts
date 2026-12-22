import { readFloor } from "@/lib/floor-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const floor = await readFloor();
  return Response.json({ ...floor, serverNow: Date.now() });
}
