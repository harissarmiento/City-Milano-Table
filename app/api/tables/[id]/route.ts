import { jsonError, readTableId } from "@/lib/api-guard";
import {
  cancelReservation,
  clearTable,
  moveParty,
  pauseTimer,
  reserveTable,
  resetTimer,
  resumeTimer,
  seatGuest,
} from "@/lib/floor";
import { mutateFloor } from "@/lib/floor-store";
import { requirePasscode } from "@/lib/passcode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = { action?: string; name?: string; arrival?: string; to?: number; mode?: string };

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = requirePasscode(request);
  if (denied) return denied;
  const id = readTableId((await context.params).id);
  if (id == null) return jsonError("Table must be 1–30");
  const body = (await request.json().catch(() => null)) as Body | null;
  const action = body?.action ?? "";
  if (!["seat", "pause", "resume", "reset-timer", "cancel-reservation", "reserve", "move"].includes(action)) {
    return jsonError("Unknown action");
  }
  if (action === "move") {
    const to = Math.trunc(Number(body?.to));
    const mode = body?.mode === "merge" ? "merge" : body?.mode === "replace" ? "replace" : "";
    if (to < 1 || to > 30 || to === id || !mode) return jsonError("Pick another table");
    const now = Date.now();
    const floor = await mutateFloor((current) => moveParty(current, id, to, mode));
    return Response.json({ ...floor, serverNow: now });
  }
  const now = Date.now();
  const floor = await mutateFloor((current) => {
    if (action === "seat") return seatGuest(current, id, now);
    if (action === "pause") return pauseTimer(current, id, now);
    if (action === "resume") return resumeTimer(current, id, now);
    if (action === "reset-timer") return resetTimer(current, id, now);
    if (action === "cancel-reservation") return cancelReservation(current, id, now);
    if (action === "reserve") {
      return reserveTable(current, id, {
        name: String(body?.name ?? "").slice(0, 80),
        arrival: String(body?.arrival ?? "").slice(0, 8),
      });
    }
    return current;
  });
  return Response.json({ ...floor, serverNow: now });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = requirePasscode(request);
  if (denied) return denied;
  const id = readTableId((await context.params).id);
  if (id == null) return jsonError("Table must be 1–30");
  const now = Date.now();
  const floor = await mutateFloor((current) => clearTable(current, id));
  return Response.json({ ...floor, serverNow: now });
}
