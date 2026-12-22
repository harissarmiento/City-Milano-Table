import { allowSpeech, requirePasscode } from "@/lib/passcode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ENDPOINTS = {
  groq: "https://api.groq.com/openai/v1/audio/transcriptions",
  openai: "https://api.openai.com/v1/audio/transcriptions",
} as const;

export async function POST(request: Request) {
  const denied = requirePasscode(request);
  if (denied) return denied;
  const limited = allowSpeech(request);
  if (limited) return limited;
  const provider = request.headers.get("x-speech-provider");
  const key = request.headers.get("x-speech-key")?.trim() ?? "";
  if ((provider !== "groq" && provider !== "openai") || key.length < 8 || key.length > 300) {
    return Response.json({ error: "Add a Groq or OpenAI key in Settings." }, { status: 400 });
  }
  const incoming = await request.formData().catch(() => null);
  const file = incoming?.get("file");
  if (!(file instanceof File) || file.size < 100 || file.size > 8_000_000) {
    return Response.json({ error: "Audio must be under 8 MB." }, { status: 400 });
  }
  const body = new FormData();
  body.append("file", file, "order.wav");
  body.append("model", provider === "groq" ? "whisper-large-v3-turbo" : "whisper-1");
  const response = await fetch(ENDPOINTS[provider], {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body,
  });
  const payload = (await response.json().catch(() => null)) as { text?: string; error?: { message?: string } } | null;
  if (!response.ok) {
    return Response.json({ error: payload?.error?.message || "Transcription failed" }, { status: 502 });
  }
  return Response.json({ text: String(payload?.text ?? "").slice(0, 2000) });
}
