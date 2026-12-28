"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import type { DraftStorefront } from "@/app/api/gemini/extract/route";
import { StorefrontPreviewCard } from "./StorefrontPreviewCard";
import { TemplatePickerModal } from "./TemplatePickerModal";

const EMPTY_DRAFT: DraftStorefront = {
  templateId: "kirana-fresh",
  language: "en-IN",
  languageLabel: "Auto-detect",
  business: {
    name: "",
    category: "",
    tagline: "",
    ownerName: "",
  },
  location: {
    formattedAddress: "",
    area: "",
    lat: 0,
    lng: 0,
    landmark: "",
    googleMapsUrl: "",
    serviceRadiusKm: 3,
  },
  services: [],
  contact: {
    phone: "",
    whatsappNumber: "",
    upiId: "",
  },
  operations: {
    openingHours: "",
    weeklyOff: "",
    homeDelivery: false,
    acceptsUPI: true,
    acceptsCash: true,
  },
  seo: {
    metaDescription: "",
    keywords: [],
  },
};

const QUICK_SAMPLES = [
  {
    label: "🇮🇳 Hindi Kirana",
    text: "Mera naam Ramesh hai, Kukatpally mein Ramesh Kirana Store chalata hoon. Subah 7 se raat 10 baje tak khula rehta hai, home delivery aur UPI dono hai. Mera number 9876543210 hai.",
  },
  {
    label: "🇮🇳 Telugu Salon",
    text: "Na peru Lakshmi, Madhapur lo Sri Lakshmi Ladies Beauty Parlour undi. Bridal makeup, facial, threading chestamu. Morning 10 nundi night 8 varaku open, Tuesday holiday.",
  },
  {
    label: "🇮🇳 Tamil Tiffin",
    text: "En peyar Murugan, Adyar la Amma Home Tiffin Service nadathuren. Morning idli dosa, lunch meals, dinner chapati home delivery pannuvom. Phone 9123456789.",
  },
  {
    label: "🇮🇳 English Tailor",
    text: "Hi, I run Classic Stitch Tailors near Indiranagar Metro. We do blouse stitching, suit alterations, and urgent same-day tailoring. Open 10 AM to 9 PM.",
  },
];

interface ExtractApiResponse {
  transcript: string;
  detectedLanguage: string;
  languageLabel: string;
  assistantReply: string;
  readyToPublish: boolean;
  updates: {
    templateId?: DraftStorefront["templateId"];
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
  error?: string;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read audio recording."));
    reader.readAsDataURL(blob);
  });
}

export function VoiceOnboardingClient() {
  const [draft, setDraft] = useState<DraftStorefront>(EMPTY_DRAFT);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(true);
  const [readyToPublish, setReadyToPublish] = useState(false);
  const [lastTranscript, setLastTranscript] = useState("");
  const [assistantReply, setAssistantReply] = useState(
    "Namaste! Tap the mic and tell me about your shop in any Indian language."
  );
  const [manualInput, setManualInput] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [preferredLang, setPreferredLang] = useState("auto");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Persist draft in sessionStorage for Phase 3 handoff
  useEffect(() => {
    try {
      sessionStorage.setItem("speakme_draft", JSON.stringify(draft));
    } catch {
      // Ignore storage quota errors
    }
  }, [draft]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const speakText = useCallback(
    async (text: string, lang: string) => {
      if (!voiceReplyEnabled || typeof window === "undefined" || !text.trim()) {
        return;
      }

      // Stop any currently playing voice audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      // Primary: native neural Indian-language TTS via /api/tts (supports Telugu, Tamil, Kannada, Hindi, etc. on all OSes)
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang: lang || "en-IN" }),
        });

        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audio.playbackRate = 1.22;
          audio.preservesPitch = true;
          audioRef.current = audio;
          audio.onended = () => URL.revokeObjectURL(url);
          audio.onerror = () => URL.revokeObjectURL(url);
          await audio.play();
          return;
        }
      } catch {
        // Fall back to exact-matched browser speechSynthesis below
      }

      // Fallback: browser speechSynthesis ONLY if a matching language voice exists
      if (!("speechSynthesis" in window)) return;
      try {
        const targetPrefix = (lang || "en-IN").toLowerCase().split("-")[0];
        const voices = window.speechSynthesis.getVoices();
        const matchingVoice = voices.find((v) =>
          v.lang.toLowerCase().startsWith(targetPrefix)
        );
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang || "en-IN";
        if (matchingVoice) utterance.voice = matchingVoice;
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore speech synthesis errors on unsupported browsers
      }
    },
    [voiceReplyEnabled]
  );

  const mergeExtractResult = useCallback(
    (result: ExtractApiResponse) => {
      setLastTranscript(result.transcript);
      setAssistantReply(result.assistantReply);
      setReadyToPublish(Boolean(result.readyToPublish));

      setDraft((prev) => {
        const u = result.updates ?? {};
        return {
          ...prev,
          templateId: u.templateId ?? prev.templateId,
          language: result.detectedLanguage || prev.language,
          languageLabel: result.languageLabel || prev.languageLabel,
          business: {
            ...prev.business,
            ...(u.business?.name ? { name: u.business.name } : {}),
            ...(u.business?.category ? { category: u.business.category } : {}),
            ...(u.business?.tagline ? { tagline: u.business.tagline } : {}),
            ...(u.business?.ownerName ? { ownerName: u.business.ownerName } : {}),
          },
          location: {
            ...prev.location,
            ...(u.location?.landmark ? { landmark: u.location.landmark } : {}),
            ...(u.location?.serviceRadiusKm != null
              ? { serviceRadiusKm: u.location.serviceRadiusKm }
              : {}),
          },
          services:
            u.services && u.services.length > 0 ? u.services : prev.services,
          contact: {
            ...prev.contact,
            ...(u.contact?.phone ? { phone: u.contact.phone } : {}),
            ...(u.contact?.whatsappNumber
              ? { whatsappNumber: u.contact.whatsappNumber }
              : {}),
            ...(u.contact?.upiId ? { upiId: u.contact.upiId } : {}),
          },
          operations: {
            ...prev.operations,
            ...(u.operations?.openingHours
              ? { openingHours: u.operations.openingHours }
              : {}),
            ...(u.operations?.weeklyOff
              ? { weeklyOff: u.operations.weeklyOff }
              : {}),
            ...(typeof u.operations?.homeDelivery === "boolean"
              ? { homeDelivery: u.operations.homeDelivery }
              : {}),
            ...(typeof u.operations?.acceptsUPI === "boolean"
              ? { acceptsUPI: u.operations.acceptsUPI }
              : {}),
            ...(typeof u.operations?.acceptsCash === "boolean"
              ? { acceptsCash: u.operations.acceptsCash }
              : {}),
          },
          seo: {
            metaDescription:
              u.seo?.metaDescription || prev.seo.metaDescription,
            keywords:
              u.seo?.keywords && u.seo.keywords.length > 0
                ? u.seo.keywords
                : prev.seo.keywords,
          },
        };
      });

      void speakText(result.assistantReply, result.detectedLanguage);
    },
    [speakText]
  );

  const sendToGemini = useCallback(
    async (payload: {
      audioBase64?: string;
      mimeType?: string;
      transcript?: string;
    }) => {
      setIsProcessing(true);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/gemini/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            currentDraft: draft,
            preferredLanguage:
              preferredLang !== "auto"
                ? preferredLang
                : draft.languageLabel !== "Auto-detect"
                ? draft.language
                : "auto",
          }),
        });
        const data = (await res.json()) as ExtractApiResponse;
        if (!res.ok || data.error) {
          throw new Error(data.error || "Could not understand audio. Please try again.");
        }
        mergeExtractResult(data);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setIsProcessing(false);
      }
    },
    [draft, mergeExtractResult]
  );

  const startRecording = async () => {
    setErrorMsg(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setErrorMsg(
        "Microphone access is not available in this browser. Try a quick sample or type below."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
      ];
      const mimeType =
        preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setRecordingSeconds(0);

        const actualType = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: actualType });
        if (blob.size < 500) {
          setErrorMsg("Recording was too short. Hold or speak for a couple seconds.");
          return;
        }

        const audioBase64 = await blobToBase64(blob);
        await sendToGemini({
          audioBase64,
          mimeType: actualType.split(";")[0],
        });
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setErrorMsg(
        "Microphone permission denied. Allow mic access or try one of the quick voice samples below."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleToggleMic = () => {
    if (isProcessing) return;
    if (isRecording) {
      stopRecording();
    } else {
      void startRecording();
    }
  };

  const handleCaptureLocation = () => {
    setErrorMsg(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch("/api/geocode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            }),
          });
          const data = (await res.json()) as {
            formattedAddress?: string;
            area?: string;
            lat?: number;
            lng?: number;
            googleMapsUrl?: string;
            error?: string;
          };
          if (!res.ok || data.error) {
            throw new Error(data.error || "Failed to fetch address.");
          }
          setDraft((prev) => ({
            ...prev,
            location: {
              ...prev.location,
              formattedAddress: data.formattedAddress || prev.location.formattedAddress,
              area: data.area || prev.location.area,
              lat: data.lat ?? pos.coords.latitude,
              lng: data.lng ?? pos.coords.longitude,
              googleMapsUrl: data.googleMapsUrl || prev.location.googleMapsUrl,
            },
          }));
        } catch (err) {
          setErrorMsg(
            err instanceof Error ? err.message : "Could not capture address."
          );
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setErrorMsg(
          "Location permission denied. You can also speak your area or landmark into the mic."
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim() || isProcessing) return;
    const text = manualInput.trim();
    setManualInput("");
    await sendToGemini({ transcript: text });
  };

  const handleReset = () => {
    setDraft(EMPTY_DRAFT);
    setLastTranscript("");
    setReadyToPublish(false);
    setErrorMsg(null);
    setAssistantReply(
      "Namaste! Tap the mic and tell me about your shop in any Indian language."
    );
    try {
      sessionStorage.removeItem("speakme_draft");
    } catch {
      // Ignore
    }
  };

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white text-sm font-extrabold">
              S
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-black leading-none">
                SpeakMe
              </h1>
              <p className="text-[11px] font-medium text-gray-500 mt-0.5">
                Voice Shop Builder
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/my-stores"
              className="rounded-full border border-gray-200 bg-white px-3.5 py-1 text-xs font-semibold text-gray-800 hover:border-blue-600 hover:text-blue-600 transition-colors"
            >
              My Shops
            </Link>

            {/* Voice Language Selector */}
            <select
              aria-label="Voice language"
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value)}
              className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 focus:outline-none cursor-pointer"
            >
              <option value="auto">
                {draft.languageLabel === "Auto-detect"
                  ? "Auto-detect"
                  : `Auto (${draft.languageLabel})`}
              </option>
              <option value="te-IN">తెలుగు (Telugu)</option>
              <option value="hi-IN">हिन्दी (Hindi)</option>
              <option value="ta-IN">தமிழ் (Tamil)</option>
              <option value="kn-IN">ಕನ್ನಡ (Kannada)</option>
              <option value="mr-IN">मराठी (Marathi)</option>
              <option value="bn-IN">বাংলা (Bengali)</option>
              <option value="gu-IN">ગુજરાતી (Gujarati)</option>
              <option value="ml-IN">മലയാളം (Malayalam)</option>
              <option value="en-IN">English (India)</option>
            </select>

            {/* Voice Reply Toggle */}
            <button
              type="button"
              onClick={() => setVoiceReplyEnabled((v) => !v)}
              title={voiceReplyEnabled ? "Mute voice reply" : "Enable voice reply"}
              className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700 hover:border-blue-600 transition-colors cursor-pointer"
            >
              {voiceReplyEnabled ? "Sound On" : "Muted"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:py-10">
        {/* Left Column: Voice Studio */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Mic Hero Card */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-xs flex flex-col items-center text-center">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 mb-4">
              No Forms • 22 Indian Languages
            </span>

            <h2 className="text-xl font-extrabold text-black">
              {isRecording
                ? "Listening... Tap to finish"
                : isProcessing
                ? "Building your shop..."
                : "Tap and speak in your language"}
            </h2>
            <p className="mt-1.5 text-xs text-gray-600 max-w-xs">
              Tell us your shop name, what you sell, area, and timings.
            </p>

            {/* Animated Mic Button */}
            <div className="relative my-7 flex items-center justify-center">
              {isRecording && (
                <>
                  <span className="absolute h-36 w-36 rounded-full bg-blue-400/25 animate-ping" />
                  <span className="absolute h-28 w-28 rounded-full bg-blue-500/20 animate-pulse" />
                </>
              )}
              <button
                type="button"
                onClick={handleToggleMic}
                disabled={isProcessing}
                aria-label={isRecording ? "Stop recording" : "Start voice recording"}
                className={`shimmer-btn relative z-10 flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg transition-all duration-200 cursor-pointer active:scale-95 disabled:opacity-60 ${
                  isRecording
                    ? "bg-red-600 hover:bg-red-700 shadow-red-200"
                    : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                }`}
              >
                {isProcessing ? (
                  <svg
                    className="h-9 w-9 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                    <path
                      className="opacity-90"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                    />
                  </svg>
                ) : isRecording ? (
                  <span className="h-7 w-7 rounded-md bg-white" />
                ) : (
                  <svg
                    className="h-10 w-10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" x2="12" y1="19" y2="22" />
                  </svg>
                )}
              </button>
            </div>

            {isRecording && (
              <p className="text-xs font-semibold text-red-600 mb-3">
                ● Recording 0:{String(recordingSeconds).padStart(2, "0")}
              </p>
            )}

            {/* Live Location Button */}
            <button
              type="button"
              onClick={handleCaptureLocation}
              disabled={isLocating}
              className="w-full flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>📍</span>
              <span>
                {isLocating
                  ? "Capturing GPS location..."
                  : draft.location.formattedAddress
                  ? "Location Captured (Update GPS)"
                  : "Capture Live Shop Location"}
              </span>
            </button>

            {/* Mobile / WhatsApp Number Input */}
            <div className="mt-3 w-full text-left">
              <label
                htmlFor="onboarding-phone"
                className="block text-[11px] font-semibold text-stone-500 mb-1"
              >
                Mobile / WhatsApp Number (for customer orders)
              </label>
              <div className="flex items-center rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 focus-within:border-orange-400 focus-within:bg-white transition-colors">
                <span className="text-xs font-bold text-stone-500 pr-2 border-r border-stone-200 select-none">
                  +91
                </span>
                <input
                  id="onboarding-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={draft.contact.phone.replace(/^\+91\s?/, "")}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    const formatted = digits ? `+91${digits}` : "";
                    setDraft((prev) => ({
                      ...prev,
                      contact: {
                        ...prev.contact,
                        phone: formatted,
                        whatsappNumber: formatted,
                      },
                    }));
                  }}
                  placeholder="98765 43210"
                  className="flex-1 bg-transparent pl-2.5 text-sm font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="mt-4 w-full rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-left text-xs text-red-700">
                {errorMsg}
              </div>
            )}
          </section>

          {/* Compact Transcript & AI Reply Strip */}
          <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
            {lastTranscript && (
              <div className="rounded-2xl bg-stone-50 px-3.5 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                  You said
                </p>
                <p className="text-xs text-stone-700 mt-0.5 leading-relaxed">
                  &ldquo;{lastTranscript}&rdquo;
                </p>
              </div>
            )}

            <div className="rounded-2xl bg-blue-50 border border-blue-100 px-3.5 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                SpeakMe AI
              </p>
              <p className="text-xs font-medium text-black mt-0.5 leading-relaxed">
                {assistantReply}
              </p>
            </div>

            {/* Quick Voice Samples */}
            <div className="pt-1">
              <p className="text-[11px] font-semibold text-gray-500 mb-2">
                Or test with a quick sample:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    disabled={isProcessing || isRecording}
                    onClick={() => void sendToGemini({ transcript: sample.text })}
                    className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:border-blue-600 hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Text Fallback */}
            <form onSubmit={handleManualSubmit} className="flex gap-2 pt-1">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Or type in any language..."
                disabled={isProcessing}
                className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-black placeholder:text-gray-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={isProcessing || !manualInput.trim()}
                className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-40"
              >
                Send
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Live Storefront Preview */}
        <div className="lg:col-span-7">
          <StorefrontPreviewCard
            draft={draft}
            readyToPublish={readyToPublish}
            onReset={handleReset}
            onOpenPublish={() => setShowPublishModal(true)}
          />
        </div>
      </main>

      {showPublishModal && (
        <TemplatePickerModal
          draft={draft}
          onSelectTemplate={(templateId) =>
            setDraft((prev) => ({ ...prev, templateId }))
          }
          onClose={() => setShowPublishModal(false)}
        />
      )}
    </div>
  );
}
