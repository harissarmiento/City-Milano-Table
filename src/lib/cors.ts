export const PAGES_ORIGIN = "https://harissarmiento.github.io";

export function pagesCors(origin: string | null): Record<string, string> | null {
  if (origin !== PAGES_ORIGIN) return null;
  return {
    "Access-Control-Allow-Origin": PAGES_ORIGIN,
    Vary: "Origin",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-app-passcode, x-speech-provider, x-speech-key",
    "Access-Control-Max-Age": "86400",
  };
}
