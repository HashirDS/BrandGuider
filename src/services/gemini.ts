import { BrandProfile } from "../domain/types";

const KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";
const MODELS = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-3.8-flash"];

export function geminiReady() {
  return Boolean(KEY);
}

async function geminiText(prompt: string): Promise<string> {
  if (!KEY) throw new Error("Gemini key is missing.");
  let last = "Gemini did not answer.";
  for (const model of MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${KEY}`;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 512 },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        last = data?.error?.message || `Gemini ${res.status}`;
        if (res.status === 503 || res.status === 404) continue;
        throw new Error(last);
      }
      const text = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
      if (text) return text.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    } catch (err) {
      last = err instanceof Error ? err.message : "Gemini failed.";
    }
  }
  throw new Error(last);
}

function brandLine(profile?: BrandProfile | null) {
  if (!profile) return "A student personal brand.";
  return `Niche: ${profile.niche || "-"}. Goal: ${profile.smartGoal || "-"}. Audience: ${profile.audience || "-"}. Bio: ${profile.bio || "-"}.`;
}

export async function writeCaption(profile: BrandProfile | null | undefined, platform: string, limit: number) {
  const text = await geminiText(
    `Write ONE ${platform} caption in simple English for this personal brand. Max ${Math.min(limit, 280)} characters. No quotes around the whole caption. No hashtags.\n${brandLine(profile)}`
  );
  return text.replace(/^["']|["']$/g, "").slice(0, limit);
}

export async function writeHashtags(profile: BrandProfile | null | undefined, platform: string) {
  const text = await geminiText(
    `Give 6 short ${platform} hashtags for this brand, separated by spaces, each starting with #. No other text.\n${brandLine(profile)}`
  );
  return text.replace(/\n/g, " ").trim();
}

export async function writeBio(profile: BrandProfile | null | undefined) {
  const text = await geminiText(
    `Write a 2-sentence personal brand bio in simple English. No quotes.\n${brandLine(profile)}`
  );
  return text.replace(/^["']|["']$/g, "");
}

export async function writeTips(profile: BrandProfile, latestEr: number) {
  const text = await geminiText(
    `Return ONLY a JSON array of 3 objects with keys title, body, why. Simple English. Personal brand tips from this data. Last engagement score is ${latestEr}% (likes+comments+shares)/reach*100. Do not mention being an AI.\n${brandLine(profile)}`
  );
  const match = text.match(/\[[\s\S]*\]/);
  const rows = JSON.parse(match ? match[0] : text) as { title: string; body: string; why?: string }[];
  if (!Array.isArray(rows) || !rows.length) throw new Error("Gemini tips were empty.");
  return rows.slice(0, 4).map((r) => ({
    title: String(r.title || "Tip"),
    body: String(r.body || ""),
    why: String(r.why || ""),
  }));
}
