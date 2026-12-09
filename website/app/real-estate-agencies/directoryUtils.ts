import { supabase, prodPublicClient } from "../../lib/supabaseClient";

export interface PhoneItem {
  phone: string;
  is_whatsapp?: boolean;
  is_viber?: boolean;
}

export interface AgencyBranch {
  id?: number;
  city: string;
  label?: string | null;
  is_hq?: boolean;
  address?: string | null;
  phones?: string[] | null;
  email?: string | null;
  working_hours?: string | null;
  display_order?: number;
}

export interface CleanAgency {
  id: number;
  acente_adi: string;
  resmi_tam_unvan: string | null;
  sehir: string | null;
  adres: string | null;
  web_sitesi: string | null;
  telefonlar: string | null;
  eposta_adresleri: string | null;
  is_partner?: boolean | null;
  uses_stanomer?: boolean | null;
  logo_url?: string | null;
  notes?: string | null;
  country?: string | null;
  phone_items?: PhoneItem[] | null;
  branches?: AgencyBranch[] | null;
  supported_languages?: string[] | null;
}

export type CountryCode = "RS" | "ME" | "BA" | "HR";

export const POPULAR_CITIES_BY_COUNTRY: Record<"" | CountryCode, string[]> = {
  "": ["Beograd", "Novi Sad", "Budva", "Podgorica", "Sarajevo", "Mostar", "Zagreb", "Rijeka"],
  RS: ["Beograd", "Novi Sad", "Niš", "Kragujevac", "Subotica", "Pančevo", "Šabac", "Kruševac", "Inđija"],
  ME: ["Budva", "Podgorica", "Tivat", "Kotor", "Herceg Novi", "Bar", "Ulcinj", "Nikšić", "Kolašin"],
  BA: ["Sarajevo", "Mostar", "Tuzla", "Zenica", "Ilidža", "Međugorje"],
  HR: ["Zagreb", "Rijeka", "Šibenik", "Bjelovar"],
};

export const COUNTRY_SEARCH_ALIASES: Record<CountryCode, string[]> = {
  RS: ["rs", "serbia", "srbija", "sırbistan", "sirbistan", "србија", "сербия"],
  ME: ["me", "montenegro", "crna gora", "karadağ", "karadag", "црна гора", "черногория"],
  BA: ["ba", "bih", "bosna", "bosnia", "hercegovina", "herzegovina", "bosna i hercegovina", "bosna-hersek", "bosna hersek", "босна", "босния"],
  HR: ["hr", "croatia", "hrvatska", "hırvatistan", "hirvatistan", "хрватска", "хорватия"],
};

const SUPABASE_PAGE_SIZE = 1000;

export function normalizeCountryCode(value?: string | null): CountryCode {
  const code = (value || "").trim().toUpperCase();
  if (code === "ME" || code === "BA" || code === "HR") return code;
  return "RS";
}

export function getMapsCountryName(code: CountryCode): string {
  switch (code) {
    case "ME":
      return "Montenegro";
    case "BA":
      return "Bosnia and Herzegovina";
    case "HR":
      return "Croatia";
    default:
      return "Serbia";
  }
}

export function parseCsvList(value?: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getAgencyPhoneItems(agency: CleanAgency): PhoneItem[] {
  if (Array.isArray(agency.phone_items) && agency.phone_items.length > 0) {
    return agency.phone_items
      .filter((p) => p && typeof p.phone === "string" && p.phone.trim())
      .map((p) => ({
        phone: p.phone.trim(),
        is_whatsapp: Boolean(p.is_whatsapp) || /\b(whatsapp|wa)\b/i.test(p.phone),
        is_viber: Boolean(p.is_viber) || /\bviber\b/i.test(p.phone),
      }));
  }
  return parseCsvList(agency.telefonlar).map((phone) => ({
    phone,
    is_whatsapp: /\b(whatsapp|wa)\b/i.test(phone),
    is_viber: /\bviber\b/i.test(phone),
  }));
}

export function extractDialablePhone(raw: string): string {
  const normalized = raw.replace(/\(\s*0\s*\)/g, "");
  const match = normalized.match(/\+?\d[\d\s\-/.()]{5,}/);
  const target = match ? match[0] : normalized;
  const hasPlus = target.trim().startsWith("+");
  const digits = target.replace(/\D/g, "");
  return digits ? (hasPlus ? `+${digits}` : digits) : "";
}

export function getWhatsAppHref(raw: string): string | null {
  const dialable = extractDialablePhone(raw).replace(/^\+/, "");
  return dialable.length >= 7 ? `https://wa.me/${dialable}` : null;
}

export function getViberHref(raw: string): string | null {
  const dialable = extractDialablePhone(raw);
  const digits = dialable.replace(/^\+/, "");
  return digits.length >= 7 ? `viber://chat?number=${encodeURIComponent(`+${digits}`)}` : null;
}

export function parsePhoneDisplay(raw: string): { number: string; note: string | null } {
  const withoutChannel = raw
    .replace(/\(\s*(whatsapp|whats\s*app|wa|viber)(\s*[,/&+]\s*(whatsapp|whats\s*app|wa|viber))*\s*\)/gi, "")
    .replace(/\b(whatsapp|whats\s*app|viber)\b\s*[:\-]?\s*/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  const phoneMatch = withoutChannel.match(/\+?\d[\d\s\-/.()]{5,}\d/);
  if (!phoneMatch) {
    return { number: withoutChannel || raw.trim(), note: null };
  }

  const number = phoneMatch[0].replace(/\s{2,}/g, " ").trim();
  const remainder = withoutChannel
    .replace(phoneMatch[0], " ")
    .replace(/[()]/g, " ")
    .replace(/^[\s,:;\-/]+|[\s,:;\-/]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  return {
    number,
    note: remainder.length > 0 ? remainder : null,
  };
}

export function parseWebsites(value?: string | null): string[] {
  return parseCsvList(value).filter((w) => w.includes(".") && !/\s/.test(w));
}

export function getPrimaryWebsiteHost(websites: string[]): string | null {
  const first = websites[0];
  if (!first) return null;
  const href = /^https?:\/\//i.test(first) ? first : "https://" + first;
  try {
    return new URL(href).hostname.replace(/^www\./i, "");
  } catch {
    return null;
  }
}

export function getAgencyFaviconUrl(websites: string[]): string | null {
  const host = getPrimaryWebsiteHost(websites);
  return host ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128` : null;
}

export function getAgencyInitials(name?: string | null): string {
  return (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

export function buildAgencySlug(agency: Pick<CleanAgency, "id" | "acente_adi">): string {
  const base = (agency.acente_adi || "agency")
    .toLowerCase()
    .replace(/đ/g, "dj")
    .replace(/[čć]/g, "c")
    .replace(/š/g, "s")
    .replace(/ž/g, "z")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return `${base || "agency"}-${agency.id}`;
}

export function parseAgencyIdFromSlug(slug: string): number | null {
  const clean = decodeURIComponent(slug || "").trim();
  const match = clean.match(/(?:^|-)(\d+)$/);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Hybrid SEO quality gate: index agencies that have at least one verified
 * contact channel or rich description; keep bare/empty records noindex,follow.
 */
export function isIndexableAgency(agency: CleanAgency): boolean {
  const hasPhone = getAgencyPhoneItems(agency).length > 0;
  const hasEmail = parseCsvList(agency.eposta_adresleri).length > 0;
  const hasWebsite = parseWebsites(agency.web_sitesi).length > 0;
  const hasNotes = Boolean((agency.notes || "").trim());
  return hasPhone || hasEmail || hasWebsite || hasNotes;
}

const ALLOWED_RICH_TAGS = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li", "h3", "h4", "a", "blockquote", "span",
]);

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function sanitizeRichNotes(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";

  const looksLikeHtml = /<\/?[a-z][\s\S]*>/i.test(trimmed);
  if (!looksLikeHtml) {
    return trimmed
      .split(/\n{2,}/)
      .map((para) => {
        const escaped = escapeHtmlText(para)
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\n/g, "<br/>");
        return `<p>${escaped}</p>`;
      })
      .join("");
  }

  const stripped = trimmed
    .replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed)[^>]*\/?>/gi, "");

  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return escapeHtmlText(stripped);
  }

  const doc = new DOMParser().parseFromString(stripped, "text/html");
  const cleanNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeHtmlText(node.textContent || "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const childrenHtml = Array.from(el.childNodes).map(cleanNode).join("");

    if (!ALLOWED_RICH_TAGS.has(tag)) return childrenHtml;
    if (tag === "br") return "<br/>";
    if (tag === "a") {
      const href = (el.getAttribute("href") || "").trim();
      const safeHref = /^(https?:\/\/|mailto:|tel:)/i.test(href) ? href : "";
      if (!safeHref) return childrenHtml;
      return `<a href="${escapeHtmlText(safeHref)}" target="_blank" rel="noopener noreferrer" class="text-[#1B5888] underline underline-offset-2 hover:text-[#12406A]">${childrenHtml}</a>`;
    }
    return `<${tag}>${childrenHtml}</${tag}>`;
  };

  return Array.from(doc.body.childNodes).map(cleanNode).join("");
}

export function getCompletenessScore(agency: CleanAgency): number {
  const hasWebsite = parseWebsites(agency.web_sitesi).length > 0;
  const hasEmail = parseCsvList(agency.eposta_adresleri).length > 0;
  const hasPhone =
    (Array.isArray(agency.phone_items) && agency.phone_items.length > 0) ||
    parseCsvList(agency.telefonlar).length > 0;
  const hasAddress = Boolean((agency.adres || "").trim());

  let score = 0;
  if (agency.uses_stanomer === true) score += 1000;
  if (agency.is_partner === true) score += 500;
  if (agency.notes && agency.notes.trim()) score += 60;
  if (agency.logo_url && agency.logo_url.trim()) score += 30;
  if (hasWebsite && hasEmail) score += 40;
  if (hasWebsite) score += 20;
  if (hasEmail) score += 15;
  if (hasPhone) score += 5;
  if (hasAddress) score += 2;
  return score;
}

const DIRECTORY_SELECT_VARIANTS = [
  "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer, logo_url, notes, country, phone_items, branches, supported_languages",
  "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer, logo_url, notes, country, phone_items, branches",
  "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer, logo_url, notes, country, phone_items",
  "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer, logo_url, notes, country",
  "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer, logo_url, notes",
  "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer",
];

function isMissingDirectoryColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42703" ||
    /supported_languages|branches|phone_items|country|logo_url|notes/i.test(error.message || "")
  );
}

const KNOWN_LANGUAGE_CODES = new Set([
  "SR",
  "EN",
  "RU",
  "TR",
  "DE",
  "FR",
  "IT",
  "ES",
  "ZH",
  "HU",
  "HR",
  "BS",
]);

export const AVAILABLE_AGENCY_LANGUAGES: string[] = Array.from(KNOWN_LANGUAGE_CODES);

export const LANGUAGE_SEARCH_ALIASES: Record<string, string[]> = {
  SR: ["sr", "srpski", "serbian", "sirpca", "sırpça", "српски", "сербский"],
  EN: ["en", "eng", "english", "engleski", "ingilizce", "енглески", "английский"],
  RU: ["ru", "rus", "russian", "ruski", "rusca", "rusça", "руски", "русский"],
  TR: ["tr", "tur", "turkish", "turski", "turkce", "türkçe", "турски", "турецкий"],
  DE: ["de", "ger", "german", "nemacki", "nemački", "almanca", "немачки", "немецкий", "deutsch"],
  FR: ["fr", "french", "francuski", "fransizca", "fransızca", "французский"],
  IT: ["it", "italian", "italijanski", "italyanca", "итальянский"],
  ES: ["es", "spanish", "spanski", "španski", "ispanyolca", "ispanyolca", "испанский"],
  ZH: ["zh", "cn", "chinese", "kineski", "cince", "çince", "китайский"],
  HU: ["hu", "hungarian", "madjarski", "mađarski", "macarca", "венгерский"],
  HR: ["hr", "croatian", "hrvatski", "hirvatca", "hırvatça", "хорватский"],
  BS: ["bs", "bosnian", "bosanski", "bosnakca", "boşnakça", "боснийский"],
};

export function normalizeAgencyLanguageCode(raw?: string | null): string {
  const clean = (raw || "").trim().toUpperCase().replace(/[^A-Z]/g, "");
  if (!clean) return "";
  if (clean === "SRLAT" || clean === "SRCYR" || clean === "SRP") return "SR";
  if (clean === "ENG") return "EN";
  if (clean === "RUS") return "RU";
  if (clean === "TUR") return "TR";
  if (clean === "DEU" || clean === "GER") return "DE";
  if (clean === "CN" || clean === "ZHO") return "ZH";
  return clean;
}

/**
 * Returns deduplicated normalized language codes (e.g. ["SR", "EN"]) supported by an agency.
 */
export function getAgencyLanguages(agency: CleanAgency): string[] {
  if (!Array.isArray(agency.supported_languages) || agency.supported_languages.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of agency.supported_languages) {
    const code = normalizeAgencyLanguageCode(raw);
    if (code && !seen.has(code)) {
      seen.add(code);
      out.push(code);
    }
  }
  return out;
}

/**
 * Returns pre-selected language codes for an agency in profile update requests:
 * uses existing supported_languages if present, otherwise defaults by agency country.
 */
export function getDefaultLanguagesForAgency(agency: CleanAgency): string[] {
  const existing = getAgencyLanguages(agency);
  if (existing.length > 0) return existing;

  const country = normalizeCountryCode(agency.country);
  switch (country) {
    case "HR":
      return ["HR"];
    case "BA":
      return ["BS"];
    case "ME":
    case "RS":
    default:
      return ["SR"];
  }
}

/**
 * Returns localized display name for an agency language code via i18n keys.
 */
export function getAgencyLanguageLabel(code: string, t: (key: string) => string): string {
  const norm = normalizeAgencyLanguageCode(code);
  if (KNOWN_LANGUAGE_CODES.has(norm)) {
    const translated = t(`dir_lang_${norm}`);
    if (translated && translated !== `dir_lang_${norm}`) return translated;
  }
  return norm || code;
}

/**
 * Returns sorted structural branches when defined on the agency record.
 */
export function getAgencyBranches(agency: CleanAgency): AgencyBranch[] {
  if (!Array.isArray(agency.branches) || agency.branches.length === 0) return [];
  return agency.branches
    .filter((b) => b && typeof b.city === "string" && b.city.trim().length > 0)
    .slice()
    .sort((a, b) => {
      if (Boolean(a.is_hq) !== Boolean(b.is_hq)) return a.is_hq ? -1 : 1;
      return (a.display_order || 0) - (b.display_order || 0);
    });
}

/**
 * Combines HQ city and branch cities (deduplicated case-insensitively) for city filtering.
 */
export function getAgencyAllCities(agency: CleanAgency): string[] {
  const seen = new Set<string>();
  const cities: string[] = [];
  const candidates = [agency.sehir, ...getAgencyBranches(agency).map((b) => b.city)];
  for (const raw of candidates) {
    const clean = (raw || "").trim().replace(/\s+/g, " ");
    if (!clean) continue;
    const key = clean.toLocaleLowerCase("sr-Latn");
    if (!seen.has(key)) {
      seen.add(key);
      cities.push(clean);
    }
  }
  return cities;
}

/**
 * Groups large email lists into primary/branch official contacts vs. individual agent emails.
 */
export function splitAgencyEmails(
  emails: string[],
  agency: CleanAgency
): { officialEmails: string[]; teamEmails: string[] } {
  if (emails.length <= 6) {
    return { officialEmails: emails, teamEmails: [] };
  }

  const branchEmailSet = new Set(
    getAgencyBranches(agency)
      .map((b) => (b.email || "").trim().toLowerCase())
      .filter(Boolean)
  );
  const cityTokens = getAgencyAllCities(agency).map((c) =>
    c
      .toLowerCase()
      .replace(/đ/g, "dj")
      .replace(/[čć]/g, "c")
      .replace(/š/g, "s")
      .replace(/ž/g, "z")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
  );

  const ROLE_PREFIX =
    /^(info|office|kontakt|contact|prodaja|izdavanje|zakup|recep|admin|marketing|support|podrska|agencija|nekretnine|centar|centrala|sales|rent)([._+-]|$)/i;

  const officialEmails: string[] = [];
  const teamEmails: string[] = [];

  for (const email of emails) {
    const lower = email.trim().toLowerCase();
    const localPart = lower.split("@")[0] || "";
    const isBranchMail = branchEmailSet.has(lower);
    const isRoleMail = ROLE_PREFIX.test(localPart) || localPart.includes(".nekretnine");
    const isCityOfficeMail = cityTokens.some(
      (city) => city.length >= 3 && localPart.includes(city)
    );

    if (isBranchMail || isRoleMail || isCityOfficeMail) {
      officialEmails.push(email);
    } else {
      teamEmails.push(email);
    }
  }

  if (officialEmails.length === 0) {
    return { officialEmails: emails, teamEmails: [] };
  }
  return { officialEmails, teamEmails };
}

async function fetchAllCleanAgencies(
  client: typeof supabase
): Promise<{ rows: CleanAgency[]; error: any }> {
  const runPaged = async (selectCols: string) => {
    const rows: CleanAgency[] = [];
    let totalCount: number | null = null;
    let from = 0;

    while (true) {
      const to = from + SUPABASE_PAGE_SIZE - 1;
      const { data, count, error } = await client
        .from("view_clean_agencies")
        .select(selectCols, { count: "exact" })
        .order("id", { ascending: true })
        .range(from, to);

      if (error) return { rows, error };
      if (typeof count === "number") totalCount = count;

      const chunk = (data || []) as unknown as CleanAgency[];
      rows.push(...chunk);

      if (chunk.length < SUPABASE_PAGE_SIZE || (totalCount !== null && rows.length >= totalCount)) {
        break;
      }
      from += SUPABASE_PAGE_SIZE;
    }

    return { rows, error: null };
  };

  for (const cols of DIRECTORY_SELECT_VARIANTS) {
    const res = await runPaged(cols);
    if (!res.error) return res;
    if (!isMissingDirectoryColumnError(res.error)) {
      return res;
    }
  }
  return { rows: [], error: null };
}

function normalizeNameKey(value?: string | null): string {
  return (value || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("sr-Latn");
}

async function fetchProfileLogoMap(client: typeof supabase): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  try {
    const { data, error } = await client
      .from("profiles")
      .select("company_name, logo_url")
      .not("company_name", "is", null)
      .not("logo_url", "is", null);

    if (error || !Array.isArray(data)) return map;
    for (const row of data as { company_name?: string | null; logo_url?: string | null }[]) {
      const key = normalizeNameKey(row.company_name);
      const url = (row.logo_url || "").trim();
      if (key && url && !map.has(key)) {
        map.set(key, url);
      }
    }
  } catch {
    // Best-effort logo enrichment from profiles; never block directory load
  }
  return map;
}

function resolveProfileLogo(agency: CleanAgency, logoMap: Map<string, string>): string | null {
  if (agency.logo_url && agency.logo_url.trim()) return agency.logo_url.trim();
  return (
    logoMap.get(normalizeNameKey(agency.acente_adi)) ||
    logoMap.get(normalizeNameKey(agency.resmi_tam_unvan)) ||
    null
  );
}

let buildTimeDirectoryPromise: Promise<CleanAgency[]> | null = null;

/**
 * Loads and pre-sorts all public directory agencies (server or client).
 * Falls back to read-only prodPublicClient if local/dev DB has 0 directory rows.
 */
export async function loadDirectoryAgencies(): Promise<CleanAgency[]> {
  if (
    typeof window === "undefined" &&
    process.env.NEXT_PHASE === "phase-production-build" &&
    buildTimeDirectoryPromise
  ) {
    return buildTimeDirectoryPromise;
  }

  const runLoad = async (): Promise<CleanAgency[]> => {
    try {
      let activeClient = supabase;
      let { rows, error } = await fetchAllCleanAgencies(supabase);

      if (error || rows.length === 0) {
        const prodRes = await fetchAllCleanAgencies(prodPublicClient);
        if (!prodRes.error && prodRes.rows.length > 0) {
          rows = prodRes.rows;
          activeClient = prodPublicClient;
        }
      }

      const profileLogos = await fetchProfileLogoMap(activeClient);

      const normalized = rows.map((a) => ({
        ...a,
        country: normalizeCountryCode(a.country),
        logo_url: resolveProfileLogo(a, profileLogos),
      }));

      // Pre-sort once on load so client filtering never re-sorts 1800+ rows on every keystroke
      normalized.sort((a, b) => {
        const scoreDiff = getCompletenessScore(b) - getCompletenessScore(a);
        if (scoreDiff !== 0) return scoreDiff;
        return a.id - b.id;
      });

      return normalized;
    } catch (err) {
      console.error("[Directory] Failed to load agencies:", err);
      return [];
    }
  };

  if (typeof window === "undefined" && process.env.NEXT_PHASE === "phase-production-build") {
    buildTimeDirectoryPromise = runLoad();
    return buildTimeDirectoryPromise;
  }

  return runLoad();
}

async function fetchSingleCleanAgency(
  client: typeof supabase,
  id: number
): Promise<CleanAgency | null> {
  for (const cols of DIRECTORY_SELECT_VARIANTS) {
    const { data, error } = await client
      .from("view_clean_agencies")
      .select(cols)
      .eq("id", id)
      .maybeSingle();

    if (!error) {
      if (!data) return null;
      const row = data as unknown as CleanAgency;
      return { ...row, country: normalizeCountryCode(row.country) };
    }
    if (!isMissingDirectoryColumnError(error)) {
      return null;
    }
  }
  return null;
}

/**
 * Fast single-row lookup for on-demand ISR / static profile pages (/real-estate-agencies/[slug]).
 */
export async function loadAgencyById(id: number): Promise<CleanAgency | null> {
  try {
    if (typeof window === "undefined" && process.env.NEXT_PHASE === "phase-production-build") {
      const cachedAll = await loadDirectoryAgencies();
      const match = cachedAll.find((a) => a.id === id);
      if (match) return match;
    }

    let activeClient = supabase;
    let agency = await fetchSingleCleanAgency(supabase, id);
    if (!agency) {
      agency = await fetchSingleCleanAgency(prodPublicClient, id);
      activeClient = prodPublicClient;
    }
    if (!agency) return null;

    if (!agency.logo_url || !agency.logo_url.trim()) {
      const profileLogos = await fetchProfileLogoMap(activeClient);
      const fallbackLogo = resolveProfileLogo(agency, profileLogos);
      if (fallbackLogo) {
        agency = { ...agency, logo_url: fallbackLogo };
      }
    }
    return agency;
  } catch (err) {
    console.error("[Directory] Failed to load agency by id:", id, err);
    return null;
  }
}
