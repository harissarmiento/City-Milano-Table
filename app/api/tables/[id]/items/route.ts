import { jsonError, readOrderItem, readTableId } from "@/lib/api-guard";
import { addItem } from "@/lib/floor";
import { mutateFloor } from "@/lib/floor-store";
import { requirePasscode } from "@/lib/passcode";
import type { OrderItem } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = requirePasscode(request);
  if (denied) return denied;
  const id = readTableId((await context.params).id);
  if (id == null) return jsonError("Table must be 1–30");
  const body = (await request.json().catch(() => null)) as Partial<OrderItem> | null;
  const item = body ? readOrderItem(body) : null;
  if (!item) return jsonError("Item needs a name and a course");
  const now = Date.now();
  const floor = await mutateFloor((current) => addItem(current, id, item, now));
  return Response.json({ ...floor, serverNow: now });
}
