import { NextResponse } from "next/server";

interface TtsRequestBody {
  text?: string;
  lang?: string;
}

const SUPPORTED_TTS_LANGS = new Set([
  "te",
  "hi",
  "ta",
  "kn",
  "mr",
  "bn",
  "gu",
  "ml",
  "pa",
  "ur",
  "en",
]);

function normalizeLangCode(bcp47?: string): string {
  const base = (bcp47 || "en-IN").toLowerCase().split("-")[0];
  return SUPPORTED_TTS_LANGS.has(base) ? base : "en";
}

function splitIntoChunks(text: string, maxLen = 170): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.split(/(?<=[.!?।])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length <= maxLen) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        // Hard wrap long sentence on word boundaries
        const words = sentence.split(" ");
        let part = "";
        for (const w of words) {
          if ((part + " " + w).trim().length <= maxLen) {
            part = (part + " " + w).trim();
          } else {
            if (part) chunks.push(part);
            part = w;
          }
        }
        current = part;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks.slice(0, 4);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TtsRequestBody;
    const text = body.text?.trim();
    if (!text) {
      return NextResponse.json({ error: "text is required." }, { status: 400 });
    }

    const tl = normalizeLangCode(body.lang);
    const chunks = splitIntoChunks(text);
    const buffers: ArrayBuffer[] = [];

    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&ttsspeed=1&tl=${encodeURIComponent(
        tl
      )}&q=${encodeURIComponent(chunk)}`;

      const res = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Referer: "https://translate.google.com/",
        },
        cache: "no-store",
      });

      if (!res.ok) {
        return NextResponse.json(
          { error: "Upstream TTS unavailable." },
          { status: 502 }
        );
      }

      buffers.push(await res.arrayBuffer());
    }

    const totalLen = buffers.reduce((sum, b) => sum + b.byteLength, 0);
    const combined = new Uint8Array(totalLen);
    let offset = 0;
    for (const buf of buffers) {
      combined.set(new Uint8Array(buf), offset);
      offset += buf.byteLength;
    }

    return new NextResponse(combined, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to synthesize speech." },
      { status: 500 }
    );
  }
}
