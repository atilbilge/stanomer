"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  CheckCircle2,
  ArrowUpRight,
  X,
  Copy,
  Check,
  Award,
  Zap,
  ArrowLeft,
  Link2,
  Clock,
  ChevronDown,
  Users,
  Languages,
} from "lucide-react";
import {
  CleanAgency,
  PhoneItem,
  normalizeCountryCode,
  getMapsCountryName,
  getAgencyPhoneItems,
  getAgencyBranches,
  getAgencyLanguages,
  getAgencyLanguageLabel,
  AVAILABLE_AGENCY_LANGUAGES,
  getDefaultLanguagesForAgency,
  splitAgencyEmails,
  extractDialablePhone,
  getWhatsAppHref,
  getViberHref,
  parsePhoneDisplay,
  parseCsvList,
  parseWebsites,
  getPrimaryWebsiteHost,
  getAgencyFaviconUrl,
  getAgencyInitials,
  buildAgencySlug,
  sanitizeRichNotes,
} from "./directoryUtils";

export function WhatsAppIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.42-.13-.97-.32-1.67-.62-2.94-1.27-4.86-4.23-5.01-4.43-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.29.59-.37.79-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.04.9 2.19.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.29.15.46.12.63-.07.17-.2.73-.85.93-1.15.2-.29.39-.24.66-.15.27.1 1.72.81 2.01.96.29.15.49.22.56.34.07.12.07.71-.17 1.39Z" />
    </svg>
  );
}

export function ViberIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.4 2C6.7 2 3 5.4 3 10c0 2.4 1 4.5 2.7 6v3.7c0 .3.3.5.6.3l3.1-1.9c.6.1 1.3.2 2 .2 4.7 0 8.6-3.4 8.6-8.3S16.1 2 11.4 2Zm4.7 11.8c-.2.6-1.1 1.1-1.6 1.2-.4.1-.9.1-1.5-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1-1.4-1-2.6 0-1.2.6-1.8.9-2.1.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .5.4.2.5.7 1.7.8 1.9.1.1.1.3 0 .4l-.3.4c-.1.2-.3.3-.4.4-.1.1-.2.3-.1.5.2.3.7 1.1 1.5 1.8 1 .9 1.8 1.2 2.1 1.3.2.1.4.1.5-.1.2-.2.6-.7.8-.9.2-.2.3-.2.6-.1.2.1 1.5.7 1.7.8.2.1.4.2.5.3 0 .1 0 .6-.2 1.2Z" />
    </svg>
  );
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

interface AgencyShowcaseProps {
  agency: CleanAgency;
  isModal: boolean;
  countryLabel: string;
  copiedItem: string | null;
  onCopy: (val: string) => void;
  onCloseOrReset: () => void;
  onOpenProfileRequest: (agency: CleanAgency) => void;
  t: (key: string) => string;
}

export function AgencyShowcase({
  agency,
  isModal,
  countryLabel,
  copiedItem,
  onCopy,
  onCloseOrReset,
  onOpenProfileRequest,
  t,
}: AgencyShowcaseProps) {
  const [showTeamEmails, setShowTeamEmails] = useState(false);
  const [selectedBranchCity, setSelectedBranchCity] = useState<string | null>(null);

  useEffect(() => {
    setShowTeamEmails(false);
    setSelectedBranchCity(null);
  }, [agency.id]);

  const phones = getAgencyPhoneItems(agency);
  const emails = parseCsvList(agency.eposta_adresleri);
  const branches = getAgencyBranches(agency);
  const agencyLanguages = getAgencyLanguages(agency);
  const { officialEmails, teamEmails } = splitAgencyEmails(emails, agency);
  const branchPhoneDigits = new Set(
    branches
      .flatMap((b) => (Array.isArray(b.phones) ? b.phones : []))
      .map((p) => (extractDialablePhone(p) || p).replace(/\D/g, ""))
      .filter(Boolean)
  );
  const branchEmailSet = new Set(
    branches
      .map((b) => (b.email || "").trim().toLowerCase())
      .filter(Boolean)
  );
  const displayPhones =
    branches.length > 0
      ? phones.filter((item) => {
        if (item.is_whatsapp || item.is_viber) return true;
        const digits = (extractDialablePhone(item.phone) || item.phone).replace(/\D/g, "");
        return !digits || !branchPhoneDigits.has(digits);
      })
      : phones;
  const displayOfficialEmails =
    branches.length > 0
      ? officialEmails.filter((email) => !branchEmailSet.has(email.trim().toLowerCase()))
      : officialEmails;
  const hasRightContacts =
    displayPhones.length > 0 || displayOfficialEmails.length > 0 || teamEmails.length > 0;
  const heroPrimaryPhone =
    phones[0]?.phone || branches.find((b) => Array.isArray(b.phones) && b.phones.length > 0)?.phones?.[0] || null;
  const websites = parseWebsites(agency.web_sitesi);
  const primaryWebsite = websites[0]
    ? /^https?:\/\//i.test(websites[0])
      ? websites[0]
      : "https://" + websites[0]
    : null;
  const primaryHost = getPrimaryWebsiteHost(websites);
  const faviconUrl = getAgencyFaviconUrl(websites);
  const brandIconUrl = agency.logo_url || faviconUrl;
  const initials = getAgencyInitials(agency.acente_adi);
  const cleanCity = (agency.sehir || "").trim();
  const agencyCountry = normalizeCountryCode(agency.country);
  const cleanAddress = (agency.adres || "").trim();
  const cleanLongName = (agency.resmi_tam_unvan || "").trim();
  const isPartner = agency.is_partner === true;
  const usesStanomer = agency.uses_stanomer === true;
  const mapsCountry = getMapsCountryName(agencyCountry);
  const mapsQuery = [agency.acente_adi, cleanAddress, cleanCity, mapsCountry]
    .filter(Boolean)
    .join(", ");
  const mapsHref = mapsQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`
    : null;
  const hasAnyContact =
    phones.length > 0 ||
    emails.length > 0 ||
    websites.length > 0 ||
    branches.length > 0 ||
    agencyLanguages.length > 0;
  const showRightColumn = hasRightContacts || !hasAnyContact;
  const richNotesHtml = sanitizeRichNotes(agency.notes);
  const profilePath = `/real-estate-agencies/${buildAgencySlug(agency)}`;
  const profileUrl = `https://www.stanomer.online${profilePath}`;
  const isProfileUrlCopied = copiedItem === profileUrl;

  const renderEmailRow = (email: string, key: string) => (
    <div
      key={key}
      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8F7F5] hover:bg-white border border-[#E5E3DF] transition-colors"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-white border border-[#E5E3DF] flex items-center justify-center flex-shrink-0">
          <Mail className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
        </div>
        <span className="font-medium text-[#1A1A1A] text-sm truncate">{email}</span>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          type="button"
          onClick={() => onCopy(email)}
          className={`w-9 h-9 rounded-lg bg-white hover:bg-[#F1EFEA] border border-[#E5E3DF] text-[#575551] hover:text-[#1A1A1A] inline-flex items-center justify-center transition-colors cursor-pointer ${focusRing}`}
          title={copiedItem === email ? t("dir_copiedAction") : t("dir_copyAction")}
          aria-label={copiedItem === email ? t("dir_copiedAction") : t("dir_copyAction")}
        >
          {copiedItem === email ? (
            <Check className="w-4 h-4 text-[#2A6E43]" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
        <a
          href={`mailto:${email}`}
          className={`h-9 px-3 rounded-lg bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${focusRing}`}
        >
          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t("dir_emailAction")}</span>
        </a>
      </div>
    </div>
  );

  return (
    <div
      className={`bg-white rounded-[16px] overflow-hidden border ${usesStanomer
          ? "border-[#E0A63A] ring-1 ring-[#FBF1DC]"
          : isPartner
            ? "border-[#CFCBC4]"
            : "border-[#E5E3DF]"
        } ${isModal ? "shadow-xl" : "shadow-sm"}`}
    >
      {/* Clean Institutional Header */}
      <div className="bg-[#12406A] text-white px-6 sm:px-8 py-6 sm:py-7 border-b border-[#0E3152]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          {isModal ? (
            <span className="text-xs font-medium text-[#C8DDF0]">
              {t("dir_previewDirectoryLabel")}
            </span>
          ) : (
            <button
              type="button"
              onClick={onCloseOrReset}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors cursor-pointer ${focusRing}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("dir_previewAllAgencies")}</span>
            </button>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onCopy(profileUrl)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-medium transition-colors cursor-pointer ${focusRing}`}
            >
              {isProfileUrlCopied ? (
                <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              ) : (
                <Link2 className="w-3.5 h-3.5 text-[#C8DDF0]" aria-hidden="true" />
              )}
              <span>{isProfileUrlCopied ? t("dir_previewLinkCopied") : t("dir_previewShareLink")}</span>
            </button>
            {isModal && (
              <Link
                href={profilePath}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white text-[#12406A] hover:bg-[#E5EEF6] text-xs font-semibold transition-colors ${focusRing}`}
              >
                <span>{t("dir_view_profile")}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-[#E6F3EA] text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              <span>{t("dir_verifiedBadge")}</span>
            </span>
            {isModal && (
              <button
                type="button"
                onClick={onCloseOrReset}
                aria-label={t("dir_close")}
                className={`w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors cursor-pointer ${focusRing}`}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            {brandIconUrl ? (
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white p-2 flex items-center justify-center flex-shrink-0 overflow-hidden">
                <img
                  src={brandIconUrl}
                  alt={agency.acente_adi}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (faviconUrl && img.dataset.fallbackTried !== "1" && img.src !== faviconUrl) {
                      img.dataset.fallbackTried = "1";
                      img.src = faviconUrl;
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
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center flex-shrink-0 text-white font-semibold text-lg tracking-tight ${brandIconUrl ? "hidden" : ""
                }`}
            >
              {initials || <Building2 className="w-7 h-7 text-[#C8DDF0]" aria-hidden="true" />}
            </div>

            <div className="min-w-0 space-y-1.5">
              {(usesStanomer || isPartner) && (
                <div className="flex flex-wrap items-center gap-2">
                  {usesStanomer && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#FBF1DC] text-[#8A5206]">
                      <Zap className="w-3.5 h-3.5 fill-[#E0A63A] text-[#8A5206]" aria-hidden="true" />
                      <span>{t("dir_stanomerBadge")}</span>
                    </span>
                  )}
                  {isPartner && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-white/15 text-white border border-white/20">
                      <Award className="w-3.5 h-3.5 text-[#E0A63A]" aria-hidden="true" />
                      <span>{t("dir_partnerBadge")}</span>
                    </span>
                  )}
                </div>
              )}

              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-tight break-words">
                {agency.acente_adi}
              </h2>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#D8E7F5]">
                {(cleanCity || countryLabel) && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#C8DDF0]" aria-hidden="true" />
                    <span>{cleanCity ? `${cleanCity}, ${countryLabel}` : countryLabel}</span>
                    {branches.length > 1 && (
                      <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded-md bg-white/15 border border-white/20 text-[11px] font-semibold text-white">
                        {branches.length} {t("dir_branchesShort")}
                      </span>
                    )}
                  </span>
                )}
                {primaryHost && primaryWebsite && (
                  <a
                    href={primaryWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#C8DDF0]" aria-hidden="true" />
                    <span>{primaryHost}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            {heroPrimaryPhone && (
              <a
                href={`tel:${extractDialablePhone(heroPrimaryPhone) || heroPrimaryPhone.replace(/\s+/g, "")}`}
                className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-white hover:bg-[#F8F7F5] text-[#12406A] font-semibold text-xs sm:text-sm transition-colors ${focusRing}`}
              >
                <Phone className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                <span>{t("dir_callAction")}</span>
              </a>
            )}
            {primaryWebsite && (
              <a
                href={primaryWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-white/12 hover:bg-white/20 text-white border border-white/20 font-medium text-xs sm:text-sm transition-colors ${focusRing}`}
              >
                <span>{t("dir_previewVisitWebsite")}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Verified Channels Summary Strip */}
      {hasAnyContact && (
        <div className="px-6 sm:px-8 py-3 bg-[#F1EFEA] border-b border-[#E5E3DF] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-medium text-[#575551]">{t("dir_previewChannelsLabel")}</span>
          <div className="flex flex-wrap items-center gap-2">
            {branches.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E5E3DF] text-[#12406A] font-medium">
                <Building2 className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                <span>
                  {branches.length} {t("dir_branchesShort")}
                </span>
              </span>
            )}
            {phones.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E5E3DF] text-[#1A1A1A] font-mono tabular-nums font-medium">
                <Phone className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                <span>{phones.length}</span>
              </span>
            )}
            {emails.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E5E3DF] text-[#1A1A1A] font-mono tabular-nums font-medium">
                <Mail className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                <span>{emails.length}</span>
              </span>
            )}
            {websites.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E5E3DF] text-[#1A1A1A] font-medium">
                <Globe className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                <span>{primaryHost || websites[0]}</span>
              </span>
            )}
            {agencyLanguages.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E5E3DF] text-[#12406A] font-medium">
                <Languages className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                <span>{agencyLanguages.map((code) => getAgencyLanguageLabel(code, t)).join(" · ")}</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Rich Notes / About (Top Position for All Agencies) */}
      {richNotesHtml && (
        <div className="px-6 sm:px-8 pt-6 bg-white">
          <div className="p-5 sm:p-6 rounded-xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-2.5">
            <span className="text-xs font-medium text-[#575551] block">{t("dir_previewAboutLabel")}</span>
            <div
              className="text-sm text-[#4A4A4A] leading-relaxed space-y-2.5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#1A1A1A] [&_h4]:text-sm [&_h4]:font-semibold [&_h4]:text-[#1A1A1A] [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_strong]:font-semibold [&_strong]:text-[#1A1A1A] [&_blockquote]:border-l-2 [&_blockquote]:border-[#1B5888] [&_blockquote]:pl-3 [&_blockquote]:text-[#575551]"
              dangerouslySetInnerHTML={{ __html: richNotesHtml }}
            />
          </div>
        </div>
      )}

      {/* Two-Column Body */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 bg-white">
        <div className={`${showRightColumn ? "lg:col-span-5" : "lg:col-span-12"} space-y-4`}>
          {cleanLongName && cleanLongName !== agency.acente_adi && (
            <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-1">
              <span className="text-xs font-medium text-[#575551]">{t("dir_previewOfficialNameLabel")}</span>
              <p className="text-sm font-medium text-[#1A1A1A] leading-relaxed">{cleanLongName}</p>
            </div>
          )}

          {branches.length > 0 ? (
            <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1A1A1A]">{t("dir_branchesTitle")}</span>
                  <span className="text-[11px] font-mono font-semibold text-[#12406A] bg-[#E5EEF6] px-2 py-0.5 rounded-md tabular-nums">
                    {branches.length}
                  </span>
                </div>
                <p className="text-[11px] text-[#575551] leading-snug">
                  {t("dir_branchesSubtitle")}
                </p>
              </div>

              {branches.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedBranchCity(null)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${focusRing} ${selectedBranchCity === null
                        ? "bg-[#1B5888] text-white shadow-2xs"
                        : "bg-white text-[#4A4A4A] hover:text-[#1A1A1A] border border-[#E5E3DF]"
                      }`}
                  >
                    {t("dir_branchesAll")} ({branches.length})
                  </button>
                  {branches.map((branch, cIdx) => {
                    const isSelected = selectedBranchCity === branch.city;
                    return (
                      <button
                        key={`bf-${branch.id ?? branch.city}-${cIdx}`}
                        type="button"
                        onClick={() => setSelectedBranchCity(isSelected ? null : branch.city)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 ${focusRing} ${isSelected
                            ? "bg-[#1B5888] text-white shadow-2xs"
                            : "bg-white text-[#4A4A4A] hover:text-[#1A1A1A] border border-[#E5E3DF]"
                          }`}
                      >
                        <span>{branch.city}</span>
                        {branch.is_hq && (
                          <span
                            className={`text-[9px] uppercase tracking-wider px-1 rounded ${isSelected ? "bg-white/20 text-white" : "bg-[#E5EEF6] text-[#12406A]"
                              }`}
                          >
                            {t("dir_branchHqBadge")}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className={!showRightColumn && branches.length > 1 && selectedBranchCity === null ? "grid grid-cols-1 md:grid-cols-2 gap-2.5" : "space-y-2.5"}>
                {branches
                  .filter((b) => !selectedBranchCity || b.city === selectedBranchCity)
                  .map((branch, idx) => {
                    const branchAddressLine = [branch.address, branch.city].filter(Boolean).join(", ");
                    const branchMapsHref = branchAddressLine
                      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${agency.acente_adi}, ${branchAddressLine}, ${mapsCountry}`
                      )}`
                      : null;
                    const branchPhones = Array.isArray(branch.phones) ? branch.phones.filter(Boolean) : [];
                    return (
                      <div
                        key={branch.id ?? `${branch.city}-${idx}`}
                        className={`p-3 rounded-lg border space-y-2 ${branch.is_hq
                            ? "bg-[#F4F8FC] border-[#1B5888]/30"
                            : "bg-white border-[#E5E3DF]"
                          }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <MapPin className="w-3.5 h-3.5 text-[#1B5888] shrink-0" aria-hidden="true" />
                            <span className="text-xs font-bold text-[#1A1A1A] truncate">
                              {branch.label || branch.city}
                            </span>
                          </div>
                          {branch.is_hq && (
                            <span className="px-1.5 py-0.5 rounded bg-[#E5EEF6] text-[#12406A] text-[10px] font-semibold shrink-0">
                              {t("dir_branchHqBadge")}
                            </span>
                          )}
                        </div>

                        {branch.address && (
                          <div className="flex items-start justify-between gap-2 text-xs text-[#4A4A4A]">
                            <span className="leading-snug">
                              {branch.address}
                              {branch.city && !branch.address.toLowerCase().includes(branch.city.toLowerCase())
                                ? `, ${branch.city}`
                                : ""}
                            </span>
                            {branchMapsHref && (
                              <a
                                href={branchMapsHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#1B5888] hover:text-[#12406A] shrink-0 rounded ${focusRing}`}
                                title={t("dir_previewOpenMap")}
                                aria-label={`${t("dir_previewOpenMap")} (${branch.city})`}
                              >
                                <span>{t("dir_previewOpenMap")}</span>
                                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        )}

                        {branch.working_hours && (
                          <p className="text-[11px] text-[#575551] inline-flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-[#8A8A8A] shrink-0" aria-hidden="true" />
                            <span>{branch.working_hours}</span>
                          </p>
                        )}

                        {(branchPhones.length > 0 || branch.email) && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            {branchPhones.map((ph, pIdx) => {
                              const dial = extractDialablePhone(ph) || ph.replace(/\s+/g, "");
                              return (
                                <a
                                  key={`bp-${pIdx}`}
                                  href={`tel:${dial}`}
                                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F8F7F5] hover:bg-[#E5EEF6] border border-[#E5E3DF] text-[11px] font-mono text-[#1A1A1A] hover:text-[#12406A] transition-colors ${focusRing}`}
                                >
                                  <Phone className="w-3 h-3 text-[#1B5888]" aria-hidden="true" />
                                  <span>{ph}</span>
                                </a>
                              );
                            })}
                            {branch.email && (
                              <a
                                href={`mailto:${branch.email}`}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F8F7F5] hover:bg-[#E5EEF6] border border-[#E5E3DF] text-[11px] font-medium text-[#1A1A1A] hover:text-[#12406A] transition-colors max-w-full ${focusRing}`}
                              >
                                <Mail className="w-3 h-3 text-[#1B5888] shrink-0" aria-hidden="true" />
                                <span className="truncate">{branch.email}</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : (
            (cleanAddress || cleanCity) && (
              <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-2.5">
                <span className="text-xs font-medium text-[#575551] block">{t("dir_previewAddressLabel")}</span>
                <p className="text-sm text-[#1A1A1A] flex items-start gap-2 leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#1B5888] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{cleanAddress || cleanCity}</span>
                </p>
                {mapsHref && (
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5888] hover:text-[#12406A] transition-colors rounded ${focusRing}`}
                  >
                    <span>{t("dir_previewOpenMap")}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )
          )}

          {agencyLanguages.length > 0 && (
            <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-2.5">
              <span className="text-xs font-medium text-[#575551] flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                <span>{t("dir_languagesLabel")}</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {agencyLanguages.map((code) => (
                  <span
                    key={code}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#E5E3DF] text-xs font-semibold text-[#1A1A1A]"
                  >
                    <span>{getAgencyLanguageLabel(code, t)}</span>
                    <span className="text-[10px] font-mono text-[#666666]">{code}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {websites.length > 0 && (
            <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-2.5">
              <span className="text-xs font-medium text-[#575551] block">{t("dir_previewWebsiteLabel")}</span>
              <div className="flex flex-wrap gap-2">
                {websites.map((web, idx) => (
                  <a
                    key={idx}
                    href={/^https?:\/\//i.test(web) ? web : "https://" + web}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white hover:bg-[#1B5888] text-[#1A1A1A] hover:text-white border border-[#E5E3DF] hover:border-[#1B5888] text-xs sm:text-sm font-medium transition-colors max-w-full group/sweb ${focusRing}`}
                  >
                    <Globe className="w-4 h-4 text-[#1B5888] group-hover/sweb:text-white flex-shrink-0 transition-colors" aria-hidden="true" />
                    <span className="truncate">{web.replace(/^https?:\/\//i, "").replace(/\/$/, "")}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-70 flex-shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {showRightColumn && (
          <div className="lg:col-span-7 space-y-3">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-[#575551] block">
                {branches.length > 0 ? t("dir_generalContactsLabel") : t("dir_previewContactLabel")}
              </span>
              {branches.length > 0 && (
                <p className="text-[11px] text-[#666666] leading-snug">
                  {t("dir_branchContactsNote")}
                </p>
              )}
            </div>

            {!hasAnyContact && (
              <div className="p-5 rounded-xl bg-[#F8F7F5] border border-[#E5E3DF] text-xs sm:text-sm text-[#575551]">
                {t("dir_previewNoContact")}
              </div>
            )}

            {displayPhones.length > 0 && (
              <div className="space-y-2">
                {displayPhones.map((phoneItem, idx) => {
                  const parsed = parsePhoneDisplay(phoneItem.phone);
                  const dialable = extractDialablePhone(phoneItem.phone) || parsed.number.replace(/\s+/g, "");
                  const waHref = phoneItem.is_whatsapp ? getWhatsAppHref(phoneItem.phone) : null;
                  const viberHref = phoneItem.is_viber ? getViberHref(phoneItem.phone) : null;
                  return (
                    <div
                      key={`p-${idx}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-xl bg-[#F8F7F5] hover:bg-white border border-[#E5E3DF] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-white border border-[#E5E3DF] flex items-center justify-center flex-shrink-0">
                          <Phone className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-mono font-medium text-[#1A1A1A] text-sm tabular-nums block truncate">
                            {parsed.number}
                          </span>
                          {parsed.note && (
                            <span className="text-xs text-[#575551] block truncate">{parsed.note}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => onCopy(parsed.number)}
                          className={`w-9 h-9 rounded-lg bg-white hover:bg-[#F1EFEA] border border-[#E5E3DF] text-[#575551] hover:text-[#1A1A1A] inline-flex items-center justify-center transition-colors cursor-pointer ${focusRing}`}
                          title={copiedItem === parsed.number ? t("dir_copiedAction") : t("dir_copyAction")}
                          aria-label={copiedItem === parsed.number ? t("dir_copiedAction") : t("dir_copyAction")}
                        >
                          {copiedItem === parsed.number ? (
                            <Check className="w-4 h-4 text-[#2A6E43]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`h-9 px-2.5 rounded-lg bg-[#2A6E43] hover:bg-[#1f5533] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${focusRing}`}
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>{t("dir_profileReqChannelWhatsapp")}</span>
                          </a>
                        )}
                        {viberHref && (
                          <a
                            href={viberHref}
                            className={`h-9 px-2.5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${focusRing}`}
                          >
                            <ViberIcon className="w-3.5 h-3.5" />
                            <span>{t("dir_profileReqChannelViber")}</span>
                          </a>
                        )}
                        <a
                          href={`tel:${dialable}`}
                          className={`h-9 px-3 rounded-lg bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${focusRing}`}
                        >
                          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t("dir_callAction")}</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {displayOfficialEmails.length > 0 && (
              <div className="space-y-2">
                {displayOfficialEmails.map((email, idx) => renderEmailRow(email, `eo-${idx}`))}
              </div>
            )}

            {teamEmails.length > 0 && (
              <div className="pt-1 space-y-2">
                <button
                  type="button"
                  onClick={() => setShowTeamEmails((prev) => !prev)}
                  aria-expanded={showTeamEmails}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F5] hover:bg-[#E5EEF6]/60 border border-[#E5E3DF] flex items-center justify-between gap-2 text-xs font-semibold text-[#12406A] transition-colors cursor-pointer ${focusRing}`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                    <span>
                      {showTeamEmails ? t("dir_teamEmailsHide") : t("dir_teamEmailsShow")} ({teamEmails.length})
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#575551] transition-transform duration-150 ${showTeamEmails ? "rotate-180" : "rotate-0"
                      }`}
                    aria-hidden="true"
                  />
                </button>
                {showTeamEmails && (
                  <div className="space-y-2">
                    {teamEmails.map((email, idx) => renderEmailRow(email, `et-${idx}`))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Owner Footer Strip */}
      <div className="px-6 sm:px-8 py-4 bg-[#F1EFEA] border-t border-[#E5E3DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs sm:text-sm font-semibold text-[#1A1A1A]">{t("dir_previewOwnerPrompt")}</p>
          <p className="text-xs text-[#575551]">{t("dir_previewOwnerSub")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => onOpenProfileRequest(agency)}
            className={`min-h-[38px] px-3.5 py-2 rounded-[10px] bg-white hover:bg-[#F8F7F5] border border-[#E5E3DF] hover:border-[#CFCBC4] text-[#4A4A4A] hover:text-[#1A1A1A] text-xs font-medium transition-colors cursor-pointer ${focusRing}`}
          >
            {t("dir_profileReqTrigger")}
          </button>
          {!isPartner && !usesStanomer && (
            <Link
              href="/agencies"
              className={`group min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white text-xs font-semibold shadow-[0_1px_2px_rgba(14,49,82,0.18),0_3px_10px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 ${focusRing}`}
            >
              <span>{t("dir_ctaButton")}</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export interface ContactModalState {
  isOpen: boolean;
  type: "phone" | "email";
  agencyName: string;
  items: string[];
  phoneItems?: PhoneItem[];
}

export function ContactModal({
  modal,
  copiedItem,
  onCopy,
  onClose,
  t,
}: {
  modal: ContactModalState;
  copiedItem: string | null;
  onCopy: (val: string) => void;
  onClose: () => void;
  t: (key: string) => string;
}) {
  if (!modal.isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-[#1A1A1A]/50 backdrop-blur-xs z-[2000] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white rounded-[14px] max-w-md w-full p-6 shadow-xl border border-[#E5E3DF] space-y-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E3DF] pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[#F1EFEA] text-[#1B5888] border border-[#E5E3DF] shrink-0">
              {modal.type === "phone" ? (
                <Phone className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Mail className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-[#1A1A1A] text-base">
                {modal.type === "phone" ? t("dir_phoneModalTitle") : t("dir_emailModalTitle")}
              </h3>
              <p className="text-xs text-[#575551] truncate">{modal.agencyName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("dir_close")}
            className={`w-9 h-9 rounded-lg text-[#575551] hover:text-[#1A1A1A] hover:bg-[#F1EFEA] inline-flex items-center justify-center transition-colors cursor-pointer ${focusRing}`}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {modal.items.map((item, idx) => {
            const phoneMeta = modal.type === "phone" ? modal.phoneItems?.[idx] : undefined;
            const parsedPhone = modal.type === "phone" ? parsePhoneDisplay(item) : null;
            const displayValue = parsedPhone ? parsedPhone.number : item;
            const dialable =
              modal.type === "phone"
                ? extractDialablePhone(item) || displayValue.replace(/\s+/g, "")
                : "";
            const waHref = phoneMeta?.is_whatsapp ? getWhatsAppHref(item) : null;
            const viberHref = phoneMeta?.is_viber ? getViberHref(item) : null;

            return (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-[#F8F7F5] rounded-xl border border-[#E5E3DF] hover:bg-white transition-colors gap-2.5"
              >
                <div className="min-w-0">
                  <span
                    className={`font-medium text-[#1A1A1A] text-sm block ${modal.type === "phone" ? "font-mono tabular-nums" : "truncate"
                      }`}
                  >
                    {displayValue}
                  </span>
                  {parsedPhone?.note && (
                    <span className="text-xs text-[#575551] block truncate">{parsedPhone.note}</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => onCopy(displayValue)}
                    className={`w-8 h-8 rounded-lg bg-white hover:bg-[#F1EFEA] border border-[#E5E3DF] text-[#575551] hover:text-[#1A1A1A] inline-flex items-center justify-center transition-colors cursor-pointer ${focusRing}`}
                    title={copiedItem === displayValue ? t("dir_copiedAction") : t("dir_copyAction")}
                    aria-label={copiedItem === displayValue ? t("dir_copiedAction") : t("dir_copyAction")}
                  >
                    {copiedItem === displayValue ? (
                      <Check className="w-3.5 h-3.5 text-[#2A6E43]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>

                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`h-8 px-2.5 rounded-lg bg-[#2A6E43] hover:bg-[#1f5533] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${focusRing}`}
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      <span>{t("dir_profileReqChannelWhatsapp")}</span>
                    </a>
                  )}
                  {viberHref && (
                    <a
                      href={viberHref}
                      className={`h-8 px-2.5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${focusRing}`}
                    >
                      <ViberIcon className="w-3.5 h-3.5" />
                      <span>{t("dir_profileReqChannelViber")}</span>
                    </a>
                  )}

                  {modal.type === "phone" ? (
                    <a
                      href={`tel:${dialable}`}
                      className={`h-8 px-3 rounded-lg bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${focusRing}`}
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t("dir_callAction")}</span>
                    </a>
                  ) : (
                    <a
                      href={`mailto:${item}`}
                      className={`h-8 px-3 rounded-lg bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${focusRing}`}
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t("dir_emailAction")}</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className={`w-full min-h-[42px] py-2.5 bg-[#F1EFEA] hover:bg-[#E5E3DF] text-[#1A1A1A] font-medium text-sm rounded-[10px] transition-colors cursor-pointer ${focusRing}`}
        >
          {t("dir_close")}
        </button>
      </div>
    </div>
  );
}

export function ProfileRequestModal({
  agency,
  lang,
  onClose,
  onSuccess,
  t,
}: {
  agency: CleanAgency | null;
  lang: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
  t: (key: string) => string;
}) {
  const [reqType, setReqType] = useState<"UPDATE" | "REMOVE">("UPDATE");
  const [reqChannel, setReqChannel] = useState<"EMAIL" | "VIBER" | "WHATSAPP">("EMAIL");
  const [reqContact, setReqContact] = useState("");
  const [reqWebsite, setReqWebsite] = useState("");
  const [reqLanguages, setReqLanguages] = useState<string[]>([]);
  const [reqMessage, setReqMessage] = useState("");
  const [reqHoneypot, setReqHoneypot] = useState("");
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqError, setReqError] = useState<string | null>(null);

  useEffect(() => {
    if (!agency) return;
    setReqType("UPDATE");
    setReqContact("");
    setReqWebsite("");
    setReqLanguages(getDefaultLanguagesForAgency(agency));
    setReqMessage("");
    setReqError(null);
  }, [agency]);

  if (!agency) return null;

  const toggleLanguage = (code: string) => {
    setReqLanguages((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reqSubmitting) return;

    const trimmedContact = reqContact.trim();
    if (!trimmedContact) {
      setReqError(t("dir_profileReqErrContact"));
      return;
    }

    setReqSubmitting(true);
    setReqError(null);
    try {
      const res = await fetch("/api/agency-profile-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agency_id: agency.id,
          agency_name: agency.acente_adi,
          request_type: reqType,
          contact_channel: reqChannel,
          contact_info: trimmedContact,
          website_url: reqType === "UPDATE" ? reqWebsite.trim() || null : null,
          languages_spoken: reqType === "UPDATE" ? reqLanguages : [],
          message: reqMessage.trim() || null,
          locale: lang,
          honeypot: reqHoneypot,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setReqError(json?.error || t("dir_profileReqErrGeneric"));
        setReqSubmitting(false);
        return;
      }
      setReqSubmitting(false);
      onSuccess(t("dir_profileReqSuccess"));
      onClose();
    } catch {
      setReqError(t("dir_profileReqErrGeneric"));
      setReqSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-[#1A1A1A]/50 backdrop-blur-xs z-[2000] flex items-center justify-center p-4"
      onClick={() => !reqSubmitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white rounded-[14px] max-w-md w-full p-6 shadow-xl border border-[#E5E3DF] space-y-4 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E3DF] pb-3">
          <div className="min-w-0">
            <h3 className="font-semibold text-[#1A1A1A] text-base">{t("dir_profileReqTitle")}</h3>
            <p className="text-xs text-[#575551] mt-0.5 truncate">
              {t("dir_profileReqAgencyLabel")}:{" "}
              <span className="font-semibold text-[#1A1A1A]">{agency.acente_adi}</span>{" "}
              <span className="font-mono text-[#575551]">#{agency.id}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={reqSubmitting}
            onClick={onClose}
            aria-label={t("dir_close")}
            className={`w-9 h-9 rounded-lg text-[#575551] hover:text-[#1A1A1A] hover:bg-[#F1EFEA] inline-flex items-center justify-center transition-colors cursor-pointer ${focusRing}`}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="company_fax"
            value={reqHoneypot}
            onChange={(e) => setReqHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4A4A]">
              {t("dir_profileReqTypeLabel")}
            </label>
            <div className="grid grid-cols-1 gap-2">
              <label
                className={`flex items-center gap-2.5 p-2.5 rounded-[10px] border text-xs font-medium cursor-pointer transition-colors ${reqType === "UPDATE"
                    ? "border-[#1B5888] bg-[#E5EEF6]/60 text-[#12406A]"
                    : "border-[#E5E3DF] bg-white text-[#4A4A4A] hover:bg-[#F8F7F5]"
                  }`}
              >
                <input
                  type="radio"
                  name="request_type"
                  value="UPDATE"
                  checked={reqType === "UPDATE"}
                  onChange={() => setReqType("UPDATE")}
                  className="accent-[#1B5888]"
                />
                <span>{t("dir_profileReqTypeUpdate")}</span>
              </label>
              <label
                className={`flex items-center gap-2.5 p-2.5 rounded-[10px] border text-xs font-medium cursor-pointer transition-colors ${reqType === "REMOVE"
                    ? "border-[#B5432E] bg-[#FBEAE6]/70 text-[#A33C29]"
                    : "border-[#E5E3DF] bg-white text-[#4A4A4A] hover:bg-[#F8F7F5]"
                  }`}
              >
                <input
                  type="radio"
                  name="request_type"
                  value="REMOVE"
                  checked={reqType === "REMOVE"}
                  onChange={() => setReqType("REMOVE")}
                  className="accent-[#B5432E]"
                />
                <span>{t("dir_profileReqTypeRemove")}</span>
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4A4A]">
              {t("dir_profileReqChannelLabel")}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["EMAIL", "VIBER", "WHATSAPP"] as const).map((ch) => {
                const label =
                  ch === "EMAIL"
                    ? t("dir_profileReqChannelEmail")
                    : ch === "VIBER"
                      ? t("dir_profileReqChannelViber")
                      : t("dir_profileReqChannelWhatsapp");
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setReqChannel(ch);
                      setReqError(null);
                    }}
                    className={`min-h-[38px] py-2 px-2 rounded-[10px] border text-xs font-semibold transition-colors cursor-pointer ${focusRing} ${reqChannel === ch
                        ? "border-[#1B5888] bg-[#1B5888] text-white"
                        : "border-[#E5E3DF] bg-white text-[#4A4A4A] hover:bg-[#F8F7F5]"
                      }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="profile-req-contact" className="block text-xs font-medium text-[#4A4A4A]">
              {t("dir_profileReqContactLabel")} <span className="text-[#B5432E]">*</span>
            </label>
            <input
              id="profile-req-contact"
              type={reqChannel === "EMAIL" ? "email" : "text"}
              required
              value={reqContact}
              onChange={(e) => {
                setReqContact(e.target.value);
                if (reqError) setReqError(null);
              }}
              placeholder={
                reqChannel === "EMAIL"
                  ? t("dir_profileReqContactPlaceholderEmail")
                  : t("dir_profileReqContactPlaceholderPhone")
              }
              className="w-full min-h-[42px] px-3 py-2 rounded-[10px] border border-[#E5E3DF] text-sm text-[#1A1A1A] placeholder-[#575551] focus:outline-none focus:ring-2 focus:ring-[#1B5888]/30 focus:border-[#1B5888]"
            />
          </div>

          {reqType === "UPDATE" && (
            <div className="space-y-1">
              <label htmlFor="profile-req-website" className="block text-xs font-medium text-[#4A4A4A]">
                {t("dir_profileReqWebsiteLabel")}
              </label>
              <input
                id="profile-req-website"
                type="text"
                value={reqWebsite}
                onChange={(e) => setReqWebsite(e.target.value)}
                placeholder={t("dir_profileReqWebsitePlaceholder")}
                className="w-full min-h-[42px] px-3 py-2 rounded-[10px] border border-[#E5E3DF] text-sm text-[#1A1A1A] placeholder-[#575551] focus:outline-none focus:ring-2 focus:ring-[#1B5888]/30 focus:border-[#1B5888]"
              />
            </div>
          )}

          {reqType === "UPDATE" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-medium text-[#4A4A4A]">
                  {t("dir_profileReqLanguagesLabel")}
                </label>
                {reqLanguages.length > 0 && (
                  <span className="text-[11px] font-mono font-semibold text-[#1B5888]">
                    {reqLanguages.length}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_AGENCY_LANGUAGES.map((code) => {
                  const selected = reqLanguages.includes(code);
                  return (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleLanguage(code)}
                      className={`min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-colors cursor-pointer ${focusRing} ${
                        selected
                          ? "border-[#1B5888] bg-[#E5EEF6] text-[#12406A]"
                          : "border-[#E5E3DF] bg-[#FAF9F7] text-[#4A4A4A] hover:border-[#CFCBC4] hover:bg-[#F1EFEA]"
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 text-[#1B5888]" aria-hidden="true" />}
                      <span>{getAgencyLanguageLabel(code, t)}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#575551] leading-snug">
                {t("dir_profileReqLanguagesHint")}
              </p>
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor="profile-req-message" className="block text-xs font-medium text-[#4A4A4A]">
              {t("dir_profileReqMessageLabel")}
            </label>
            <textarea
              id="profile-req-message"
              rows={3}
              value={reqMessage}
              onChange={(e) => setReqMessage(e.target.value)}
              placeholder={t("dir_profileReqMessagePlaceholder")}
              className="w-full px-3 py-2 rounded-[10px] border border-[#E5E3DF] text-sm text-[#1A1A1A] placeholder-[#575551] focus:outline-none focus:ring-2 focus:ring-[#1B5888]/30 focus:border-[#1B5888] resize-none"
            />
          </div>

          {reqError && (
            <p className="text-xs font-medium text-[#A33C29] bg-[#FBEAE6] border border-[#B5432E]/25 rounded-lg px-3 py-2">
              {reqError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={reqSubmitting}
              onClick={onClose}
              className={`min-h-[40px] px-4 py-2 rounded-[10px] bg-[#F1EFEA] hover:bg-[#E5E3DF] text-[#1A1A1A] text-xs font-semibold transition-colors cursor-pointer ${focusRing}`}
            >
              {t("dir_close")}
            </button>
            <button
              type="submit"
              disabled={reqSubmitting}
              className={`min-h-[40px] px-4 py-2 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer ${focusRing}`}
            >
              {reqSubmitting ? t("dir_profileReqSubmitting") : t("dir_profileReqSubmit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
