import type { CourseId, OrderItem, TableState } from "./types";
import { COURSES } from "./types";

/** Check-shaped glyph that exists in the G2 firmware font. U+2713 ✓ is not in that font and is dropped. */
export const HUD_CHECK = "√";
export const HUD_RESERVED = "X";
export const HUD_ARROW = "→";

export function courseLabel(course: CourseId): string {
  return COURSES.find((c) => c.id === course)?.label ?? course;
}

export function normalizePositions(raw: number[]): number[] {
  const set = new Set<number>();
  for (const value of raw) {
    const n = Math.trunc(Number(value));
    if (n >= 1 && n <= 20) set.add(n);
  }
  return [...set].sort((a, b) => a - b);
}

export function formatPositions(positions: number[]): string {
  if (!positions.length) return "Shared";
  return normalizePositions(positions)
    .map((n) => `P${n}`)
    .join("/");
}

export function seatBadge(positions: number[]): string {
  if (!positions.length) return "All";
  return formatPositions(positions);
}

export function itemBody(item: OrderItem): string {
  const qty = item.qty > 1 ? `${item.qty}x ` : "";
  const weight = item.weightHg ? ` (${trimNumber(item.weightHg)} hg)` : "";
  const price = item.linePrice ? ` — ${item.linePrice}` : "";
  const detail = item.linePrice || !item.detail ? "" : ` ${item.detail}`;
  return `${qty}${item.name}${allergySuffix(item)}${weight}${price}${detail}`;
}

export function formatTimer(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function elapsedMs(table: TableState, now: number): number {
  if (table.status !== "occupied") return 0;
  if (table.timerRunning && table.seatedAt != null) {
    return table.elapsedMs + Math.max(0, now - table.seatedAt);
  }
  return table.elapsedMs;
}

export function formatClock(date: Date): string {
  let hours = date.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hh = String(hours).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()];
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][date.getMonth()];
  return `${hh}:${min} ${ampm}  ${weekday}, ${month} ${date.getDate()}`;
}

export function seatSortKey(positions: number[]): number {
  if (!positions.length) return 1000;
  return Math.min(...positions);
}

export function sortItems(items: OrderItem[]): OrderItem[] {
  return [...items].sort((a, b) => {
    const ak = seatSortKey(a.positions);
    const bk = seatSortKey(b.positions);
    if (ak !== bk) return ak - bk;
    const aj = a.positions.join("/");
    const bj = b.positions.join("/");
    if (aj !== bj) return aj < bj ? -1 : 1;
    const ao = a.ordinal ?? 0;
    const bo = b.ordinal ?? 0;
    if (ao !== bo) return ao - bo;
    const name = a.name.localeCompare(b.name);
    if (name !== 0) return name;
    return a.id.localeCompare(b.id);
  });
}

export function allergySuffix(item: OrderItem): string {
  const note = item.allergyNote?.trim();
  return note ? ` (${note})` : "";
}

export function itemLine(item: OrderItem): string {
  const seat = formatPositions(item.positions);
  const qty = item.qty > 1 ? `${item.qty}x ` : "";
  const weight = item.weightHg ? ` (${trimNumber(item.weightHg)} hg)` : "";
  const price = item.linePrice ? ` — ${item.linePrice}` : "";
  const detail = item.linePrice || !item.detail ? "" : ` ${item.detail}`;
  return `${seat} ${qty}${item.name}${allergySuffix(item)}${weight}${price}${detail}`;
}

export function trimNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function euro(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? `€${rounded}` : `€${rounded.toFixed(2)}`;
}

export const WEIGHT_PRESETS = [3, 5, 8, 10, 12, 15];

export function quoteWeight(weightHg: number, pricePerHg: number): { hg: number; kg: number; total: number; linePrice: string; summary: string } {
  const hg = Math.round(weightHg * 10) / 10;
  const kg = Math.round((hg / 10) * 1000) / 1000;
  const total = Math.round(hg * pricePerHg * 100) / 100;
  const linePrice = euro(total);
  return {
    hg,
    kg,
    total,
    linePrice,
    summary: `${trimNumber(hg)} hg (${trimNumber(kg)} kg) × €${trimNumber(pricePerHg)}/hg = ${linePrice}`,
  };
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
