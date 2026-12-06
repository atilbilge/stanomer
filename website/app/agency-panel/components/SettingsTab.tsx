"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ShowcaseTemplate,
  ShowcasePalette,
  ShowcaseRadius,
  ContactChannels,
  ShowcaseCurrency,
} from "../types";
import { SERBIAN_CITIES } from "../constants";
import { Language } from "../../../components/LanguageProvider";
import {
  getTemplateHeroDefaults,
  isMatchingAnyTemplateHeroDefault,
  PALETTE_TOKENS,
  UI_TEXT,
} from "../../agencija/[slug]/showcaseData";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Globe,
  Languages,
  Link2,
  MessageSquare,
  Palette,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";

export interface SettingsTabProps {
  agencyName: string;
  setAgencyName: (n: string) => void;
  agencyPhone: string;
  setAgencyPhone: (p: string) => void;
  agencyEmail: string;
  setAgencyEmail: (e: string) => void;
  agencyWebsite: string;
  setAgencyWebsite: (w: string) => void;
  agencyCity: string;
  setAgencyCity: (c: string) => void;
  agencyAddress: string;
  setAgencyAddress: (a: string) => void;
  agencyLogoUrl: string;
  setAgencyLogoUrl: (u: string) => void;
  agencySlug: string;
  setAgencySlug: (s: string) => void;
  agencyCustomDomain: string;
  setAgencyCustomDomain: (d: string) => void;
  contactChannels: ContactChannels;
  setContactChannels: (ch: ContactChannels) => void;
  showcaseTemplate: ShowcaseTemplate;
  handleSelectTemplate: (t: ShowcaseTemplate) => void;
  showcasePalette: ShowcasePalette;
  setShowcasePalette: (p: ShowcasePalette) => void;
  showcaseRadius: ShowcaseRadius;
  setShowcaseRadius: (r: ShowcaseRadius) => void;
  showcaseHeroTitle: string;
  setShowcaseHeroTitle: (title: string) => void;
  showcaseHeroDescription: string;
  setShowcaseHeroDescription: (desc: string) => void;
  handleResetHeroToTemplateDefault: () => void;
  activeLang: Language;
  showcaseLanguages: Language[];
  setShowcaseLanguages: (langs: Language[]) => void;
  showcaseCurrencies: ShowcaseCurrency[];
  setShowcaseCurrencies: (currs: ShowcaseCurrency[]) => void;
  showcaseDefaultCurrency: ShowcaseCurrency;
  setShowcaseDefaultCurrency: (cur: ShowcaseCurrency) => void;
  showcaseUrl: string;
  dnsCheckResult: {
    valid: boolean;
    reason?: string;
    recordType?: string;
    expectedTarget?: string;
  } | null;
  setDnsCheckResult: (res: any) => void;
  dnsCheckLoading: boolean;
  handleVerifyDns: () => void;
  handleSaveAgencyProfile: (e: React.FormEvent) => void;
  savingProfile: boolean;
  uploadingLogo: boolean;
  handleLogoFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  userId: string | null;
  isDemoMode?: boolean;
  isDemoVerified?: boolean;
  t: (key: string) => string;
}

interface TemplateCardSpec {
  id: ShowcaseTemplate;
  titleKey: string;
  descKey: string;
  previewBg: string;
  barColor: string;
  tagColor: string;
  tagText: string;
  cardBg: string;
  cardBorder?: string;
  tagLabel: string;
  darkSurface?: boolean;
}

const TEMPLATE_CARDS: TemplateCardSpec[] = [
  {
    id: "stanomer_modern",
    titleKey: "agency_panel_tpl_stanomer_title",
    descKey: "agency_panel_tpl_stanomer_desc",
    previewBg: "linear-gradient(135deg, #0f172a 0%, #172554 100%)",
    barColor: "rgba(96, 165, 250, 0.7)",
    tagColor: "#1B5888",
    tagText: "#ffffff",
    cardBg: "rgba(255, 255, 255, 0.92)",
    tagLabel: "Modern",
    darkSurface: true,
  },
  {
    id: "quiet_luxury",
    titleKey: "agency_panel_tpl_luxury_title",
    descKey: "agency_panel_tpl_luxury_desc",
    previewBg: "linear-gradient(135deg, #090B0E 0%, #003c52 100%)",
    barColor: "#c8a97e",
    tagColor: "#c8a97e",
    tagText: "#090B0E",
    cardBg: "#EAE6DF",
    tagLabel: "Quiet Luxury",
    darkSurface: true,
  },
  {
    id: "minimal_light",
    titleKey: "agency_panel_tpl_minimal_title",
    descKey: "agency_panel_tpl_minimal_desc",
    previewBg: "#f5f5f4",
    barColor: "#292524",
    tagColor: "#1c1917",
    tagText: "#ffffff",
    cardBg: "#ffffff",
    cardBorder: "#e7e5e4",
    tagLabel: "Editorial",
    darkSurface: false,
  },
  {
    id: "kolm_dark",
    titleKey: "agency_panel_tpl_kolm_title",
    descKey: "agency_panel_tpl_kolm_desc",
    previewBg: "#212427",
    barColor: "#5EF0B8",
    tagColor: "#5EF0B8",
    tagText: "#111815",
    cardBg: "#2A2E32",
    cardBorder: "#3C434A",
    tagLabel: "Kolm",
    darkSurface: true,
  },
  {
    id: "lumira",
    titleKey: "agency_panel_tpl_lumira_title",
    descKey: "agency_panel_tpl_lumira_desc",
    previewBg: "#ECF3F8",
    barColor: "#164A6E",
    tagColor: "#FF6B5A",
    tagText: "#1A0B0A",
    cardBg: "#ffffff",
    cardBorder: "#C5D6E2",
    tagLabel: "Lumira",
    darkSurface: false,
  },
  {
    id: "aldervik",
    titleKey: "agency_panel_tpl_aldervik_title",
    descKey: "agency_panel_tpl_aldervik_desc",
    previewBg: "#1C293D",
    barColor: "#DAD3CA",
    tagColor: "#FFB020",
    tagText: "#1C293D",
    cardBg: "#F3EFEA",
    cardBorder: "#DAD3CA",
    tagLabel: "Aldervik",
    darkSurface: true,
  },
  {
    id: "sage",
    titleKey: "agency_panel_tpl_sage_title",
    descKey: "agency_panel_tpl_sage_desc",
    previewBg: "#24473A",
    barColor: "#E6EDE8",
    tagColor: "#D9663B",
    tagText: "#ffffff",
    cardBg: "#ffffff",
    cardBorder: "#DDD6C8",
    tagLabel: "Sage",
    darkSurface: true,
  },
  {
    id: "onyx_dark",
    titleKey: "agency_panel_tpl_onyx_title",
    descKey: "agency_panel_tpl_onyx_desc",
    previewBg: "#0F0F10",
    barColor: "#D4B26A",
    tagColor: "#D4B26A",
    tagText: "#1A1405",
    cardBg: "#2A2A2D",
    cardBorder: "#3A3A3E",
    tagLabel: "Onyx Noir",
    darkSurface: true,
  },
];

interface HeroPreviewTheme {
  surfaceStyle: React.CSSProperties;
  eyebrowColor: string;
  titleColor: string;
  descColor: string;
  serifTitle: boolean;
  centered?: boolean;
  ctaBg: string;
  ctaText: string;
}

function getHeroPreviewTheme(
  template: ShowcaseTemplate,
  palette: ShowcasePalette
): HeroPreviewTheme {
  const palPrimary = (PALETTE_TOKENS[palette] || PALETTE_TOKENS.royal_blue).primary;
  const themes: Record<ShowcaseTemplate, HeroPreviewTheme> = {
    stanomer_modern: {
      surfaceStyle: {
        background: "linear-gradient(135deg, #0f172a 0%, #172554 100%)",
      },
      eyebrowColor: "#93c5fd",
      titleColor: "#ffffff",
      descColor: "#cbd5e1",
      serifTitle: false,
      ctaBg: palPrimary,
      ctaText: "#ffffff",
    },
    quiet_luxury: {
      surfaceStyle: {
        background: "linear-gradient(135deg, #090B0E 0%, #0d151c 55%, #003c52 100%)",
      },
      eyebrowColor: "#c8a97e",
      titleColor: "#ffffff",
      descColor: "#c5cbd1",
      serifTitle: true,
      centered: true,
      ctaBg: "#c8a97e",
      ctaText: "#090B0E",
    },
    minimal_light: {
      surfaceStyle: {
        backgroundColor: "#ffffff",
        borderColor: "#e7e5e4",
      },
      eyebrowColor: "#78716c",
      titleColor: "#1c1917",
      descColor: "#57534e",
      serifTitle: false,
      ctaBg: "#1c1917",
      ctaText: "#ffffff",
    },
    kolm_dark: {
      surfaceStyle: {
        backgroundColor: "#212427",
      },
      eyebrowColor: "#5EF0B8",
      titleColor: "#ffffff",
      descColor: "#a0aab5",
      serifTitle: false,
      ctaBg: "#5EF0B8",
      ctaText: "#111815",
    },
    lumira: {
      surfaceStyle: {
        backgroundColor: "#ECF3F8",
      },
      eyebrowColor: "#FF6B5A",
      titleColor: "#164A6E",
      descColor: "#3F6078",
      serifTitle: false,
      ctaBg: "#FF6B5A",
      ctaText: "#ffffff",
    },
    aldervik: {
      surfaceStyle: {
        backgroundColor: "#1C293D",
      },
      eyebrowColor: "#FFB020",
      titleColor: "#ffffff",
      descColor: "#cbd5e1",
      serifTitle: true,
      ctaBg: "#FFB020",
      ctaText: "#1C293D",
    },
    sage: {
      surfaceStyle: {
        backgroundColor: "#24473A",
      },
      eyebrowColor: "#F3B094",
      titleColor: "#ffffff",
      descColor: "#E6EDE8",
      serifTitle: false,
      centered: true,
      ctaBg: "#D9663B",
      ctaText: "#ffffff",
    },
    onyx_dark: {
      surfaceStyle: {
        backgroundColor: "#0F0F10",
      },
      eyebrowColor: "#D4B26A",
      titleColor: "#F5F1E8",
      descColor: "#A8A39A",
      serifTitle: true,
      ctaBg: "#D4B26A",
      ctaText: "#1A1405",
    },
  };
  return themes[template] || themes.stanomer_modern;
}

export default function SettingsTab({
  agencyName,
  setAgencyName,
  agencyPhone,
  setAgencyPhone,
  agencyEmail,
  setAgencyEmail,
  agencyWebsite,
  setAgencyWebsite,
  agencyCity,
  setAgencyCity,
  agencyAddress,
  setAgencyAddress,
  agencyLogoUrl,
  setAgencyLogoUrl,
  agencySlug,
  setAgencySlug,
  agencyCustomDomain,
  setAgencyCustomDomain,
  contactChannels,
  setContactChannels,
  showcaseTemplate,
  handleSelectTemplate,
  showcasePalette,
  setShowcasePalette,
  showcaseRadius,
  setShowcaseRadius,
  showcaseHeroTitle,
  setShowcaseHeroTitle,
  showcaseHeroDescription,
  setShowcaseHeroDescription,
  handleResetHeroToTemplateDefault,
  activeLang,
  showcaseLanguages,
  setShowcaseLanguages,
  showcaseCurrencies,
  setShowcaseCurrencies,
  showcaseDefaultCurrency,
  setShowcaseDefaultCurrency,
  showcaseUrl,
  dnsCheckResult,
  setDnsCheckResult,
  dnsCheckLoading,
  handleVerifyDns,
  handleSaveAgencyProfile,
  savingProfile,
  uploadingLogo,
  handleLogoFileUpload,
  isDemoMode = false,
  isDemoVerified = false,
  t,
}: SettingsTabProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<"profile" | "studio" | "domain">("profile");
  const [useCustomDomain, setUseCustomDomain] = useState<boolean>(() =>
    Boolean(agencyCustomDomain && agencyCustomDomain.trim().length > 0)
  );

  // Track unsaved edits relative to initial/saved state snapshot
  const snapshotPayload = JSON.stringify({
    agencyName,
    agencyPhone,
    agencyEmail,
    agencyWebsite,
    agencyCity,
    agencyAddress,
    agencyLogoUrl,
    agencySlug,
    agencyCustomDomain,
    contactChannels,
    showcaseTemplate,
    showcasePalette,
    showcaseRadius,
    showcaseHeroTitle,
    showcaseHeroDescription,
    showcaseLanguages,
    showcaseCurrencies,
    showcaseDefaultCurrency,
  });
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  const wasSavingRef = useRef<boolean>(false);

  useEffect(() => {
    if (savedSnapshot === null && agencyName !== "") {
      setSavedSnapshot(snapshotPayload);
    }
  }, [agencyName, savedSnapshot, snapshotPayload]);

  useEffect(() => {
    if (wasSavingRef.current && !savingProfile) {
      setSavedSnapshot(snapshotPayload);
    }
    wasSavingRef.current = savingProfile;
  }, [savingProfile, snapshotPayload]);

  const isDirty =
    savedSnapshot !== null && savedSnapshot !== snapshotPayload;

  useEffect(() => {
    if (agencyCustomDomain && agencyCustomDomain.trim().length > 0) {
      setUseCustomDomain(true);
    }
  }, [agencyCustomDomain]);

  const copyToClipboard = (textToCopy: string, fieldKey: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const isReadOnlyPreview = Boolean(isDemoMode && !isDemoVerified);
  const templateHeroDefaults = getTemplateHeroDefaults(showcaseTemplate, activeLang);
  const isHeroCustomized =
    !isMatchingAnyTemplateHeroDefault(showcaseHeroTitle, "title") ||
    !isMatchingAnyTemplateHeroDefault(showcaseHeroDescription, "description");
  const previewTheme = getHeroPreviewTheme(showcaseTemplate, showcasePalette);
  const radiusClass =
    showcaseRadius === "sharp"
      ? "rounded-none"
      : showcaseRadius === "subtle"
        ? "rounded"
        : showcaseRadius === "pill"
          ? "rounded-full"
          : "rounded-lg";

  return (
    <div
      role="tabpanel"
      id="tabpanel-settings"
      aria-labelledby="tab-settings"
      className="w-full space-y-6 pb-8"
    >
      {/* 3-Tab Top Bar (Quiet Chrome) */}
      <div
        role="tablist"
        aria-label={t("agency_panel_menu_settings")}
        className="flex items-center gap-1 border-b border-[#E5E3DF] overflow-x-auto no-scrollbar"
      >
        {[
          {
            id: "profile" as const,
            label: t("agency_settings_subtab_profile"),
            Icon: Building2,
          },
          {
            id: "studio" as const,
            label: t("agency_settings_subtab_studio"),
            Icon: Palette,
          },
          {
            id: "domain" as const,
            label: t("agency_settings_subtab_domain"),
            Icon: Link2,
          },
        ].map(({ id, label, Icon }) => {
          const isActive = activeSubTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveSubTab(id)}
              className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap -mb-px ${
                isActive
                  ? "border-[#1B5888] text-[#1B5888]"
                  : "border-transparent text-[#666666] hover:text-[#1A1A1A] hover:border-[#E5E3DF]"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${isActive ? "text-[#1B5888]" : "text-[#666666]"}`}
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSaveAgencyProfile}
        noValidate={isReadOnlyPreview}
        className="space-y-6"
      >
        {/* TAB 1: AGENCY PROFILE (IDENTITY & OFFICE DETAILS ONLY) */}
        {activeSubTab === "profile" && (
          <section
            aria-labelledby="agency-identity-heading"
            className="bg-white rounded-xl border border-[#E5E3DF] p-6 space-y-6"
          >
            <div className="border-b border-[#E5E3DF] pb-4">
              <h3
                id="agency-identity-heading"
                className="text-base font-semibold text-[#1A1A1A] flex items-center gap-2"
              >
                <Building2 className="w-4 h-4 text-[#1B5888]" />
                <span>{t("agency_panel_grp_profile_title")}</span>
              </h3>
              <p className="text-xs text-[#666666] mt-1">
                {t("agency_panel_grp_profile_desc")}
              </p>
            </div>

            {/* Logo Upload & URL */}
            <div>
              <label
                htmlFor="prof-logo"
                className="block text-xs font-medium text-[#4A4A4A] mb-2"
              >
                {t("agency_panel_logo_label")}
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-14 h-14 rounded-lg border border-[#E5E3DF] bg-[#F8F7F5] flex items-center justify-center overflow-hidden shrink-0">
                  {agencyLogoUrl ? (
                    <img
                      src={agencyLogoUrl}
                      alt={agencyName}
                      className="w-full h-full object-contain p-1.5"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-[#666666]">
                      {agencyName ? agencyName.charAt(0).toUpperCase() : "A"}
                    </span>
                  )}
                </div>

                <div className="flex-1 space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      id="prof-logo"
                      type="url"
                      value={agencyLogoUrl}
                      onChange={(e) => setAgencyLogoUrl(e.target.value)}
                      placeholder="https://.../logo.png"
                      className="flex-1 h-10 px-3 rounded-lg border border-[#E5E3DF] text-sm text-[#1A1A1A] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15 focus:outline-none"
                    />
                    <label
                      htmlFor="prof-logo-file"
                      className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#F8F7F5] hover:bg-[#EFECE6] border border-[#E5E3DF] text-xs font-medium text-[#1A1A1A] cursor-pointer shrink-0 transition-colors"
                    >
                      <Upload className="w-4 h-4 text-[#4A4A4A]" />
                      <span>
                        {uploadingLogo
                          ? t("agency_panel_photos_uploading")
                          : t("agency_panel_logo_upload")}
                      </span>
                    </label>
                    <input
                      id="prof-logo-file"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileUpload}
                      className="sr-only"
                    />
                  </div>
                  <p className="text-[11px] text-[#666666]">
                    {t("agency_panel_logo_hint")}
                  </p>
                </div>
              </div>
            </div>

            {/* Primary Identity Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prof-company"
                  className="block text-xs font-medium text-[#4A4A4A] mb-1.5"
                >
                  {t("agency_panel_company_label")}
                </label>
                <input
                  id="prof-company"
                  type="text"
                  autoComplete="organization"
                  required
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  placeholder="Stanomer Nekretnine d.o.o."
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E3DF] text-sm text-[#1A1A1A] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-phone"
                  className="block text-xs font-medium text-[#4A4A4A] mb-1.5"
                >
                  {t("agency_panel_phone_label")}
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  autoComplete="tel"
                  value={agencyPhone}
                  onChange={(e) => setAgencyPhone(e.target.value)}
                  placeholder="+381 64 123 4567"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E3DF] text-sm text-[#1A1A1A] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-email"
                  className="block text-xs font-medium text-[#4A4A4A] mb-1.5"
                >
                  {t("agency_panel_email_label")}
                </label>
                <input
                  id="prof-email"
                  type="email"
                  autoComplete="email"
                  value={agencyEmail}
                  onChange={(e) => setAgencyEmail(e.target.value)}
                  placeholder="info@agencija.rs"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E3DF] text-sm text-[#1A1A1A] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-website"
                  className="block text-xs font-medium text-[#4A4A4A] mb-1.5"
                >
                  {t("agency_panel_website_label")}
                </label>
                <input
                  id="prof-website"
                  type="url"
                  autoComplete="url"
                  value={agencyWebsite}
                  onChange={(e) => setAgencyWebsite(e.target.value)}
                  placeholder="https://www.agencija.rs"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E3DF] text-sm text-[#1A1A1A] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15 focus:outline-none"
                />
              </div>
            </div>

            {/* Location Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="prof-city"
                  className="block text-xs font-medium text-[#4A4A4A] mb-1.5"
                >
                  {t("agency_panel_city_label")}
                </label>
                <select
                  id="prof-city"
                  value={agencyCity || "Beograd"}
                  onChange={(e) => setAgencyCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E3DF] text-sm text-[#1A1A1A] bg-white focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15 focus:outline-none cursor-pointer"
                >
                  {agencyCity && !SERBIAN_CITIES.includes(agencyCity as any) && (
                    <option value={agencyCity}>{agencyCity}</option>
                  )}
                  {SERBIAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="prof-address"
                  className="block text-xs font-medium text-[#4A4A4A] mb-1.5"
                >
                  {t("agency_panel_address_label")}
                </label>
                <input
                  id="prof-address"
                  type="text"
                  autoComplete="street-address"
                  value={agencyAddress}
                  onChange={(e) => setAgencyAddress(e.target.value)}
                  placeholder="Knez Mihailova 14, Stari Grad"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E3DF] text-sm text-[#1A1A1A] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15 focus:outline-none"
                />
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: SHOWCASE STUDIO (PREVIEW + TEMPLATE + HERO COPY + VISUALS + MESSAGING + LOCALES) */}
        {activeSubTab === "studio" && (
          <div className="space-y-6">
            {/* The Single Rich Moment: Live Hero Preview */}
            <section
              aria-label={t("agency_settings_preview_title")}
              className="bg-white rounded-xl border border-[#E5E3DF] p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#1B5888]" />
                  <h3 className="text-sm font-semibold text-[#1A1A1A]">
                    {t("agency_settings_preview_title")}
                  </h3>
                </div>
                <a
                  href={showcaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5888] hover:underline"
                >
                  <span>{t("agency_panel_preview_tpl")}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div
                style={previewTheme.surfaceStyle}
                className={`rounded-lg border p-6 sm:p-8 transition-colors ${
                  showcaseTemplate === "minimal_light"
                    ? "border-[#e7e5e4]"
                    : "border-transparent"
                } ${previewTheme.centered ? "text-center" : "text-left"}`}
              >
                <div className={previewTheme.centered ? "max-w-2xl mx-auto" : "max-w-2xl"}>
                  <p
                    style={{ color: previewTheme.eyebrowColor }}
                    className="text-xs font-medium mb-2"
                  >
                    {(agencyName || "Stanomer Partner Agencija").trim()} ·{" "}
                    {agencyCity || "Beograd"}
                  </p>
                  <h4
                    style={{
                      color: previewTheme.titleColor,
                      fontFamily: previewTheme.serifTitle
                        ? "Georgia, 'Cormorant Garamond', serif"
                        : "inherit",
                    }}
                    className="text-xl sm:text-2xl font-semibold tracking-tight leading-snug mb-2"
                  >
                    {showcaseHeroTitle.trim() || templateHeroDefaults.title}
                  </h4>
                  <p
                    style={{ color: previewTheme.descColor }}
                    className="text-xs sm:text-sm leading-relaxed mb-5"
                  >
                    {showcaseHeroDescription.trim() || templateHeroDefaults.description}
                  </p>
                  <span
                    style={{
                      backgroundColor: previewTheme.ctaBg,
                      color: previewTheme.ctaText,
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium ${radiusClass}`}
                  >
                    <span>{(UI_TEXT[activeLang] || UI_TEXT.SR_LAT).listPropertyBtn}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </section>

            {/* Template Selection & Hero Text Editor */}
            <section
              aria-labelledby="agency-showcase-heading"
              className="bg-white rounded-xl border border-[#E5E3DF] p-6 space-y-6"
            >
              <div className="border-b border-[#E5E3DF] pb-4">
                <h3
                  id="agency-showcase-heading"
                  className="text-base font-semibold text-[#1A1A1A] flex items-center gap-2"
                >
                  <Palette className="w-4 h-4 text-[#1B5888]" />
                  <span>{t("agency_panel_grp_showcase_title")}</span>
                </h3>
                <p className="text-xs text-[#666666] mt-1">
                  {t("agency_settings_subtab_website_desc")}
                </p>
              </div>

              {/* 8 Templates Grid (Quiet Selection Chrome) */}
              <div>
                <span className="block text-xs font-semibold text-[#1A1A1A] mb-3">
                  {t("agency_panel_template_label")}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {TEMPLATE_CARDS.map((tpl) => {
                    const isSelected = showcaseTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleSelectTemplate(tpl.id)}
                        className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? "border-[#1B5888] bg-[#E5EEF6]/25 ring-1 ring-[#1B5888]"
                            : "border-[#E5E3DF] hover:border-[#8A8A8A] bg-white"
                        }`}
                      >
                        <div
                          className="h-16 rounded-md p-2.5 mb-3 flex flex-col justify-between border"
                          style={{
                            background: tpl.previewBg,
                            borderColor: tpl.darkSurface
                              ? "rgba(255,255,255,0.08)"
                              : "#e7e5e4",
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="w-10 h-1.5 rounded-full"
                              style={{ backgroundColor: tpl.barColor }}
                            />
                            <span
                              className="px-1.5 py-0.5 rounded text-[10px] font-medium leading-none"
                              style={{
                                backgroundColor: tpl.tagColor,
                                color: tpl.tagText,
                              }}
                            >
                              {tpl.tagLabel}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            {[0, 1, 2].map((slot) => (
                              <div
                                key={slot}
                                className="h-5 rounded-xs"
                                style={{
                                  backgroundColor: tpl.cardBg,
                                  border: tpl.cardBorder
                                    ? `1px solid ${tpl.cardBorder}`
                                    : undefined,
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-[#1A1A1A] truncate">
                            {t(tpl.titleKey)}
                          </p>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-[#1B5888] shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-[#666666] mt-1 leading-snug">
                          {t(tpl.descKey)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Per-Template Hero Title & Description Editor */}
              <div className="rounded-lg border border-[#E5E3DF] bg-[#F8F7F5] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#1A1A1A]">
                        {t("agency_panel_hero_content_label")}
                      </span>
                      {isHeroCustomized && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#E5EEF6] text-[#1B5888]">
                          {t("agency_panel_hero_custom_badge")}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#666666] mt-0.5">
                      {t("agency_panel_hero_content_hint")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetHeroToTemplateDefault}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E5E3DF] bg-white hover:bg-[#EFECE6] text-xs font-medium text-[#1A1A1A] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#4A4A4A]" />
                    <span>{t("agency_panel_hero_reset_btn")}</span>
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="showcase-hero-title-input"
                        className="text-xs font-medium text-[#4A4A4A]"
                      >
                        {t("agency_panel_hero_title_label")}
                      </label>
                      <span className="text-[11px] font-mono tabular-nums text-[#666666]">
                        {showcaseHeroTitle.length}/120
                      </span>
                    </div>
                    <input
                      id="showcase-hero-title-input"
                      type="text"
                      maxLength={120}
                      value={showcaseHeroTitle}
                      onChange={(e) => setShowcaseHeroTitle(e.target.value)}
                      placeholder={templateHeroDefaults.title}
                      className="w-full h-10 px-3 rounded-lg border border-[#E5E3DF] bg-white text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="showcase-hero-description-input"
                        className="text-xs font-medium text-[#4A4A4A]"
                      >
                        {t("agency_panel_hero_description_label")}
                      </label>
                      <span className="text-[11px] font-mono tabular-nums text-[#666666]">
                        {showcaseHeroDescription.length}/280
                      </span>
                    </div>
                    <textarea
                      id="showcase-hero-description-input"
                      rows={2}
                      maxLength={280}
                      value={showcaseHeroDescription}
                      onChange={(e) => setShowcaseHeroDescription(e.target.value)}
                      placeholder={templateHeroDefaults.description}
                      className="w-full p-3 rounded-lg border border-[#E5E3DF] bg-white text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15 resize-y"
                    />
                  </div>
                </div>
              </div>

              {/* Brand Accent Palette */}
              <div className="pt-2 border-t border-[#E5E3DF] space-y-5">
                <div>
                  <span className="block text-xs font-semibold text-[#1A1A1A] mb-2.5">
                    {t("agency_panel_palette_label")}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "royal_blue" as const, label: t("agency_panel_pal_blue"), swatch: "#2563eb" },
                      { id: "champagne_gold" as const, label: t("agency_panel_pal_gold"), swatch: "#003c52" },
                      { id: "emerald_prestige" as const, label: t("agency_panel_pal_emerald"), swatch: "#059669" },
                      { id: "burgundy_classic" as const, label: t("agency_panel_pal_burgundy"), swatch: "#991b1b" },
                      { id: "kolm_mint" as const, label: t("agency_panel_pal_mint"), swatch: "#5EF0B8" },
                      { id: "lumira_coral" as const, label: t("agency_panel_pal_coral"), swatch: "#FF6B5A" },
                      { id: "aldervik_amber" as const, label: t("agency_panel_pal_amber"), swatch: "#FFB020" },
                      { id: "sage_terracotta" as const, label: t("agency_panel_pal_terracotta"), swatch: "#D9663B" },
                      { id: "onyx_brass" as const, label: t("agency_panel_pal_brass"), swatch: "#D4B26A" },
                    ].map((pal) => {
                      const active = showcasePalette === pal.id;
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() => setShowcasePalette(pal.id)}
                          className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? "border-[#1B5888] bg-[#1B5888] text-white"
                              : "border-[#E5E3DF] bg-white text-[#4A4A4A] hover:bg-[#F8F7F5]"
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: pal.swatch }}
                          />
                          <span>{pal.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Corner Radius & Visitor Messaging Channels */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                  <div>
                    <span className="block text-xs font-semibold text-[#1A1A1A] mb-2.5">
                      {t("agency_panel_radius_label")}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "sharp" as const, label: t("agency_panel_radius_sharp"), previewClass: "rounded-none" },
                        { id: "subtle" as const, label: t("agency_panel_radius_subtle"), previewClass: "rounded-xs" },
                        { id: "rounded" as const, label: t("agency_panel_radius_rounded"), previewClass: "rounded-md" },
                        { id: "pill" as const, label: t("agency_panel_radius_pill"), previewClass: "rounded-full" },
                      ].map((rad) => {
                        const active = showcaseRadius === rad.id;
                        return (
                          <button
                            key={rad.id}
                            type="button"
                            onClick={() => setShowcaseRadius(rad.id)}
                            className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                              active
                                ? "border-[#1B5888] bg-[#1B5888] text-white"
                                : "border-[#E5E3DF] bg-white text-[#4A4A4A] hover:bg-[#F8F7F5]"
                            }`}
                          >
                            <span
                              className={`w-3.5 h-3.5 border ${
                                active
                                  ? "border-white bg-white/20"
                                  : "border-[#666666] bg-[#F8F7F5]"
                              } ${rad.previewClass}`}
                            />
                            <span>{rad.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-2.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#1B5888]" />
                      <span className="text-xs font-semibold text-[#1A1A1A]">
                        {t("agency_panel_channels_label")}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "both" as const, label: t("agency_panel_ch_both"), dot: "#10b981" },
                        { id: "whatsapp" as const, label: t("agency_panel_ch_whatsapp"), dot: "#25D366" },
                        { id: "viber" as const, label: t("agency_panel_ch_viber"), dot: "#7360F2" },
                        { id: "none" as const, label: t("agency_panel_ch_none"), dot: "#8A8A8A" },
                      ].map((ch) => {
                        const active = contactChannels === ch.id;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => setContactChannels(ch.id)}
                            className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                              active
                                ? "border-[#1B5888] bg-[#1B5888] text-white"
                                : "border-[#E5E3DF] bg-white text-[#4A4A4A] hover:bg-[#F8F7F5]"
                            }`}
                          >
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: ch.dot }}
                            />
                            <span>{ch.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Languages & Currencies */}
              <div className="pt-4 border-t border-[#E5E3DF] grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Languages className="w-4 h-4 text-[#1B5888]" />
                    <span className="text-xs font-semibold text-[#1A1A1A]">
                      {t("agency_panel_showcase_languages_label")}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#666666] mb-3">
                    {t("agency_panel_showcase_languages_hint")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "SR_LAT" as const, label: "SR (Latinica)" },
                      { id: "SR_CYR" as const, label: "СР (Ћирилица)" },
                      { id: "EN" as const, label: "EN (English)" },
                      { id: "RU" as const, label: "RU (Русский)" },
                      { id: "TR" as const, label: "TR (Türkçe)" },
                    ].map((langItem) => {
                      const isSelected = showcaseLanguages.includes(langItem.id);
                      return (
                        <button
                          key={langItem.id}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              if (showcaseLanguages.length > 1) {
                                setShowcaseLanguages(
                                  showcaseLanguages.filter((l) => l !== langItem.id)
                                );
                              }
                            } else {
                              setShowcaseLanguages([...showcaseLanguages, langItem.id]);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                            isSelected
                              ? "border-[#1B5888] bg-[#E5EEF6] text-[#1B5888]"
                              : "border-[#E5E3DF] bg-white text-[#4A4A4A] hover:bg-[#F8F7F5]"
                          }`}
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 ${
                              isSelected ? "text-[#1B5888]" : "text-transparent"
                            }`}
                          />
                          <span>{langItem.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <Coins className="w-4 h-4 text-[#1B5888]" />
                      <span className="text-xs font-semibold text-[#1A1A1A]">
                        {t("agency_panel_showcase_currencies_label")}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#666666] mb-3">
                      {t("agency_panel_showcase_currencies_hint")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "EUR" as const, label: t("agency_panel_currency_eur") },
                        { id: "RSD" as const, label: t("agency_panel_currency_rsd") },
                        { id: "USD" as const, label: t("agency_panel_currency_usd") },
                      ].map((curItem) => {
                        const isSelected = showcaseCurrencies.includes(curItem.id);
                        return (
                          <button
                            key={curItem.id}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                if (showcaseCurrencies.length > 1) {
                                  const remaining = showcaseCurrencies.filter(
                                    (c) => c !== curItem.id
                                  );
                                  setShowcaseCurrencies(remaining);
                                  if (showcaseDefaultCurrency === curItem.id) {
                                    setShowcaseDefaultCurrency(remaining[0]);
                                  }
                                }
                              } else {
                                setShowcaseCurrencies([...showcaseCurrencies, curItem.id]);
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                              isSelected
                                ? "border-[#1B5888] bg-[#E5EEF6] text-[#1B5888]"
                                : "border-[#E5E3DF] bg-white text-[#4A4A4A] hover:bg-[#F8F7F5]"
                            }`}
                          >
                            <CheckCircle2
                              className={`w-3.5 h-3.5 ${
                                isSelected ? "text-[#1B5888]" : "text-transparent"
                              }`}
                            />
                            <span>{curItem.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {showcaseCurrencies.length > 1 && (
                    <div className="bg-[#F8F7F5] p-3 rounded-lg border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#4A4A4A]">
                        {t("agency_panel_showcase_default_currency_label")}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {showcaseCurrencies.map((cur) => {
                          const label =
                            cur === "EUR"
                              ? t("agency_panel_currency_eur")
                              : cur === "RSD"
                                ? t("agency_panel_currency_rsd")
                                : t("agency_panel_currency_usd");
                          const isDefault = showcaseDefaultCurrency === cur;
                          return (
                            <button
                              key={cur}
                              type="button"
                              onClick={() => setShowcaseDefaultCurrency(cur)}
                              className={`h-8 px-2.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                                isDefault
                                  ? "bg-[#1B5888] text-white"
                                  : "bg-white border border-[#E5E3DF] text-[#4A4A4A] hover:bg-[#EFECE6]"
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: DOMAIN & URL PUBLISHING */}
        {activeSubTab === "domain" && (
          <section
            aria-labelledby="custom-domain-heading"
            className="bg-white rounded-xl border border-[#E5E3DF] p-6 space-y-6"
          >
            <div className="border-b border-[#E5E3DF] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3
                  id="custom-domain-heading"
                  className="text-base font-semibold text-[#1A1A1A] flex items-center gap-2"
                >
                  <Globe className="w-4 h-4 text-[#1B5888]" />
                  <span>{t("agency_panel_web_address_title")}</span>
                </h3>
                <p className="text-xs text-[#666666] mt-1">
                  {t("agency_panel_web_address_desc")}
                </p>
              </div>
              {agencyCustomDomain && useCustomDomain && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-[#E6F3EA] text-[#2A6E43] border border-[#2A6E43]/20 self-start sm:self-auto">
                  <span className="w-2 h-2 rounded-full bg-[#2A6E43]" />
                  <span className="font-mono">{agencyCustomDomain}</span>
                </span>
              )}
            </div>

            {/* Active Showcase URL Strip */}
            <div className="p-4 rounded-lg bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="block text-[11px] font-medium text-[#666666]">
                  {t("agency_panel_showcase_url_title")}
                </span>
                <span className="block text-xs font-mono text-[#1A1A1A] truncate mt-0.5">
                  {showcaseUrl.startsWith("http")
                    ? showcaseUrl
                    : `https://stanomer.online${showcaseUrl}`}
                </span>
              </div>
              <a
                href={showcaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white border border-[#E5E3DF] hover:bg-[#EFECE6] text-xs font-medium text-[#1A1A1A] transition-colors shrink-0"
              >
                <span>{t("agency_panel_preview_tpl")}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Custom Domain Opt-in */}
            <div className="p-4 rounded-lg bg-[#F8F7F5] border border-[#E5E3DF] flex items-start gap-3">
              <input
                id="use-custom-domain"
                type="checkbox"
                checked={useCustomDomain}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setUseCustomDomain(checked);
                  if (!checked) {
                    setAgencyCustomDomain("");
                    setDnsCheckResult(null);
                  }
                }}
                className="mt-0.5 w-4 h-4 rounded text-[#1B5888] border-[#8A8A8A] focus:ring-2 focus:ring-[#1B5888] cursor-pointer"
              />
              <label htmlFor="use-custom-domain" className="cursor-pointer select-none">
                <span className="block text-xs font-semibold text-[#1A1A1A]">
                  {t("agency_panel_use_custom_domain_checkbox")}
                </span>
                <span className="block text-[11px] text-[#666666] mt-0.5">
                  {t("agency_panel_use_custom_domain_checkbox_desc")}
                </span>
              </label>
            </div>

            {!useCustomDomain && (
              <div className="space-y-2">
                <label
                  htmlFor="prof-slug"
                  className="block text-xs font-medium text-[#4A4A4A]"
                >
                  {t("agency_panel_slug_label")}
                </label>
                <div className="flex items-center h-10 rounded-lg border border-[#E5E3DF] overflow-hidden focus-within:ring-2 focus-within:ring-[#1B5888]/15 focus-within:border-[#1B5888] bg-[#F8F7F5]">
                  <span className="px-3 h-full flex items-center text-xs text-[#666666] font-mono select-none border-r border-[#E5E3DF] shrink-0">
                    stanomer.online/agencija/
                  </span>
                  <input
                    id="prof-slug"
                    type="text"
                    value={agencySlug}
                    onChange={(e) =>
                      setAgencySlug(
                        e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "")
                      )
                    }
                    placeholder="agencija-nekretnine"
                    className="flex-1 h-full px-3 text-sm bg-white focus:outline-none font-mono text-[#1A1A1A]"
                  />
                </div>
                <p className="text-[11px] text-[#666666]">
                  {t("agency_panel_slug_hint")}
                </p>
              </div>
            )}

            {useCustomDomain && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <label
                    htmlFor="prof-custom-domain"
                    className="block text-xs font-medium text-[#4A4A4A]"
                  >
                    {t("agency_panel_custom_domain_label")}
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Globe className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="prof-custom-domain"
                        type="text"
                        value={agencyCustomDomain}
                        onChange={(e) => {
                          const val = e.target.value
                            .toLowerCase()
                            .replace(/^https?:\/\//, "")
                            .replace(/\/.*$/, "")
                            .replace(/:\d+$/, "")
                            .trim();
                          setAgencyCustomDomain(val);
                          setDnsCheckResult(null);
                        }}
                        placeholder={t("agency_panel_custom_domain_placeholder")}
                        className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E5E3DF] text-sm font-mono text-[#1A1A1A] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleVerifyDns}
                      disabled={!agencyCustomDomain.trim() || dnsCheckLoading}
                      className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#1B5888] hover:bg-[#15466d] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${dnsCheckLoading ? "animate-spin" : ""}`}
                      />
                      <span>
                        {dnsCheckLoading
                          ? t("agency_panel_dns_verifying")
                          : t("agency_panel_dns_verify_btn")}
                      </span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#666666]">
                    {t("agency_panel_custom_domain_hint")}
                  </p>

                  {dnsCheckResult && (
                    <div
                      className={`p-3.5 rounded-lg border text-xs flex items-start gap-2.5 ${
                        dnsCheckResult.valid
                          ? "bg-[#E6F3EA] border-[#2A6E43]/20 text-[#2A6E43]"
                          : "bg-[#FBF1DC] border-[#8A5206]/20 text-[#8A5206]"
                      }`}
                    >
                      {dnsCheckResult.valid ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2A6E43] shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-[#8A5206] shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 space-y-1">
                        <p className="font-semibold">
                          {dnsCheckResult.valid
                            ? t("agency_panel_dns_msg_success")
                            : dnsCheckResult.reason === "invalid_domain"
                              ? t("agency_panel_dns_msg_invalid")
                              : dnsCheckResult.reason === "dns_error"
                                ? t("agency_panel_dns_msg_error")
                                : t("agency_panel_dns_msg_not_found")}
                        </p>
                        {dnsCheckResult.valid && (
                          <div className="pt-1 flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] bg-white/70 text-[#2A6E43] px-2 py-0.5 rounded">
                              CNAME &rarr; {dnsCheckResult.expectedTarget || "cname.stanomer.online"}
                            </span>
                            <a
                              href={`https://${agencyCustomDomain}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[#2A6E43] hover:underline font-medium text-[11px]"
                            >
                              <span>https://{agencyCustomDomain}</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* DNS Setup Records */}
                <div className="rounded-lg border border-[#E5E3DF] bg-[#F8F7F5] p-4 space-y-4">
                  <h4 className="text-xs font-semibold text-[#1A1A1A] flex items-center gap-2">
                    <Settings className="w-3.5 h-3.5 text-[#1B5888]" />
                    <span>{t("agency_panel_cname_guide_title")}</span>
                  </h4>

                  <div className="bg-white rounded-lg border border-[#E5E3DF] p-3 space-y-2">
                    <span className="text-xs font-medium text-[#4A4A4A] block">
                      {t("agency_panel_cname_opt1_title")}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className="p-2.5 rounded-md bg-[#F8F7F5] border border-[#E5E3DF]">
                        <span className="text-[11px] text-[#666666] block">
                          {t("agency_panel_cname_type")}
                        </span>
                        <span className="font-mono font-medium text-[#1A1A1A]">CNAME</span>
                      </div>
                      <div className="p-2.5 rounded-md bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-[#666666] block">
                            {t("agency_panel_cname_host")}
                          </span>
                          <span className="font-mono font-medium text-[#1A1A1A]">www</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard("www", "host_www")}
                          className="text-[#1B5888] p-1 rounded hover:bg-[#E5EEF6] cursor-pointer transition-colors"
                        >
                          {copiedField === "host_www" ? (
                            <Check className="w-3.5 h-3.5 text-[#2A6E43]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="p-2.5 rounded-md bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between">
                        <div className="truncate pr-1">
                          <span className="text-[11px] text-[#666666] block">
                            {t("agency_panel_cname_target")}
                          </span>
                          <span className="font-mono font-medium text-[#1A1A1A] truncate block">
                            cname.stanomer.online
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard("cname.stanomer.online", "target_cname")}
                          className="text-[#1B5888] p-1 rounded hover:bg-[#E5EEF6] cursor-pointer transition-colors shrink-0"
                        >
                          {copiedField === "target_cname" ? (
                            <Check className="w-3.5 h-3.5 text-[#2A6E43]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg border border-[#E5E3DF] p-3 space-y-2">
                    <span className="text-xs font-medium text-[#4A4A4A] block">
                      {t("agency_panel_cname_opt2_title")}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className="p-2.5 rounded-md bg-[#F8F7F5] border border-[#E5E3DF]">
                        <span className="text-[11px] text-[#666666] block">
                          {t("agency_panel_cname_type")}
                        </span>
                        <span className="font-mono font-medium text-[#1A1A1A]">A</span>
                      </div>
                      <div className="p-2.5 rounded-md bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-[#666666] block">
                            {t("agency_panel_cname_host")}
                          </span>
                          <span className="font-mono font-medium text-[#1A1A1A]">@</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard("@", "host_apex")}
                          className="text-[#1B5888] p-1 rounded hover:bg-[#E5EEF6] cursor-pointer transition-colors"
                        >
                          {copiedField === "host_apex" ? (
                            <Check className="w-3.5 h-3.5 text-[#2A6E43]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="p-2.5 rounded-md bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-[#666666] block">
                            {t("agency_panel_cname_target")}
                          </span>
                          <span className="font-mono font-medium text-[#1A1A1A]">
                            76.76.21.21
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard("76.76.21.21", "target_ip")}
                          className="text-[#1B5888] p-1 rounded hover:bg-[#E5EEF6] cursor-pointer transition-colors shrink-0"
                        >
                          {copiedField === "target_ip" ? (
                            <Check className="w-3.5 h-3.5 text-[#2A6E43]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-[#4A4A4A] bg-white border border-[#E5E3DF] p-3 rounded-lg">
                    <ShieldCheck className="w-4 h-4 text-[#1B5888] shrink-0" />
                    <span>{t("agency_panel_dns_ssl_note")}</span>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* STICKY SAVE & LIVE SHOWCASE ACTION BAR */}
        <div className="sticky bottom-4 z-20 bg-white/95 backdrop-blur-xs rounded-xl border border-[#E5E3DF] px-5 py-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#666666]">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isReadOnlyPreview
                  ? "bg-amber-600"
                  : isDirty
                    ? "bg-[#1B5888]"
                    : "bg-[#2A6E43]"
              }`}
            />
            <span
              className={
                isReadOnlyPreview
                  ? "font-medium text-amber-800"
                  : isDirty
                    ? "font-medium text-[#1A1A1A]"
                    : undefined
              }
            >
              {isReadOnlyPreview
                ? t("demo_preview_banner_badge")
                : isDirty
                  ? t("agency_settings_unsaved_hint")
                  : t("agency_settings_ready_hint")}
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-10 px-5 rounded-lg bg-[#1B5888] hover:bg-[#15466d] active:bg-[#12406A] disabled:opacity-60 text-white text-xs font-medium cursor-pointer transition-colors"
            >
              {savingProfile ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t("agency_panel_saving")}</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{t("agency_panel_save_all_settings")}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
