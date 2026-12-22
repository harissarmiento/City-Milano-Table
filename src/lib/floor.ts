import { cleanAllergyNote } from "./diet";
import { elapsedMs, newId, normalizePositions } from "./format";
import type { CourseId, FloorState, OrderItem, Reservation, TableState, VoiceAction } from "./types";
import { TABLE_COUNT } from "./types";

export function blankTable(id: number): TableState {
  return {
    id,
    status: "empty",
    reservation: null,
    seatedAt: null,
    elapsedMs: 0,
    timerRunning: false,
    items: [],
  };
}

export function emptyFloor(): FloorState {
  return {
    revision: 0,
    tables: Array.from({ length: TABLE_COUNT }, (_, index) => blankTable(index + 1)),
  };
}

export function ensureFloor(input: Partial<FloorState> | null | undefined): FloorState {
  const base = emptyFloor();
  const incoming = Array.isArray(input?.tables) ? input!.tables : [];
  const byId = new Map<number, TableState>();
  for (const raw of incoming) {
    if (!raw || typeof raw !== "object") continue;
    const id = Math.trunc(Number(raw.id));
    if (id < 1 || id > TABLE_COUNT) continue;
    byId.set(id, sanitizeTable(raw, id));
  }
  return {
    revision: Math.max(0, Math.trunc(Number(input?.revision ?? 0)) || 0),
    tables: base.tables.map((table) => byId.get(table.id) ?? table),
  };
}

function sanitizeTable(raw: Partial<TableState>, id: number): TableState {
  const status = raw.status === "reserved" || raw.status === "occupied" ? raw.status : "empty";
  const reservation = sanitizeReservation(raw.reservation);
  return {
    id,
    status,
    reservation,
    seatedAt: typeof raw.seatedAt === "number" ? raw.seatedAt : null,
    elapsedMs: Math.max(0, Number(raw.elapsedMs) || 0),
    timerRunning: Boolean(raw.timerRunning),
    items: Array.isArray(raw.items) ? raw.items.map(sanitizeItem).filter((item): item is OrderItem => item != null) : [],
  };
}

function sanitizeReservation(raw: Reservation | null | undefined): Reservation | null {
  if (!raw || typeof raw !== "object") return null;
  const name = String(raw.name ?? "").trim().slice(0, 80);
  const arrival = String(raw.arrival ?? "").trim().slice(0, 8);
  if (!name && !arrival) return null;
  return { name, arrival };
}

function sanitizeItem(raw: Partial<OrderItem>): OrderItem | null {
  const name = String(raw.name ?? "").trim().slice(0, 120);
  if (!name) return null;
  const course = isCourse(raw.course) ? raw.course : "antipasti";
  const qty = clampQty(raw.qty);
  return {
    id: String(raw.id || newId()).slice(0, 80),
    name,
    course,
    qty,
    positions: normalizePositions(Array.isArray(raw.positions) ? raw.positions : []),
    detail: raw.detail ? String(raw.detail).trim().slice(0, 80) : undefined,
    catalogId: raw.catalogId ? String(raw.catalogId).slice(0, 80) : undefined,
    allergens: Array.isArray(raw.allergens) ? normalizeAllergens(raw.allergens) : undefined,
    vegetarian: Boolean(raw.vegetarian),
    vegan: Boolean(raw.vegan),
    glutenFree: Boolean(raw.glutenFree),
    glutenFreeOption: Boolean(raw.glutenFreeOption),
    weightHg: validWeight(raw.weightHg),
    linePrice: raw.linePrice ? String(raw.linePrice).trim().slice(0, 24) : undefined,
    allergyNote: cleanAllergyNote(raw.allergyNote),
    ordinal: validOrdinal(raw.ordinal),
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

function normalizeAllergens(raw: unknown[]): number[] {
  const set = new Set<number>();
  for (const value of raw) {
    const n = Math.trunc(Number(value));
    if (n >= 1 && n <= 14) set.add(n);
  }
  return [...set].sort((a, b) => a - b);
}

export function isCourse(value: unknown): value is CourseId {
  return value === "antipasti" || value === "primi" || value === "secondi" || value === "dolci" || value === "vini";
}

export function clampQty(value: unknown): number {
  const n = Math.trunc(Number(value));
  if (!Number.isFinite(n)) return 1;
  return Math.min(99, Math.max(1, n));
}

function withTable(floor: FloorState, id: number, update: (table: TableState) => TableState): FloorState {
  return {
    ...floor,
    tables: floor.tables.map((table) => (table.id === id ? update(table) : table)),
  };
}

export function tableById(floor: FloorState, id: number): TableState | undefined {
  return floor.tables.find((table) => table.id === id);
}

export function addItem(floor: FloorState, id: number, item: OrderItem, now: number): FloorState {
  return withTable(floor, id, (table) => {
    const items = [...table.items, item];
    if (table.status === "empty") {
      return {
        ...table,
        items,
        status: "occupied",
        timerRunning: true,
        seatedAt: now,
        elapsedMs: 0,
      };
    }
    return { ...table, items };
  });
}

export function updateItem(floor: FloorState, tableId: number, itemId: string, patch: Partial<OrderItem>): FloorState {
  return withTable(floor, tableId, (table) => ({
    ...table,
    items: table.items.map((item) => {
      if (item.id !== itemId) return item;
      return {
        ...item,
        name: patch.name != null ? String(patch.name).trim().slice(0, 120) || item.name : item.name,
        course: patch.course && isCourse(patch.course) ? patch.course : item.course,
        qty: patch.qty != null ? clampQty(patch.qty) : item.qty,
        positions: patch.positions != null ? normalizePositions(patch.positions) : item.positions,
        detail: patch.detail !== undefined ? String(patch.detail).trim().slice(0, 80) || undefined : item.detail,
        allergyNote: patch.allergyNote !== undefined ? cleanAllergyNote(patch.allergyNote) : item.allergyNote,
        ordinal: patch.ordinal !== undefined ? validOrdinal(patch.ordinal) : item.ordinal,
      };
    }),
  }));
}

export function removeItem(floor: FloorState, tableId: number, itemId: string): FloorState {
  return withTable(floor, tableId, (table) => ({
    ...table,
    items: table.items.filter((item) => item.id !== itemId),
  }));
}

export function reservedTables(tables: TableState[]): TableState[] {
  return tables
    .filter((table) => table.status === "reserved")
    .sort((left, right) => {
      const leftTime = left.reservation?.arrival?.trim() || "99:99";
      const rightTime = right.reservation?.arrival?.trim() || "99:99";
      return leftTime.localeCompare(rightTime) || left.id - right.id;
    });
}

export function tableIsBusy(table: TableState): boolean {
  return table.status !== "empty" || table.items.length > 0 || table.reservation != null;
}

export function moveItem(floor: FloorState, fromId: number, itemId: string, toId: number, now: number): FloorState {
  if (fromId === toId || fromId < 1 || toId < 1 || fromId > TABLE_COUNT || toId > TABLE_COUNT) return floor;
  const item = tableById(floor, fromId)?.items.find((entry) => entry.id === itemId);
  if (!item) return floor;
  return addItem(removeItem(floor, fromId, itemId), toId, item, now);
}

export function moveParty(floor: FloorState, fromId: number, toId: number, mode: "replace" | "merge"): FloorState {
  if (fromId === toId || fromId < 1 || toId < 1 || fromId > TABLE_COUNT || toId > TABLE_COUNT) return floor;
  const from = tableById(floor, fromId);
  const to = tableById(floor, toId);
  if (!from || !to) return floor;
  if (mode === "merge") {
    const items = [...to.items];
    for (const item of from.items) {
      if (!items.some((existing) => existing.id === item.id)) items.push(item);
    }
    return {
      ...floor,
      tables: floor.tables.map((table) => {
        if (table.id === toId) return { ...to, items };
        if (table.id === fromId) return blankTable(fromId);
        return table;
      }),
    };
  }
  return {
    ...floor,
    tables: floor.tables.map((table) => {
      if (table.id === toId) return { ...from, id: toId };
      if (table.id === fromId) return blankTable(fromId);
      return table;
    }),
  };
}

export function clearTable(floor: FloorState, id: number): FloorState {
  return withTable(floor, id, () => blankTable(id));
}

export function seatGuest(floor: FloorState, id: number, now: number): FloorState {
  return withTable(floor, id, (table) => {
    if (table.status === "occupied" && table.timerRunning) return table;
    const reset = table.status !== "occupied";
    return {
      ...table,
      status: "occupied",
      timerRunning: true,
      seatedAt: now,
      elapsedMs: reset ? 0 : table.elapsedMs,
    };
  });
}

export function reserveTable(floor: FloorState, id: number, reservation: Reservation): FloorState {
  const clean = sanitizeReservation(reservation) ?? { name: reservation.name.trim().slice(0, 80), arrival: reservation.arrival.trim().slice(0, 8) };
  return withTable(floor, id, (table) => ({
    ...table,
    reservation: clean,
    status: table.status === "occupied" ? "occupied" : "reserved",
  }));
}

export function cancelReservation(floor: FloorState, id: number, now: number): FloorState {
  return withTable(floor, id, (table) => {
    if (table.status !== "reserved") return { ...table, reservation: null };
    if (table.items.length > 0) {
      return {
        ...table,
        reservation: null,
        status: "occupied",
        timerRunning: true,
        seatedAt: now,
        elapsedMs: 0,
      };
    }
    return { ...table, reservation: null, status: "empty", timerRunning: false, seatedAt: null, elapsedMs: 0 };
  });
}

export function pauseTimer(floor: FloorState, id: number, now: number): FloorState {
  return withTable(floor, id, (table) => {
    if (!table.timerRunning || table.seatedAt == null) return table;
    return {
      ...table,
      timerRunning: false,
      elapsedMs: table.elapsedMs + Math.max(0, now - table.seatedAt),
      seatedAt: null,
    };
  });
}

export function resumeTimer(floor: FloorState, id: number, now: number): FloorState {
  return withTable(floor, id, (table) => {
    if (table.status === "empty" && table.items.length === 0 && !table.reservation) {
      return {
        ...table,
        status: "occupied",
        timerRunning: true,
        seatedAt: now,
        elapsedMs: 0,
      };
    }
    if (table.timerRunning) return table;
    return { ...table, status: "occupied", timerRunning: true, seatedAt: now };
  });
}

export function resetTimer(floor: FloorState, id: number, now: number): FloorState {
  return withTable(floor, id, (table) => ({
    ...table,
    elapsedMs: 0,
    seatedAt: table.timerRunning ? now : null,
  }));
}

export function removeMatching(floor: FloorState, tableId: number, item: { catalogId?: string; name: string; qty: number }): FloorState {
  return withTable(floor, tableId, (table) => {
    const needle = item.name.trim().toLowerCase();
    const index = table.items.findIndex((existing) => {
      if (item.catalogId && existing.catalogId === item.catalogId) return true;
      return existing.name.toLowerCase() === needle || existing.name.toLowerCase().includes(needle);
    });
    if (index < 0) return table;
    const existing = table.items[index];
    const nextQty = existing.qty - item.qty;
    const items = [...table.items];
    if (nextQty <= 0) items.splice(index, 1);
    else items[index] = { ...existing, qty: nextQty };
    return { ...table, items };
  });
}

export function applyVoice(floor: FloorState, action: VoiceAction, now: number, fallbackTable: number, fallbackPositions: number[]): FloorState {
  const tableId = action.type === "noop" ? fallbackTable : action.table ?? fallbackTable;
  if (tableId < 1 || tableId > TABLE_COUNT) return floor;
  if (action.type === "clear") return clearTable(floor, tableId);
  if (action.type === "seat") return seatGuest(floor, tableId, now);
  if (action.type === "remove") {
    return action.items.reduce((state, item) => removeMatching(state, tableId, item), floor);
  }
  if (action.type === "add") {
    let state = action.seat ? seatGuest(floor, tableId, now) : floor;
    for (const item of action.items) {
      const order: OrderItem = {
        id: newId(),
        name: item.name,
        course: item.course,
        qty: clampQty(item.qty),
        positions: item.positions == null ? normalizePositions(fallbackPositions) : normalizePositions(item.positions),
        detail: item.detail,
        catalogId: item.catalogId,
      };
      state = addItem(state, tableId, order, now);
    }
    return state;
  }
  return floor;
}

export function snapshotTimers(floor: FloorState, now: number): FloorState {
  return {
    ...floor,
    tables: floor.tables.map((table) => ({ ...table, elapsedMs: elapsedMs(table, now) || table.elapsedMs })),
  };
}
