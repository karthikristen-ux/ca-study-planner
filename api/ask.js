// Server route for the tutor, question writing and answer marking.
// Keeps the API key on the server. Set ANTHROPIC_API_KEY in the hosting settings.
// Optional: set APP_CODE to require an access code typed in the app's Settings.
import Anthropic from "@anthropic-ai/sdk";

export const config = { maxDuration: 300 };

const client = new Anthropic();
const MODEL = process.env.TUTOR_MODEL || "claude-opus-5-5";

export default async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({ ok: Boolean(process.env.ANTHROPIC_API_KEY), locked: Boolean(process.env.APP_CODE) });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  if (process.env.APP_CODE && body.code !== process.env.APP_CODE) {
    return res.status(401).json({ error: "Wrong or missing access code. Enter it in Settings." });
  }

  const input = Array.isArray(body.messages) ? body.messages : [];
  const messages = input
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 120000) }));
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return res.status(400).json({ error: "The last message must be from the student." });
  }

  const images = Array.isArray(body.images) ? body.images.slice(0, 5) : [];
  if (images.length) {
    const last = messages[messages.length - 1];
    last.content = [
      ...images
        .filter((i) => i && typeof i.data === "string" && /^image\/(jpeg|png|webp|gif)$/.test(i.media_type))
        .map((i) => ({ type: "image", source: { type: "base64", media_type: i.media_type, data: i.data } })),
      { type: "text", text: last.content },
    ];
  }

  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages,
    });
    if (response.stop_reason === "refusal") {
      return res.status(200).json({ text: "I can't help with that one. Try asking it a different way." });
    }
    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");
    return res.status(200).json({ text });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "Too many requests just now. Try again in a minute." });
    if (err instanceof Anthropic.AuthenticationError) return res.status(500).json({ error: "The API key on the server is missing or invalid." });
    if (err instanceof Anthropic.APIError) return res.status(502).json({ error: "The tutor service returned an error. Try again." });
    return res.status(500).json({ error: "Something went wrong on the server." });
  }
}
