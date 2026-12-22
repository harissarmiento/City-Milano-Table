export const SYNC_SERVER = "https://city-milano-tables.apps.grok.bot";
const QUEUE_KEY = "city-milano-pending";
const METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export type PendingOp = { method: string; path: string; body?: unknown };

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function browserStore(): Store {
  return localStorage;
}

export function syncBase(): string {
  if (typeof window === "undefined") return "";
  const value = window.__CM_SYNC_BASE__;
  if (typeof value !== "string") return "";
  return value.replace(/\/$/, "");
}

export function apiUrl(path: string): string {
  const base = syncBase();
  return base ? `${base}${path}` : path;
}

export function readQueue(storage: Store = browserStore()): PendingOp[] {
  try {
    const raw = JSON.parse(storage.getItem(QUEUE_KEY) || "[]") as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.filter(isOp).slice(0, 200);
  } catch {
    return [];
  }
}

export function writeQueue(ops: PendingOp[], storage: Store = browserStore()) {
  const kept = ops.filter(isOp).slice(-200);
  if (kept.length === 0) storage.removeItem(QUEUE_KEY);
  else storage.setItem(QUEUE_KEY, JSON.stringify(kept));
}

export function enqueue(op: PendingOp, storage: Store = browserStore()) {
  if (!isOp(op)) return;
  writeQueue([...readQueue(storage), op], storage);
}

export const PASS_KEY = "city-milano-pass";

export function rememberedPasscode(): string {
  try {
    return localStorage.getItem(PASS_KEY) ?? "";
  } catch {
    return "";
  }
}

export function rememberPasscode(value: string) {
  localStorage.setItem(PASS_KEY, value);
}

export function forgetPasscode() {
  localStorage.removeItem(PASS_KEY);
}

export function passcodeHeaders(body?: unknown): Record<string, string> {
  const headers: Record<string, string> = { "x-app-passcode": rememberedPasscode() };
  if (body !== undefined) headers["content-type"] = "application/json";
  return headers;
}

export function shouldQueue(status: number | null): boolean {
  return status == null || status === 403 || status >= 500;
}

function isOp(value: unknown): value is PendingOp {
  if (!value || typeof value !== "object") return false;
  const op = value as PendingOp;
  return METHODS.has(op.method) && typeof op.path === "string" && op.path.startsWith("/api/");
}
