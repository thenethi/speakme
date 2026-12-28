import { NextResponse } from "next/server";
import type { Storefront, TemplateId } from "@/types/storefront";

export interface DraftStorefront {
  templateId: TemplateId;
  language: string;
  languageLabel: string;
  business: {
    name: string;
    category: string;
    tagline: string;
    ownerName?: string;
  };
  location: {
    formattedAddress: string;
    area?: string;
    lat: number;
    lng: number;
    landmark?: string;
    googleMapsUrl: string;
    serviceRadiusKm: number;
  };
  services: Storefront["services"];
  contact: Storefront["contact"];
  operations: Storefront["operations"];
  seo: Storefront["seo"];
}

interface ExtractRequestBody {
  audioBase64?: string;
  mimeType?: string;
  transcript?: string;
  currentDraft?: Partial<DraftStorefront>;
}

interface GeminiExtractResult {
  transcript: string;
  detectedLanguage: string;
  languageLabel: string;
  assistantReply: string;
  readyToPublish: boolean;
  updates: {
    templateId?: TemplateId;
    business?: Partial<DraftStorefront["business"]>;
    location?: {
      landmark?: string;
      serviceRadiusKm?: number;
    };
    services?: DraftStorefront["services"];
    contact?: Partial<DraftStorefront["contact"]>;
    operations?: Partial<DraftStorefront["operations"]>;
    seo?: Partial<DraftStorefront["seo"]>;
  };
}

const SYSTEM_INSTRUCTION = `You are SpeakMe, a warm, voice-first AI website builder for Indian MSME micro-businesses (kirana stores, salons, tailors, tiffin/food services, repair shops, bakeries, clinics).

Your job:
1. Listen to the shopkeeper's voice audio (or read their transcript) in ANY Indian language (Hindi, Telugu, Tamil, Kannada, Marathi, Bengali, Gujarati, Malayalam, Punjabi, Odia, Urdu, Hinglish, Tanglish, or Indian English).
2. Auto-detect the BCP-47 language code (e.g., "hi-IN", "te-IN", "ta-IN", "kn-IN", "mr-IN", "bn-IN", "en-IN") and a short human-readable label (e.g., "Hindi (हिन्दी)", "Telugu (తెలుగు)", "Tamil (தமிழ்)", "English (India)").
3. Transcribe what the user said cleanly in "transcript".
4. Extract and update any storefront fields mentioned, merging sensibly with the provided currentDraft.
5. AI Service Expansion: If the user mentions a business category (like "kirana", "ladies salon", "tiffin", "tailor", "AC repair") and services are currently empty, automatically generate 4 to 6 realistic, helpful Indian MSME services with short descriptions and realistic startingPriceINR (or null if variable).
6. Choose the best matching templateId:
   - "kirana-fresh" for kirana, grocery, supermarket, fruits/vegetables, dairy, medical/general stores
   - "salon-luxe" for salon, parlour, spa, beauty, barber, boutique, wellness
   - "food-warm" for tiffin, bakery, restaurant, sweets, snacks, cafe, tea stall, catering
   - "service-pro" for tailor, repair, electrician, plumber, laundry, tuition, mobile repair, general services
7. Write a concise, friendly 1–2 sentence "assistantReply" in the SAME language the user spoke:
   - Confirm what you captured (e.g., shop name & auto-added services).
   - Do NOT ask the user to speak their mobile or phone number, because they will type it in the number box on screen.
   - If critical info is still missing (shop name or business category), politely ask for it.
   - As soon as you have business name, category, and services, set "readyToPublish": true and invite them to enter their mobile number, pick a template, and publish!
8. Generate a bilingual "tagline" and "seo.metaDescription" (local language + English) when business name & category are known.
9. Normalize Indian phone numbers to "+91XXXXXXXXXX" if a 10-digit number is spoken, and copy to whatsappNumber if not separately specified.

Always return ONLY valid JSON matching the exact schema requested.`;

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    transcript: { type: "STRING" },
    detectedLanguage: { type: "STRING" },
    languageLabel: { type: "STRING" },
    assistantReply: { type: "STRING" },
    readyToPublish: { type: "BOOLEAN" },
    updates: {
      type: "OBJECT",
      properties: {
        templateId: {
          type: "STRING",
          enum: ["kirana-fresh", "salon-luxe", "food-warm", "service-pro"],
        },
        business: {
          type: "OBJECT",
          properties: {
            name: { type: "STRING" },
            category: { type: "STRING" },
            tagline: { type: "STRING" },
            ownerName: { type: "STRING" },
          },
        },
        location: {
          type: "OBJECT",
          properties: {
            landmark: { type: "STRING" },
            serviceRadiusKm: { type: "NUMBER" },
          },
        },
        services: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              description: { type: "STRING" },
              startingPriceINR: { type: "NUMBER", nullable: true },
              isAvailable: { type: "BOOLEAN" },
            },
            required: ["title", "description", "isAvailable"],
          },
        },
        contact: {
          type: "OBJECT",
          properties: {
            phone: { type: "STRING" },
            whatsappNumber: { type: "STRING" },
            upiId: { type: "STRING" },
          },
        },
        operations: {
          type: "OBJECT",
          properties: {
            openingHours: { type: "STRING" },
            weeklyOff: { type: "STRING" },
            homeDelivery: { type: "BOOLEAN" },
            acceptsUPI: { type: "BOOLEAN" },
            acceptsCash: { type: "BOOLEAN" },
          },
        },
        seo: {
          type: "OBJECT",
          properties: {
            metaDescription: { type: "STRING" },
            keywords: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
          },
        },
      },
    },
  },
  required: [
    "transcript",
    "detectedLanguage",
    "languageLabel",
    "assistantReply",
    "readyToPublish",
    "updates",
  ],
};

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured in .env.local." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as ExtractRequestBody;
    const { audioBase64, mimeType, transcript, currentDraft } = body;

    if (!audioBase64 && !transcript?.trim()) {
      return NextResponse.json(
        { error: "Either audioBase64 or transcript must be provided." },
        { status: 400 }
      );
    }

    const parts: Array<Record<string, unknown>> = [
      {
        text: `Current storefront draft JSON:\n${JSON.stringify(
          currentDraft ?? {},
          null,
          2
        )}\n\nExtract new or updated storefront information from the user's input below.`,
      },
    ];

    if (audioBase64) {
      parts.push({
        inlineData: {
          mimeType: mimeType || "audio/webm",
          data: audioBase64,
        },
      });
    }

    if (transcript?.trim()) {
      parts.push({
        text: `User message: ${transcript.trim()}`,
      });
    }

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [{ role: "user", parts }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
      cache: "no-store",
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return NextResponse.json(
        {
          error: "Gemini API request failed.",
          details: errText.slice(0, 400),
        },
        { status: geminiRes.status }
      );
    }

    const data = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(
        { error: "Empty response from Gemini API." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as GeminiExtractResult;
    return NextResponse.json(parsed);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to process voice input.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
