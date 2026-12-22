import { createHash, timingSafeEqual } from "node:crypto";

const FAIL_LIMIT = 5;
const LOCK_MS = 15 * 60 * 1000;
const SPEECH_LIMIT = 6;
const SPEECH_WINDOW_MS = 60 * 1000;

type Bucket = { fails: number; lockedUntil: number; speech: number[] };

const buckets = new Map<string, Bucket>();

export function resetPasscodeLimits() {
  buckets.clear();
}

function configuredPasscode(): string {
  return process.env.APP_PASSCODE?.trim() ?? "";
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  if (forwarded) return forwarded.slice(0, 80);
  const real = request.headers.get("x-real-ip")?.trim() ?? "";
  return real ? real.slice(0, 80) : "unknown";
}

function bucket(key: string): Bucket {
  const current = buckets.get(key) ?? { fails: 0, lockedUntil: 0, speech: [] };
  buckets.set(key, current);
  return current;
}

function sameSecret(given: string, expected: string): boolean {
  const left = createHash("sha256").update(given).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}

export function requirePasscode(request: Request): Response | null {
  const expected = configuredPasscode();
  if (!expected) {
    return Response.json({ error: "Passcode is not configured." }, { status: 503 });
  }
  const state = bucket(clientKey(request));
  const now = Date.now();
  if (state.lockedUntil > now) {
    return Response.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }
  const given = request.headers.get("x-app-passcode") ?? "";
  if (given && sameSecret(given, expected)) {
    state.fails = 0;
    state.lockedUntil = 0;
    return null;
  }
  state.fails += 1;
  if (state.fails >= FAIL_LIMIT) {
    state.lockedUntil = now + LOCK_MS;
    state.fails = 0;
  }
  return Response.json({ error: "Passcode required." }, { status: 401 });
}

export function allowSpeech(request: Request): Response | null {
  const state = bucket(clientKey(request));
  const now = Date.now();
  state.speech = state.speech.filter((at) => now - at < SPEECH_WINDOW_MS);
  if (state.speech.length >= SPEECH_LIMIT) {
    return Response.json({ error: "Too many speech uploads. Try again in a minute." }, { status: 429 });
  }
  state.speech.push(now);
  return null;
}
