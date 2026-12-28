import { NextResponse } from "next/server";

interface TranslateRequestBody {
  targetLanguage?: string;
  targetLanguageName?: string;
  strings?: Record<string, string>;
}

// Simple server-side in-memory cache: `${targetLanguage}:${hash}` -> translated map
const translationCache = new Map<string, Record<string, string>>();

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as TranslateRequestBody;
    const { targetLanguage, targetLanguageName, strings } = body;

    if (!targetLanguage || !strings || Object.keys(strings).length === 0) {
      return NextResponse.json(
        { error: "targetLanguage and strings are required." },
        { status: 400 }
      );
    }

    if (targetLanguage === "en-IN") {
      return NextResponse.json({ translations: strings, cached: true });
    }

    const keys = Object.keys(strings).sort();
    const cacheKey = `${targetLanguage}:${keys.length}:${keys[0]}:${keys[keys.length - 1]}`;
    const cached = translationCache.get(cacheKey);
    if (cached) {
      return NextResponse.json({ translations: cached, cached: true });
    }

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const prompt = `Translate all values in the following JSON object from English into natural, warm, everyday ${
      targetLanguageName || targetLanguage
    } (as spoken by Indian shopkeepers and customers).
Rules:
- Keep the exact same JSON keys.
- Keep brand names like "SpeakMe", "WhatsApp", "UPI", and "QR" intact (or naturally transliterated if helpful, keeping clarity).
- Keep emojis intact.
- Keep button CTAs short and punchy.
- Return ONLY a valid JSON object with the exact same keys and translated string values.

Input JSON:
${JSON.stringify(strings, null, 2)}`;

    const geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
      cache: "no-store",
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return NextResponse.json(
        { error: "Translation request failed.", details: errText.slice(0, 300) },
        { status: geminiRes.status }
      );
    }

    const data = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(
        { error: "Empty translation response." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as Record<string, string>;
    const merged: Record<string, string> = {};
    for (const key of Object.keys(strings)) {
      merged[key] =
        typeof parsed[key] === "string" && parsed[key].trim()
          ? parsed[key]
          : strings[key];
    }

    translationCache.set(cacheKey, merged);
    return NextResponse.json({ translations: merged, cached: false });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to translate.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
