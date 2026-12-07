"use client";

import React, { useState, useEffect, useMemo, useRef, useDeferredValue } from "react";
import Link from "next/link";
import {
  Building2,
  Search,
  MapPin,
  Phone,
  Mail,
  Globe,
  CheckCircle2,
  ArrowUpRight,
  ChevronDown,
  X,
  RefreshCw,
  ArrowRight,
  Award,
  Zap,
  Play,
  SlidersHorizontal,
  Languages,
} from "lucide-react";
import { useLanguage } from "../../components/LanguageProvider";
import {
  CleanAgency,
  CountryCode,
  PhoneItem,
  POPULAR_CITIES_BY_COUNTRY,
  COUNTRY_SEARCH_ALIASES,
  LANGUAGE_SEARCH_ALIASES,
  normalizeCountryCode,
  normalizeAgencyLanguageCode,
  getAgencyPhoneItems,
  parseCsvList,
  parseWebsites,
  getPrimaryWebsiteHost,
  getAgencyFaviconUrl,
  getAgencyInitials,
  getAgencyBranches,
  getAgencyAllCities,
  getAgencyLanguages,
  getAgencyLanguageLabel,
  buildAgencySlug,
  loadDirectoryAgencies,
} from "./directoryUtils";
import {
  AgencyShowcase,
  ContactModal,
  ContactModalState,
  ProfileRequestModal,
} from "./AgencyShowcaseAndModals";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

function syncCardTitleTooltip(cardEl: HTMLElement, show: boolean) {
  if (!show) {
    delete cardEl.dataset.showFullTitle;
    return;
  }
  const titleEl = cardEl.querySelector<HTMLElement>("[data-agency-title]");
  if (titleEl && titleEl.scrollWidth > titleEl.clientWidth + 1) {
    cardEl.dataset.showFullTitle = "true";
  } else {
    delete cardEl.dataset.showFullTitle;
  }
}

interface DirectoryClientProps {
  initialAgencies: CleanAgency[];
}

export function DirectoryClient({ initialAgencies }: DirectoryClientProps) {
  const { lang, t } = useLanguage();

  const [agencies, setAgencies] = useState<CleanAgency[]>(initialAgencies);
  const [loading, setLoading] = useState<boolean>(initialAgencies.length === 0);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const deferredQuery = useDeferredValue(searchQuery);
  const [selectedCountry, setSelectedCountry] = useState<"" | CountryCode>("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("");
  const [selectedAgencyId, setSelectedAgencyId] = useState<number | null>(null);
  const [partnerOnly, setPartnerOnly] = useState<boolean>(false);
  const [stanomerOnly, setStanomerOnly] = useState<boolean>(false);
  const [displayCount, setDisplayCount] = useState<number>(24);
  const urlSyncedRef = useRef<boolean>(false);
  const filterBarRef = useRef<HTMLDivElement | null>(null);
  const [filterBarPassed, setFilterBarPassed] = useState<boolean>(false);

  const [modal, setModal] = useState<ContactModalState>({
    isOpen: false,
    type: "phone",
    agencyName: "",
    items: [],
  });
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [previewAgency, setPreviewAgency] = useState<CleanAgency | null>(null);
  const [requestAgency, setRequestAgency] = useState<CleanAgency | null>(null);
  const [reqToast, setReqToast] = useState<string | null>(null);

  // Always hydrate / background-refresh from live Supabase so updates (removed/edited agencies)
  // reflect immediately even when served from static HTML exports
  useEffect(() => {
    let active = true;
    (async () => {
      if (initialAgencies.length === 0) setLoading(true);
      const rows = await loadDirectoryAgencies();
      if (!active) return;
      if (rows.length > 0) {
        setAgencies(rows);
        setError(null);
      } else if (initialAgencies.length === 0) {
        setError(t("dir_loadError"));
      }
      if (initialAgencies.length === 0) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [initialAgencies.length, t]);

  // Hydrate filters from URL query params (?id=, ?q=, ?country=, ?city=, ?partner=1, ?stanomer=1)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    const qParam = params.get("q");
    const countryParam = (params.get("country") || "").trim().toUpperCase();
    const cityParam = params.get("city");
    const serviceLangParam = normalizeAgencyLanguageCode(params.get("service_lang"));
    const partnerParam = params.get("partner");
    const stanomerParam = params.get("stanomer");

    if (idParam && /^\d+$/.test(idParam.trim())) {
      setSelectedAgencyId(Number(idParam.trim()));
    }
    if (qParam) setSearchQuery(qParam);
    if (countryParam === "RS" || countryParam === "ME" || countryParam === "BA" || countryParam === "HR") {
      setSelectedCountry(countryParam);
    }
    if (cityParam) setSelectedCity(cityParam);
    if (serviceLangParam) setSelectedLanguage(serviceLangParam);
    if (partnerParam === "1" || partnerParam === "true") setPartnerOnly(true);
    if (stanomerParam === "1" || stanomerParam === "true") setStanomerOnly(true);
    urlSyncedRef.current = true;
  }, []);

  // Keep URL synced with active filters
  useEffect(() => {
    if (!urlSyncedRef.current || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (selectedAgencyId !== null) params.set("id", String(selectedAgencyId));
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedCountry) params.set("country", selectedCountry);
    if (selectedCity) params.set("city", selectedCity);
    if (selectedLanguage) params.set("service_lang", selectedLanguage);
    if (partnerOnly) params.set("partner", "1");
    if (stanomerOnly) params.set("stanomer", "1");
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}`;
    if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [selectedAgencyId, searchQuery, selectedCountry, selectedCity, selectedLanguage, partnerOnly, stanomerOnly]);

  // Track when the full filter bar has scrolled past the 80px navbar
  useEffect(() => {
    const el = filterBarRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setFilterBarPassed(!entry.isIntersecting && entry.boundingClientRect.top < 80);
      },
      { rootMargin: "-80px 0px 0px 0px", threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Close open modals on ESC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (requestAgency) setRequestAgency(null);
      else if (modal.isOpen) setModal((m) => ({ ...m, isOpen: false }));
      else if (previewAgency) setPreviewAgency(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [requestAgency, modal.isOpen, previewAgency]);

  // Agencies are already pre-sorted on load; filtering is pure O(N) with zero re-sorting
  const filteredAgencies = useMemo(() => {
    const q = deferredQuery.toLowerCase().trim();
    const normSelectedCity = selectedCity
      ? selectedCity.trim().replace(/\s+/g, " ").toLocaleLowerCase("sr-Latn")
      : "";

    return agencies.filter((item) => {
      if (selectedAgencyId !== null && item.id !== selectedAgencyId) return false;

      const itemCountry = normalizeCountryCode(item.country);
      if (selectedCountry && itemCountry !== selectedCountry) return false;

      if (q) {
        const branches = getAgencyBranches(item);
        const langs = getAgencyLanguages(item);
        const matchName = (item.acente_adi || "").toLowerCase().includes(q);
        const matchLongName = (item.resmi_tam_unvan || "").toLowerCase().includes(q);
        const matchCity = (item.sehir || "").toLowerCase().includes(q);
        const matchAddress = (item.adres || "").toLowerCase().includes(q);
        const matchBranch = branches.some(
          (b) =>
            (b.city || "").toLowerCase().includes(q) ||
            (b.address || "").toLowerCase().includes(q) ||
            (b.label || "").toLowerCase().includes(q)
        );
        const matchLanguage = langs.some((code) => {
          const aliases = LANGUAGE_SEARCH_ALIASES[code] || [code.toLowerCase()];
          const label = getAgencyLanguageLabel(code, t).toLowerCase();
          return label.includes(q) || aliases.some((alias) => alias.includes(q));
        });
        const matchCountry = COUNTRY_SEARCH_ALIASES[itemCountry].some((alias) => alias.includes(q));
        if (
          !matchName &&
          !matchLongName &&
          !matchCity &&
          !matchAddress &&
          !matchBranch &&
          !matchLanguage &&
          !matchCountry
        ) {
          return false;
        }
      }

      if (normSelectedCity) {
        const matchesCity = getAgencyAllCities(item).some(
          (city) => city.toLocaleLowerCase("sr-Latn") === normSelectedCity
        );
        if (!matchesCity) return false;
      }

      if (selectedLanguage) {
        const langs = getAgencyLanguages(item);
        if (!langs.includes(selectedLanguage)) return false;
      }

      if (partnerOnly && item.is_partner !== true) return false;
      if (stanomerOnly && item.uses_stanomer !== true) return false;

      return true;
    });
  }, [agencies, selectedAgencyId, selectedCountry, deferredQuery, selectedCity, selectedLanguage, partnerOnly, stanomerOnly, t]);

  const countryCounts = useMemo(() => {
    const counts: Record<CountryCode, number> = { RS: 0, ME: 0, BA: 0, HR: 0 };
    agencies.forEach((a) => {
      counts[normalizeCountryCode(a.country)] += 1;
    });
    return { all: agencies.length, ...counts };
  }, [agencies]);

  const citiesList = useMemo(() => {
    const byKey = new Map<string, string>();
    const isMixedCase = (s: string) =>
      s !== s.toLocaleUpperCase("sr-Latn") && s !== s.toLocaleLowerCase("sr-Latn");
    const toTitleCase = (s: string) =>
      s
        .toLocaleLowerCase("sr-Latn")
        .replace(/(^|[\s-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase("sr-Latn"));

    agencies.forEach((a) => {
      if (selectedCountry && normalizeCountryCode(a.country) !== selectedCountry) return;
      for (const raw of getAgencyAllCities(a)) {
        const key = raw.toLocaleLowerCase("sr-Latn");
        const existing = byKey.get(key);
        if (!existing) {
          byKey.set(key, isMixedCase(raw) ? raw : toTitleCase(raw));
        } else if (!isMixedCase(existing) && isMixedCase(raw)) {
          byKey.set(key, raw);
        }
      }
    });
    return Array.from(byKey.values()).sort((a, b) => a.localeCompare(b, "sr-Latn"));
  }, [agencies, selectedCountry]);

  const availableLanguages = useMemo(() => {
    const set = new Set<string>();
    agencies.forEach((a) => {
      if (selectedCountry && normalizeCountryCode(a.country) !== selectedCountry) return;
      getAgencyLanguages(a).forEach((code) => set.add(code));
    });
    return Array.from(set).sort((a, b) =>
      getAgencyLanguageLabel(a, t).localeCompare(getAgencyLanguageLabel(b, t), "sr-Latn")
    );
  }, [agencies, selectedCountry, t]);

  const popularCities = POPULAR_CITIES_BY_COUNTRY[selectedCountry];

  const handleSelectCountry = (nextCountry: "" | CountryCode) => {
    setSelectedCountry(nextCountry);
    if (selectedCity) {
      const normSel = selectedCity.trim().replace(/\s+/g, " ").toLocaleLowerCase("sr-Latn");
      const stillExists = agencies.some(
        (a) =>
          (!nextCountry || normalizeCountryCode(a.country) === nextCountry) &&
          getAgencyAllCities(a).some((c) => c.toLocaleLowerCase("sr-Latn") === normSel)
      );
      if (!stillExists) setSelectedCity("");
    }
    setDisplayCount(24);
  };

  const getCountryLabel = (code?: string | null) => {
    switch (normalizeCountryCode(code)) {
      case "ME":
        return t("dir_countryME");
      case "BA":
        return t("dir_countryBA");
      case "HR":
        return t("dir_countryHR");
      default:
        return t("dir_countryRS");
    }
  };

  const resetFilters = () => {
    setSelectedAgencyId(null);
    setSearchQuery("");
    setSelectedCountry("");
    setSelectedCity("");
    setSelectedLanguage("");
    setPartnerOnly(false);
    setStanomerOnly(false);
    setDisplayCount(24);
  };

  const handleCopy = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedItem(val);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const openPhoneModal = (agencyName: string, phoneItems: PhoneItem[]) => {
    setModal({
      isOpen: true,
      type: "phone",
      agencyName,
      items: phoneItems.map((p) => p.phone),
      phoneItems,
    });
  };

  const openEmailModal = (agencyName: string, emails: string[]) => {
    setModal({
      isOpen: true,
      type: "email",
      agencyName,
      items: emails,
    });
  };

  const showToast = (msg: string) => {
    setReqToast(msg);
    setTimeout(() => setReqToast(null), 5000);
  };

  const hasActiveFilters =
    selectedAgencyId !== null ||
    Boolean(searchQuery) ||
    Boolean(selectedCountry) ||
    Boolean(selectedCity) ||
    Boolean(selectedLanguage) ||
    partnerOnly ||
    stanomerOnly;

  const visibleAgencies = filteredAgencies.slice(0, displayCount);

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1A1A1A] flex flex-col font-sans selection:bg-[#1B5888] selection:text-white">
      {/* ===================================================================== */}
      {/* EDITORIAL INSTITUTIONAL HEADER (Warm Stanomer Surface — Above-the-fold) */}
      {/* ===================================================================== */}
      <header className="pt-24 pb-7 sm:pt-28 sm:pb-8 bg-white border-b border-[#E5E3DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#1B5888]">{t("dir_badge")}</p>
              <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#1A1A1A] leading-[1.15]">
                {t("dir_title")}
              </h1>
              <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed max-w-xl">
                {t("dir_subtitle")}
              </p>
            </div>

            {/* Verified Registry Metrics */}
            <div className="flex items-center gap-6 sm:gap-8 pt-2 lg:pt-0 lg:border-l lg:border-[#E5E3DF] lg:pl-8 shrink-0">
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tabular-nums leading-none">
                  {loading ? "—" : countryCounts.all.toLocaleString("en-US")}
                </p>
                <p className="text-xs text-[#575551] mt-1">{t("dir_stats_verified")}</p>
              </div>
              <div className="h-9 w-px bg-[#E5E3DF]" aria-hidden="true" />
              <div>
                <p className="font-mono text-sm font-semibold text-[#1B5888] tabular-nums leading-tight">
                  RS · ME · BA · HR
                </p>
                <p className="text-xs text-[#575551] mt-1">{t("dir_stats_countries")}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* FULL FILTER CONTROL BAR (Scrolls away naturally)                      */}
      {/* ===================================================================== */}
      <div ref={filterBarRef} className="bg-[#F8F7F5] border-b border-[#E5E3DF] scroll-mt-[80px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-3">
          {/* Row 1: Search + Country Pills */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  if (selectedAgencyId !== null) setSelectedAgencyId(null);
                  setSearchQuery(e.target.value);
                }}
                placeholder={t("dir_searchPlaceholder")}
                aria-label={t("dir_searchPlaceholder")}
                className="w-full min-h-[44px] bg-white border border-[#E5E3DF] hover:border-[#CFCBC4] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/20 focus:outline-none rounded-[10px] pl-10 pr-10 py-2.5 text-sm text-[#1A1A1A] placeholder-[#575551] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={t("dir_clearFilters")}
                  className={`w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#575551] hover:text-[#1A1A1A] hover:bg-[#F1EFEA] absolute right-1.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer ${focusRing}`}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Country Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 scrollbar-none">
              <button
                type="button"
                onClick={() => handleSelectCountry("")}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${focusRing} ${
                  selectedCountry === ""
                    ? "bg-[#1A1A1A] border-[#1A1A1A] text-white"
                    : "bg-white border-[#E5E3DF] text-[#4A4A4A] hover:bg-[#F1EFEA] hover:text-[#1A1A1A]"
                }`}
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("dir_allCountries")}</span>
                {!loading && (
                  <span
                    className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                      selectedCountry === "" ? "bg-white/15 text-white" : "bg-[#F1EFEA] text-[#575551]"
                    }`}
                  >
                    {countryCounts.all}
                  </span>
                )}
              </button>

              {(
                [
                  { code: "RS" as const, flag: "🇷🇸", label: t("dir_countryRS") },
                  { code: "ME" as const, flag: "🇲🇪", label: t("dir_countryME") },
                  { code: "BA" as const, flag: "🇧🇦", label: t("dir_countryBA") },
                  { code: "HR" as const, flag: "🇭🇷", label: t("dir_countryHR") },
                ]
              ).map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleSelectCountry(c.code)}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${focusRing} ${
                    selectedCountry === c.code
                      ? "bg-[#1B5888] border-[#1B5888] text-white"
                      : "bg-white border-[#E5E3DF] text-[#4A4A4A] hover:bg-[#F1EFEA] hover:text-[#1A1A1A]"
                  }`}
                >
                  <span aria-hidden="true">{c.flag}</span>
                  <span>{c.label}</span>
                  {!loading && (
                    <span
                      className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                        selectedCountry === c.code ? "bg-white/15 text-white" : "bg-[#F1EFEA] text-[#575551]"
                      }`}
                    >
                      {countryCounts[c.code]}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: City Select + Quality Toggles + Popular Cities */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-48 sm:w-52">
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setDisplayCount(24);
                  }}
                  aria-label={t("dir_allCities")}
                  className="w-full min-h-[38px] appearance-none bg-white border border-[#E5E3DF] hover:border-[#CFCBC4] text-[#1A1A1A] rounded-[9px] py-1.5 pl-9 pr-8 font-medium text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5888] transition-colors cursor-pointer"
                >
                  <option value="">{t("dir_allCities")}</option>
                  {citiesList.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <MapPin
                  className="w-3.5 h-3.5 text-[#575551] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <ChevronDown
                  className="w-3.5 h-3.5 text-[#575551] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>

              {availableLanguages.length > 0 && (
                <div className="relative w-44 sm:w-48">
                  <select
                    value={selectedLanguage}
                    onChange={(e) => {
                      setSelectedLanguage(e.target.value);
                      setDisplayCount(24);
                    }}
                    aria-label={t("dir_allLanguages")}
                    className="w-full min-h-[38px] appearance-none bg-white border border-[#E5E3DF] hover:border-[#CFCBC4] text-[#1A1A1A] rounded-[9px] py-1.5 pl-9 pr-8 font-medium text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5888] transition-colors cursor-pointer"
                  >
                    <option value="">{t("dir_allLanguages")}</option>
                    {availableLanguages.map((code) => (
                      <option key={code} value={code}>
                        {getAgencyLanguageLabel(code, t)}
                      </option>
                    ))}
                  </select>
                  <Languages
                    className="w-3.5 h-3.5 text-[#575551] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <ChevronDown
                    className="w-3.5 h-3.5 text-[#575551] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              )}

              <label
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] text-xs font-medium border cursor-pointer transition-colors select-none ${
                  stanomerOnly
                    ? "bg-[#FBF1DC] border-[#E0A63A] text-[#8A5206]"
                    : "bg-white border-[#E5E3DF] text-[#4A4A4A] hover:bg-[#F1EFEA]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={stanomerOnly}
                  onChange={(e) => setStanomerOnly(e.target.checked)}
                  className="rounded border-[#CFCBC4] accent-[#8A5206]"
                />
                <Zap
                  className={`w-3.5 h-3.5 ${stanomerOnly ? "text-[#8A5206] fill-[#E0A63A]" : "text-[#575551]"}`}
                  aria-hidden="true"
                />
                <span>{t("dir_filterStanomer")}</span>
              </label>

              <label
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] text-xs font-medium border cursor-pointer transition-colors select-none ${
                  partnerOnly
                    ? "bg-[#1A1A1A] border-[#1A1A1A] text-white"
                    : "bg-white border-[#E5E3DF] text-[#4A4A4A] hover:bg-[#F1EFEA]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={partnerOnly}
                  onChange={(e) => setPartnerOnly(e.target.checked)}
                  className="rounded border-[#CFCBC4] accent-[#1A1A1A]"
                />
                <Award
                  className={`w-3.5 h-3.5 ${partnerOnly ? "text-[#E0A63A]" : "text-[#575551]"}`}
                  aria-hidden="true"
                />
                <span>{t("dir_filterPartner")}</span>
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className={`min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[9px] text-xs font-medium text-[#575551] hover:text-[#1A1A1A] hover:bg-[#E5E3DF]/60 transition-colors cursor-pointer ${focusRing}`}
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t("dir_clearFilters")}</span>
                </button>
              )}
            </div>

            {/* Popular City Shortcuts */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full">
              <span className="text-xs text-[#575551] shrink-0 mr-0.5">{t("dir_popularLabel")}</span>
              {popularCities.slice(0, 6).map((city) => {
                const isActive =
                  selectedCity.toLocaleLowerCase("sr-Latn") === city.toLocaleLowerCase("sr-Latn");
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      setSelectedCity(isActive ? "" : city);
                      setDisplayCount(24);
                    }}
                    className={`min-h-[32px] text-xs font-medium px-2.5 py-1 rounded-lg border transition-colors shrink-0 cursor-pointer ${focusRing} ${
                      isActive
                        ? "bg-[#1B5888] border-[#1B5888] text-white"
                        : "bg-white border-[#E5E3DF] text-[#4A4A4A] hover:bg-[#F1EFEA] hover:text-[#1A1A1A]"
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* COMPACT STICKY ACTIVE-FILTER SUMMARY BAR (only when scrolled & active)*/}
      {/* ===================================================================== */}
      {filterBarPassed && hasActiveFilters && (
        <div
          role="region"
          aria-label={t("dir_filters_btn")}
          className="fixed top-[80px] left-0 right-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5E3DF] shadow-[0_2px_8px_rgba(26,26,26,0.06)]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none min-w-0">
              {searchQuery.trim() && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-[#F1EFEA] border border-[#E5E3DF] text-xs font-medium text-[#1A1A1A] shrink-0">
                  <Search className="w-3 h-3 text-[#575551]" aria-hidden="true" />
                  <span className="max-w-[140px] truncate">{searchQuery.trim()}</span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label={t("dir_close")}
                    className={`w-5 h-5 inline-flex items-center justify-center rounded-full text-[#575551] hover:text-[#1A1A1A] hover:bg-[#E5E3DF] transition-colors cursor-pointer ${focusRing}`}
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              )}

              {selectedCountry && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-[#E5EEF6] border border-[#1B5888]/25 text-xs font-semibold text-[#12406A] shrink-0">
                  <span>{getCountryLabel(selectedCountry)}</span>
                  <button
                    type="button"
                    onClick={() => handleSelectCountry("")}
                    aria-label={t("dir_close")}
                    className={`w-5 h-5 inline-flex items-center justify-center rounded-full text-[#12406A] hover:bg-[#1B5888]/15 transition-colors cursor-pointer ${focusRing}`}
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              )}

              {selectedCity && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-[#E5EEF6] border border-[#1B5888]/25 text-xs font-semibold text-[#12406A] shrink-0">
                  <MapPin className="w-3 h-3 text-[#1B5888]" aria-hidden="true" />
                  <span>{selectedCity}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedCity("")}
                    aria-label={t("dir_close")}
                    className={`w-5 h-5 inline-flex items-center justify-center rounded-full text-[#12406A] hover:bg-[#1B5888]/15 transition-colors cursor-pointer ${focusRing}`}
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              )}

              {selectedLanguage && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-[#E5EEF6] border border-[#1B5888]/25 text-xs font-semibold text-[#12406A] shrink-0">
                  <Languages className="w-3 h-3 text-[#1B5888]" aria-hidden="true" />
                  <span>{getAgencyLanguageLabel(selectedLanguage, t)}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedLanguage("")}
                    aria-label={t("dir_close")}
                    className={`w-5 h-5 inline-flex items-center justify-center rounded-full text-[#12406A] hover:bg-[#1B5888]/15 transition-colors cursor-pointer ${focusRing}`}
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              )}

              {stanomerOnly && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-[#FBF1DC] border border-[#E0A63A] text-xs font-medium text-[#8A5206] shrink-0">
                  <Zap className="w-3 h-3 fill-[#E0A63A] text-[#8A5206]" aria-hidden="true" />
                  <span>{t("dir_filterStanomer")}</span>
                  <button
                    type="button"
                    onClick={() => setStanomerOnly(false)}
                    aria-label={t("dir_close")}
                    className={`w-5 h-5 inline-flex items-center justify-center rounded-full text-[#8A5206] hover:bg-[#E0A63A]/20 transition-colors cursor-pointer ${focusRing}`}
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              )}

              {partnerOnly && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-[#1A1A1A] text-xs font-medium text-white shrink-0">
                  <Award className="w-3 h-3 text-[#E0A63A]" aria-hidden="true" />
                  <span>{t("dir_filterPartner")}</span>
                  <button
                    type="button"
                    onClick={() => setPartnerOnly(false)}
                    aria-label={t("dir_close")}
                    className={`w-5 h-5 inline-flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer ${focusRing}`}
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              )}

              {selectedAgencyId !== null && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-[#F1EFEA] border border-[#E5E3DF] font-mono text-xs font-medium text-[#1A1A1A] shrink-0">
                  <span>#{selectedAgencyId}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedAgencyId(null)}
                    aria-label={t("dir_close")}
                    className={`w-5 h-5 inline-flex items-center justify-center rounded-full text-[#575551] hover:text-[#1A1A1A] hover:bg-[#E5E3DF] transition-colors cursor-pointer ${focusRing}`}
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!loading && !error && (
                <span className="hidden md:inline font-mono tabular-nums text-xs text-[#575551]">
                  {filteredAgencies.length.toLocaleString("en-US")} {t("dir_agenciesFound")}
                </span>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className={`min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#575551] hover:text-[#1A1A1A] hover:bg-[#F1EFEA] transition-colors cursor-pointer ${focusRing}`}
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">{t("dir_clearFilters")}</span>
              </button>
              <button
                type="button"
                onClick={() => filterBarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className={`min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8F7F5] hover:bg-[#E5EEF6] border border-[#E5E3DF] hover:border-[#1B5888]/40 text-xs font-semibold text-[#12406A] transition-colors cursor-pointer ${focusRing}`}
              >
                <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
                <span>{t("dir_filters_btn")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MAIN CONTENT                                                          */}
      {/* ===================================================================== */}
      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 w-full flex-grow space-y-6">
        {/* Results Count Line */}
        {!loading && !error && filteredAgencies.length > 0 && (
          <div className="flex items-center justify-between text-xs text-[#575551]">
            <p className="font-mono tabular-nums">
              {filteredAgencies.length.toLocaleString("en-US")} {t("dir_agenciesFound")}
              {selectedCountry ? ` · ${getCountryLabel(selectedCountry)}` : ""}
              {selectedCity ? ` · ${selectedCity}` : ""}
            </p>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-[12px] p-5 border border-[#E5E3DF] space-y-4 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F1EFEA]" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-[#F1EFEA] rounded w-3/4" />
                    <div className="h-3 bg-[#F1EFEA] rounded w-1/2" />
                  </div>
                </div>
                <div className="h-9 bg-[#F1EFEA] rounded-lg" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-[#FBEAE6] border border-[#B5432E]/25 text-[#A33C29] p-8 rounded-[14px] text-center space-y-3">
            <p className="font-semibold text-sm">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`min-h-[40px] px-4 py-2 bg-[#B5432E] hover:bg-[#A33C29] text-white font-semibold rounded-[10px] text-xs transition-colors cursor-pointer ${focusRing}`}
            >
              {t("dir_retry")}
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredAgencies.length === 0 && (
          <div className="bg-white rounded-[14px] p-10 border border-[#E5E3DF] text-center space-y-4 max-w-md mx-auto my-8">
            <div className="w-12 h-12 bg-[#F1EFEA] text-[#575551] rounded-xl flex items-center justify-center mx-auto">
              <Search className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-[#1A1A1A]">{t("dir_noResultsTitle")}</h2>
            <p className="text-sm text-[#575551] leading-relaxed">{t("dir_noResultsDesc")}</p>
            <button
              type="button"
              onClick={resetFilters}
              className={`min-h-[44px] px-5 py-2.5 bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm rounded-[10px] transition-colors cursor-pointer ${focusRing}`}
            >
              {t("dir_clearFilters")}
            </button>
          </div>
        )}

        {/* Single Agency Match -> Inline Rich Showcase */}
        {!loading && !error && filteredAgencies.length === 1 && (
          <AgencyShowcase
            agency={filteredAgencies[0]}
            isModal={false}
            countryLabel={getCountryLabel(filteredAgencies[0].country)}
            copiedItem={copiedItem}
            onCopy={handleCopy}
            onCloseOrReset={resetFilters}
            onOpenProfileRequest={setRequestAgency}
            t={t}
          />
        )}

        {/* Multi-Agency Clean 3-Layer Card Grid */}
        {!loading && !error && filteredAgencies.length > 1 && visibleAgencies.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleAgencies.map((agency, index) => {
              const phoneItems = getAgencyPhoneItems(agency);
              const emails = parseCsvList(agency.eposta_adresleri);
              const websites = parseWebsites(agency.web_sitesi);
              const primaryHost = getPrimaryWebsiteHost(websites);
              const primaryHref = websites[0]
                ? /^https?:\/\//i.test(websites[0])
                  ? websites[0]
                  : "https://" + websites[0]
                : null;
              const phoneCount = phoneItems.length;
              const hasWhatsApp = phoneItems.some((p) => p.is_whatsapp);
              const hasViber = phoneItems.some((p) => p.is_viber);
              const emailCount = emails.length;
              const cleanCity = (agency.sehir || "").trim();
              const cardCountryLabel = getCountryLabel(agency.country);
              const cleanAddress = (agency.adres || "").trim();
              const isPartner = agency.is_partner === true;
              const usesStanomer = agency.uses_stanomer === true;
              const cardFaviconUrl = getAgencyFaviconUrl(websites);
              const cardBrandIconUrl = agency.logo_url || cardFaviconUrl;
              const cardInitials = getAgencyInitials(agency.acente_adi);
              const agencyBranches = getAgencyBranches(agency);
              const agencyLanguages = getAgencyLanguages(agency);
              const matchingCityBranch = selectedCity
                ? agencyBranches.find(
                    (b) =>
                      b.city.toLocaleLowerCase("sr-Latn") ===
                      selectedCity.trim().toLocaleLowerCase("sr-Latn")
                  )
                : undefined;

              return (
                <React.Fragment key={agency.id}>
                  <article
                    role="button"
                    tabIndex={0}
                    onMouseEnter={(e) => syncCardTitleTooltip(e.currentTarget, true)}
                    onMouseLeave={(e) => syncCardTitleTooltip(e.currentTarget, false)}
                    onFocus={(e) => syncCardTitleTooltip(e.currentTarget, true)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        syncCardTitleTooltip(e.currentTarget, false);
                      }
                    }}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest("a, button")) return;
                      setPreviewAgency(agency);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setPreviewAgency(agency);
                      }
                    }}
                    className={`relative hover:z-30 focus-within:z-30 bg-white rounded-[12px] border transition-colors duration-150 flex flex-col justify-between group cursor-pointer ${focusRing} ${
                      usesStanomer
                        ? "border-[#E0A63A] hover:border-[#8A5206]/60 ring-1 ring-[#FBF1DC]"
                        : isPartner
                          ? "border-[#CFCBC4] hover:border-[#1B5888]/60"
                          : "border-[#E5E3DF] hover:border-[#1B5888]/50"
                    }`}
                  >
                    <div className="p-5 space-y-3.5">
                      {/* Layer 1: Identity */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {cardBrandIconUrl ? (
                            <div className="w-10 h-10 rounded-lg bg-white p-1.5 border border-[#E5E3DF] flex items-center justify-center shrink-0 overflow-hidden">
                              <img
                                src={cardBrandIconUrl}
                                alt={agency.acente_adi}
                                loading="lazy"
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                  const img = e.currentTarget;
                                  if (
                                    cardFaviconUrl &&
                                    img.dataset.fallbackTried !== "1" &&
                                    img.src !== cardFaviconUrl
                                  ) {
                                    img.dataset.fallbackTried = "1";
                                    img.src = cardFaviconUrl;
                                    return;
                                  }
                                  (img.parentElement as HTMLElement).style.display = "none";
                                  const nextEl = (img.parentElement as HTMLElement).nextElementSibling;
                                  if (nextEl) (nextEl as HTMLElement).classList.remove("hidden");
                                }}
                              />
                            </div>
                          ) : null}
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-[#F1EFEA] border border-[#E5E3DF] text-[#12406A] font-semibold text-xs ${
                              cardBrandIconUrl ? "hidden" : ""
                            }`}
                          >
                            {cardInitials || <Building2 className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />}
                          </div>

                          <div className="relative min-w-0">
                            <div
                              role="tooltip"
                              className="pointer-events-none absolute left-0 bottom-full mb-2 w-max max-w-[min(320px,calc(100vw-4rem))] px-3 py-2 rounded-lg bg-[#1A1A1A] text-white text-xs font-medium leading-snug shadow-[0_8px_24px_rgba(0,0,0,0.22)] opacity-0 translate-y-1 group-data-[show-full-title=true]:opacity-100 group-data-[show-full-title=true]:translate-y-0 transition-all duration-100 z-50 whitespace-normal break-words"
                            >
                              {agency.acente_adi}
                              <span
                                aria-hidden="true"
                                className="absolute left-4 top-full border-[5px] border-transparent border-t-[#1A1A1A]"
                              />
                            </div>
                            <h2
                              data-agency-title=""
                              className="font-semibold text-[#1A1A1A] text-[15px] leading-snug truncate"
                            >
                              <Link
                                href={`/real-estate-agencies/${buildAgencySlug(agency)}`}
                                className={`hover:text-[#1B5888] hover:underline underline-offset-2 transition-colors rounded ${focusRing}`}
                              >
                                {agency.acente_adi}
                              </Link>
                            </h2>
                            {(cleanCity || cardCountryLabel) && (
                              <p className="inline-flex items-center gap-1.5 text-xs text-[#575551] mt-0.5 max-w-full flex-wrap">
                                <span className="inline-flex items-center gap-1 min-w-0">
                                  <MapPin className="w-3.5 h-3.5 text-[#575551] shrink-0" aria-hidden="true" />
                                  <span className="truncate">
                                    {cleanCity ? `${cleanCity}, ${cardCountryLabel}` : cardCountryLabel}
                                  </span>
                                </span>
                                {agencyBranches.length > 1 && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#E5EEF6] text-[#12406A] text-[10px] font-semibold shrink-0">
                                    {agencyBranches.length} {t("dir_branchesShort")}
                                  </span>
                                )}
                              </p>
                            )}
                          </div>
                        </div>

                        <CheckCircle2
                          className="w-4 h-4 text-[#2A6E43] shrink-0 mt-0.5"
                          aria-label={t("dir_verifiedBadge")}
                        />
                      </div>

                      {/* Branch match indicator when city filter matched a regional branch */}
                      {matchingCityBranch &&
                        matchingCityBranch.city.toLocaleLowerCase("sr-Latn") !==
                          cleanCity.toLocaleLowerCase("sr-Latn") && (
                          <div className="text-[11px] font-medium text-[#12406A] bg-[#E5EEF6]/70 border border-[#1B5888]/15 rounded-md px-2.5 py-1 flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 text-[#1B5888] shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {matchingCityBranch.city} — {t("dir_branchFilterHint")}
                            </span>
                          </div>
                        )}

                      {/* Quiet Status Badges (only when applicable) */}
                      {(usesStanomer || isPartner) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {usesStanomer && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#FBF1DC] text-[#8A5206]">
                              <Zap className="w-3 h-3 fill-[#E0A63A] text-[#8A5206]" aria-hidden="true" />
                              <span>{t("dir_stanomerBadge")}</span>
                            </span>
                          )}
                          {isPartner && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#1A1A1A] text-white">
                              <Award className="w-3 h-3 text-[#E0A63A]" aria-hidden="true" />
                              <span>{t("dir_partnerBadge")}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Address (optional, 2 lines max) */}
                      {cleanAddress && (
                        <p className="text-xs text-[#575551] line-clamp-2 leading-relaxed">
                          {cleanAddress}
                        </p>
                      )}

                      {/* Languages Spoken (optional) */}
                      {agencyLanguages.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Languages className="w-3.5 h-3.5 text-[#575551] shrink-0" aria-hidden="true" />
                          {agencyLanguages.map((code) => (
                            <span
                              key={code}
                              className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F1EFEA] border border-[#E5E3DF] text-[#4A4A4A] text-[11px] font-medium"
                            >
                              {getAgencyLanguageLabel(code, t)}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Layer 2: Compact Single-Row Contact Actions */}
                      {(phoneCount > 0 || emailCount > 0 || primaryHref) && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {phoneCount > 0 && (
                            <button
                              type="button"
                              onClick={() => openPhoneModal(agency.acente_adi, phoneItems)}
                              className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F8F7F5] hover:bg-[#E5EEF6] text-[#1A1A1A] hover:text-[#12406A] border border-[#E5E3DF] hover:border-[#1B5888]/40 text-xs font-medium transition-colors cursor-pointer ${focusRing}`}
                            >
                              <Phone className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                              <span>{t("dir_showPhones")}</span>
                              {phoneCount > 1 && (
                                <span className="font-mono tabular-nums text-[11px] text-[#575551]">
                                  ({phoneCount})
                                </span>
                              )}
                              {hasWhatsApp && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#2A6E43]" title="WhatsApp" />
                              )}
                              {hasViber && (
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-600" title="Viber" />
                              )}
                            </button>
                          )}

                          {emailCount > 0 && (
                            <button
                              type="button"
                              onClick={() => openEmailModal(agency.acente_adi, emails)}
                              className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F8F7F5] hover:bg-[#E5EEF6] text-[#1A1A1A] hover:text-[#12406A] border border-[#E5E3DF] hover:border-[#1B5888]/40 text-xs font-medium transition-colors cursor-pointer ${focusRing}`}
                            >
                              <Mail className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                              <span>{t("dir_showEmails")}</span>
                            </button>
                          )}

                          {primaryHref && (
                            <a
                              href={primaryHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8F7F5] hover:bg-[#E5EEF6] text-[#4A4A4A] hover:text-[#12406A] border border-[#E5E3DF] hover:border-[#1B5888]/40 text-xs font-medium transition-colors max-w-[160px] ${focusRing}`}
                              title={primaryHost || primaryHref}
                            >
                              <Globe className="w-3.5 h-3.5 text-[#575551] shrink-0" aria-hidden="true" />
                              <span className="truncate">{primaryHost || t("dir_website")}</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Layer 3: Calm Hairline Footer */}
                    <div className="px-5 py-3 bg-[#F8F7F5]/70 border-t border-[#E5E3DF] rounded-b-[12px] flex items-center justify-between gap-2 text-xs">
                      <Link
                        href={`/real-estate-agencies/${buildAgencySlug(agency)}`}
                        className={`inline-flex items-center gap-1 font-semibold text-[#1B5888] hover:text-[#12406A] transition-colors rounded ${focusRing}`}
                      >
                        <span>{t("dir_view_profile")}</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setRequestAgency(agency)}
                        className={`text-[#575551] hover:text-[#1A1A1A] font-medium transition-colors cursor-pointer rounded ${focusRing}`}
                      >
                        {t("dir_update_short")}
                      </button>
                    </div>
                  </article>

                  {/* Single Institutional Invite Band after first 6 cards */}
                  {index === 5 && (
                    <div className="col-span-1 md:col-span-2 lg:col-span-3 rounded-[14px] bg-white border border-[#E5E3DF] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
                      <div className="space-y-1 max-w-2xl">
                        <h2 className="text-lg sm:text-xl font-semibold text-[#1A1A1A] tracking-tight">
                          {t("dir_invite_band_title")}
                        </h2>
                        <p className="text-sm text-[#4A4A4A] leading-relaxed">
                          {t("dir_invite_band_desc")}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <Link
                          href="/agency-panel?launch_demo=1"
                          className={`group min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white text-sm font-semibold shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 ${focusRing}`}
                        >
                          <span className="w-5 h-5 rounded-full bg-white/15 inline-flex items-center justify-center shrink-0">
                            <Play className="w-2.5 h-2.5 fill-current translate-x-[0.5px]" aria-hidden="true" />
                          </span>
                          <span>{t("lp_hero_cta_demo")}</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                        <Link
                          href="/agencies"
                          className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-transparent hover:bg-[#F1EFEA] border border-[#E5E3DF] text-[#4A4A4A] hover:text-[#1A1A1A] text-sm font-medium transition-colors ${focusRing}`}
                        >
                          <span>{t("dir_ctaButton")}</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Load More */}
        {!loading && !error && visibleAgencies.length < filteredAgencies.length && (
          <div className="text-center pt-4">
            <button
              type="button"
              onClick={() => setDisplayCount((prev) => prev + 24)}
              className={`group min-h-[48px] inline-flex items-center gap-2 px-7 py-3 bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm rounded-[10px] shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 cursor-pointer ${focusRing}`}
            >
              <span>{t("dir_loadMore")}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </main>

      {/* RICH PREVIEW MODAL */}
      {previewAgency && (
        <div
          className="fixed inset-0 bg-[#1A1A1A]/55 backdrop-blur-xs z-[1950] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setPreviewAgency(null)}
        >
          <div className="w-full max-w-4xl my-auto" onClick={(e) => e.stopPropagation()}>
            <AgencyShowcase
              agency={previewAgency}
              isModal={true}
              countryLabel={getCountryLabel(previewAgency.country)}
              copiedItem={copiedItem}
              onCopy={handleCopy}
              onCloseOrReset={() => setPreviewAgency(null)}
              onOpenProfileRequest={(a) => {
                setPreviewAgency(null);
                setRequestAgency(a);
              }}
              t={t}
            />
          </div>
        </div>
      )}

      {/* CONTACT MODAL */}
      <ContactModal
        modal={modal}
        copiedItem={copiedItem}
        onCopy={handleCopy}
        onClose={() => setModal((m) => ({ ...m, isOpen: false }))}
        t={t}
      />

      {/* PROFILE UPDATE / REMOVAL REQUEST MODAL */}
      <ProfileRequestModal
        agency={requestAgency}
        lang={lang}
        onClose={() => setRequestAgency(null)}
        onSuccess={showToast}
        t={t}
      />

      {/* SUCCESS TOAST */}
      {reqToast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[2100] max-w-md w-[calc(100%-2rem)] bg-[#12406A] text-white px-4 py-3 rounded-xl shadow-lg border border-white/15 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
            <span>{reqToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setReqToast(null)}
            className="p-1 rounded hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={t("dir_close")}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <footer className="py-10 border-t border-[#E5E3DF] bg-white w-full mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 opacity-75">
            <img src="/assets/logo.png" alt="Stanomer Logo" className="w-6 h-6 object-contain" />
            <span className="font-bold text-sm tracking-tight text-[#1A1A1A]">Stanomer</span>
          </div>
          <p className="text-[#575551] text-xs">© 2026 Stanomer. {t("dir_footerRights")}</p>
        </div>
      </footer>
    </div>
  );
}
