import srLatDict from "./locales/sr_lat.json";

export type Language = "TR" | "EN" | "SR_LAT" | "SR_CYR" | "RU";
export type TranslationDict = Record<string, string>;

const loadedLocales: Partial<Record<Language, TranslationDict>> = {
  SR_LAT: srLatDict as TranslationDict,
};

const pendingLoads: Partial<Record<Language, Promise<TranslationDict>>> = {};

export function getLoadedLocale(lang: Language): TranslationDict {
  return loadedLocales[lang] || (srLatDict as TranslationDict);
}

export function isLocaleLoaded(lang: Language): boolean {
  return Boolean(loadedLocales[lang]);
}

export async function loadLocale(lang: Language): Promise<TranslationDict> {
  if (loadedLocales[lang]) {
    return loadedLocales[lang]!;
  }
  if (pendingLoads[lang]) {
    return pendingLoads[lang]!;
  }

  let loader: Promise<{ default: TranslationDict }>;
  switch (lang) {
    case "EN":
      loader = import("./locales/en.json");
      break;
    case "TR":
      loader = import("./locales/tr.json");
      break;
    case "SR_CYR":
      loader = import("./locales/sr_cyr.json");
      break;
    case "RU":
      loader = import("./locales/ru.json");
      break;
    case "SR_LAT":
    default:
      return srLatDict as TranslationDict;
  }

  const promise = loader
    .then((mod) => {
      const dict = (mod.default || mod) as TranslationDict;
      loadedLocales[lang] = dict;
      delete pendingLoads[lang];
      return dict;
    })
    .catch((err) => {
      delete pendingLoads[lang];
      console.error(`[i18n] Failed to load locale "${lang}":`, err);
      return srLatDict as TranslationDict;
    });

  pendingLoads[lang] = promise;
  return promise;
}
