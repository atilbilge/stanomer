"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  Language,
  TranslationDict,
  getLoadedLocale,
  isLocaleLoaded,
  loadLocale,
} from "../lib/i18nLoader";

export type { Language };

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string, params?: Record<string, any>) => string;
}

const VALID_LANGS: Language[] = ["TR", "EN", "SR_LAT", "SR_CYR", "RU"];
const LANG_COOKIE_NAME = "stanomer_lang";
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function readLangCookie(): Language | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LANG_COOKIE_NAME}=([^;]+)`));
  if (!match) return null;
  const val = decodeURIComponent(match[1]) as Language;
  return VALID_LANGS.includes(val) ? val : null;
}

function persistLang(targetLang: Language) {
  try {
    localStorage.setItem(LANG_COOKIE_NAME, targetLang);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  try {
    document.cookie = `${LANG_COOKIE_NAME}=${encodeURIComponent(targetLang)}; Path=/; Max-Age=31536000; SameSite=Lax`;
  } catch {
    // Ignore cookie write errors
  }
}

function detectPreferredLanguage(): { lang: Language; fromUrl: boolean } {
  if (typeof window === "undefined") return { lang: "SR_LAT", fromUrl: false };

  try {
    // 1. Check URL query param (?lang=EN or ?lang=SR_LAT)
    const params = new URLSearchParams(window.location.search);
    const urlLangRaw = params.get("lang") || params.get("locale");
    if (urlLangRaw) {
      let urlLang = urlLangRaw.toUpperCase().replace("-", "_");
      if (urlLang === "SR" || urlLang === "RS" || urlLang === "SRB") urlLang = "SR_LAT";
      if (VALID_LANGS.includes(urlLang as Language)) {
        return { lang: urlLang as Language, fromUrl: true };
      }
    }

    // 2. Check localStorage
    const saved = localStorage.getItem(LANG_COOKIE_NAME) as Language | null;
    if (saved && VALID_LANGS.includes(saved)) {
      return { lang: saved, fromUrl: false };
    }

    // 3. Check cookie fallback
    const cookieLang = readLangCookie();
    if (cookieLang) {
      return { lang: cookieLang, fromUrl: false };
    }

    // 4. Fallback to browser language
    const navLang = (window.navigator.language || "").toLowerCase();
    if (navLang.startsWith("sr")) return { lang: "SR_LAT", fromUrl: false };
    if (navLang.startsWith("ru")) return { lang: "RU", fromUrl: false };
    if (navLang.startsWith("en")) return { lang: "EN", fromUrl: false };
    if (navLang.startsWith("tr")) return { lang: "TR", fromUrl: false };
  } catch (e) {
    console.error("LanguageProvider detection error:", e);
  }

  return { lang: "SR_LAT", fromUrl: false };
}

// Start fetching non-default locale chunk immediately at module evaluation (in parallel with React hydration)
if (typeof window !== "undefined") {
  const { lang: predetected } = detectPreferredLanguage();
  if (predetected !== "SR_LAT") {
    void loadLocale(predetected);
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("SR_LAT");
  const [dict, setDict] = useState<TranslationDict>(() => getLoadedLocale("SR_LAT"));
  const activeLangRef = useRef<Language>("SR_LAT");

  const activateLang = useCallback((targetLang: Language) => {
    activeLangRef.current = targetLang;
    setLangState(targetLang);
    if (isLocaleLoaded(targetLang)) {
      setDict(getLoadedLocale(targetLang));
    } else {
      void loadLocale(targetLang).then((loaded) => {
        if (activeLangRef.current === targetLang) {
          setDict(loaded);
        }
      });
    }
  }, []);

  useEffect(() => {
    const { lang: detected, fromUrl } = detectPreferredLanguage();
    if (detected !== "SR_LAT") {
      activateLang(detected);
    }
    if (fromUrl) {
      persistLang(detected);
    }
  }, [activateLang]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      const code = lang === "SR_LAT" || lang === "SR_CYR" ? "sr" : lang.toLowerCase();
      document.documentElement.lang = code;
    }
  }, [lang]);

  const handleSetLang = useCallback(
    (newLang: Language) => {
      activateLang(newLang);
      persistLang(newLang);
    },
    [activateLang]
  );

  const t = useCallback(
    (key: string, params?: Record<string, any>): string => {
      let result = dict[key];
      if (result === undefined) {
        const srDict = getLoadedLocale("SR_LAT");
        result = srDict[key] !== undefined ? srDict[key] : key;
      }

      if (params && typeof result === "string") {
        for (const [rKey, rVal] of Object.entries(params)) {
          result = result.replace(new RegExp(`\\{${rKey}\\}`, "g"), String(rVal ?? ""));
        }
      }

      return result;
    },
    [dict]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang: handleSetLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
