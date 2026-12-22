import { cleanAllergyNote } from "./diet";
import { isCourse, clampQty } from "./floor";
import { normalizePositions } from "./format";
import type { CourseId, OrderItem } from "./types";
import { TABLE_COUNT } from "./types";

export function readTableId(raw: string): number | null {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1 || id > TABLE_COUNT) return null;
  return id;
}

export function readOrderItem(body: Partial<OrderItem>): OrderItem | null {
  const name = String(body.name ?? "").trim().slice(0, 120);
  if (!name || !isCourse(body.course)) return null;
  const allergens = Array.isArray(body.allergens)
    ? [...new Set(body.allergens.map((value) => Math.trunc(Number(value))).filter((value) => value >= 1 && value <= 14))].sort((a, b) => a - b)
    : undefined;
  return {
    id: String(body.id || crypto.randomUUID()).slice(0, 80),
    name,
    course: body.course as CourseId,
    qty: clampQty(body.qty),
    positions: normalizePositions(Array.isArray(body.positions) ? body.positions : []),
    detail: body.detail ? String(body.detail).trim().slice(0, 80) : undefined,
    catalogId: body.catalogId ? String(body.catalogId).slice(0, 80) : undefined,
    allergens,
    vegetarian: Boolean(body.vegetarian),
    vegan: Boolean(body.vegan),
    glutenFree: Boolean(body.glutenFree),
    glutenFreeOption: Boolean(body.glutenFreeOption),
    weightHg: validWeight(body.weightHg),
    linePrice: body.linePrice ? String(body.linePrice).trim().slice(0, 24) : undefined,
    allergyNote: cleanAllergyNote(body.allergyNote),
    ordinal: validOrdinal(body.ordinal),
  };
}

function validOrdinal(value: unknown): number | undefined {
  const n = Math.trunc(Number(value));
  if (!Number.isInteger(n) || n < 1 || n > 20) return undefined;
  return n;
}

function validWeight(value: unknown): number | undefined {
  const weight = Number(value);
  if (!Number.isFinite(weight) || weight <= 0 || weight > 100) return undefined;
  return Math.round(weight * 10) / 10;
}

export function jsonError(message: string, status = 400): Response {
  return Response.json({ error: message }, { status });
}
