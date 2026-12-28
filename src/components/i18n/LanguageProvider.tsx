"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  DEFAULT_UI_STRINGS,
  SUPPORTED_LANGUAGES,
  type UiStringKey,
} from "@/lib/i18n-strings";

interface LanguageContextValue {
  langCode: string;
  isTranslating: boolean;
  setLanguage: (code: string) => Promise<void>;
  t: (key: UiStringKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  langCode: "en-IN",
  isTranslating: false,
  setLanguage: async () => {},
  t: (key) => DEFAULT_UI_STRINGS[key],
});

const STORAGE_LANG_KEY = "speakme_ui_lang";
const STORAGE_CACHE_PREFIX = "speakme_ui_cache_v3_";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [langCode, setLangCode] = useState("en-IN");
  const [strings, setStrings] = useState<Record<string, string>>({
    ...DEFAULT_UI_STRINGS,
  });
  const [isTranslating, setIsTranslating] = useState(false);

  const setLanguage = useCallback(async (code: string) => {
    setLangCode(code);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, code);
    } catch {
      // Ignore storage errors
    }

    if (code === "en-IN") {
      setStrings({ ...DEFAULT_UI_STRINGS });
      return;
    }

    // Check browser cache first for instant switching
    try {
      const cached = localStorage.getItem(`${STORAGE_CACHE_PREFIX}${code}`);
      if (cached) {
        const parsed = JSON.parse(cached) as Record<string, string>;
        setStrings({ ...DEFAULT_UI_STRINGS, ...parsed });
        return;
      }
    } catch {
      // Ignore cache parse errors
    }

    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === code);
    setIsTranslating(true);
    try {
      const res = await fetch("/api/gemini/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetLanguage: code,
          targetLanguageName: langObj?.name || code,
          strings: DEFAULT_UI_STRINGS,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          translations?: Record<string, string>;
        };
        if (data.translations) {
          setStrings({ ...DEFAULT_UI_STRINGS, ...data.translations });
          try {
            localStorage.setItem(
              `${STORAGE_CACHE_PREFIX}${code}`,
              JSON.stringify(data.translations)
            );
          } catch {
            // Ignore quota errors
          }
        }
      }
    } finally {
      setIsTranslating(false);
    }
  }, []);

  // Restore saved language preference on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved && saved !== "en-IN") {
        void setLanguage(saved);
      }
    } catch {
      // Ignore
    }
  }, [setLanguage]);

  const t = useCallback(
    (key: UiStringKey) => strings[key] || DEFAULT_UI_STRINGS[key],
    [strings]
  );

  return (
    <LanguageContext.Provider
      value={{ langCode, isTranslating, setLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { langCode, isTranslating, setLanguage } = useLanguage();

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white/95 px-3 py-1 shadow-xs">
      <span className="font-mono text-[10px] font-bold uppercase text-stone-400">
        {isTranslating ? "..." : "Lang"}
      </span>
      <select
        aria-label="Choose website language"
        value={langCode}
        disabled={isTranslating}
        onChange={(e) => void setLanguage(e.target.value)}
        className={`bg-transparent font-semibold text-stone-800 focus:outline-none cursor-pointer ${
          compact ? "text-[11px]" : "text-xs"
        }`}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  );
}
