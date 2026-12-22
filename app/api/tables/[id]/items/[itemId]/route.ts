import { jsonError, readTableId } from "@/lib/api-guard";
import { isCourse, moveItem, removeItem, updateItem } from "@/lib/floor";
import { normalizePositions } from "@/lib/format";
import { mutateFloor } from "@/lib/floor-store";
import { requirePasscode } from "@/lib/passcode";
import type { OrderItem } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string; itemId: string }> }) {
  const denied = requirePasscode(request);
  if (denied) return denied;
  const params = await context.params;
  const id = readTableId(params.id);
  if (id == null) return jsonError("Table must be 1–30");
  const body = (await request.json().catch(() => null)) as (Partial<OrderItem> & { moveTo?: number }) | null;
  if (!body) return jsonError("Missing item");
  const moveTo = body.moveTo == null ? null : Math.trunc(Number(body.moveTo));
  if (moveTo != null && (moveTo < 1 || moveTo > 30)) return jsonError("Pick another table");
  const now = Date.now();
  const floor = await mutateFloor((current) => {
    const patched = updateItem(current, id, params.itemId, {
      name: body.name,
      course: body.course && isCourse(body.course) ? body.course : undefined,
      qty: body.qty,
      positions: Array.isArray(body.positions) ? normalizePositions(body.positions) : undefined,
      allergyNote: "allergyNote" in body ? String(body.allergyNote ?? "") : undefined,
    });
    if (moveTo == null || moveTo === id) return patched;
    return moveItem(patched, id, params.itemId, moveTo, now);
  });
  return Response.json({ ...floor, serverNow: now });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string; itemId: string }> }) {
  const denied = requirePasscode(request);
  if (denied) return denied;
  const params = await context.params;
  const id = readTableId(params.id);
  if (id == null) return jsonError("Table must be 1–30");
  const now = Date.now();
  const floor = await mutateFloor((current) => removeItem(current, id, params.itemId));
  return Response.json({ ...floor, serverNow: now });
}
