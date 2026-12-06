"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronRight, X } from "lucide-react";
import { useLanguage } from "../../../components/LanguageProvider";
import { CleanAgency, loadAgencyById, normalizeCountryCode } from "../directoryUtils";
import { AgencyShowcase, ProfileRequestModal } from "../AgencyShowcaseAndModals";

export function AgencyProfilePageClient({ agency: initialAgency }: { agency: CleanAgency }) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [agency, setAgency] = useState<CleanAgency>(initialAgency);
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [requestAgency, setRequestAgency] = useState<CleanAgency | null>(null);
  const [reqToast, setReqToast] = useState<string | null>(null);

  useEffect(() => {
    setAgency(initialAgency);
    let active = true;
    loadAgencyById(initialAgency.id).then((fresh) => {
      if (active && fresh) setAgency(fresh);
    });
    return () => {
      active = false;
    };
  }, [initialAgency]);

  const agencyCountry = normalizeCountryCode(agency.country);
  const cleanCity = (agency.sehir || "").trim();

  const countryLabel = (() => {
    switch (agencyCountry) {
      case "ME":
        return t("dir_countryME");
      case "BA":
        return t("dir_countryBA");
      case "HR":
        return t("dir_countryHR");
      default:
        return t("dir_countryRS");
    }
  })();

  const handleCopy = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedItem(val);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const showToast = (msg: string) => {
    setReqToast(msg);
    setTimeout(() => setReqToast(null), 5000);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1A1A1A] flex flex-col font-sans">
      <main id="main-content" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16 w-full flex-grow space-y-5">
        {/* Clickable Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs sm:text-sm text-[#575551]">
          <Link
            href="/real-estate-agencies"
            className="hover:text-[#1B5888] hover:underline underline-offset-2 transition-colors"
          >
            {t("dir_title")}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#9C9790] shrink-0" aria-hidden="true" />
          <Link
            href={`/real-estate-agencies?country=${agencyCountry}`}
            className="hover:text-[#1B5888] hover:underline underline-offset-2 transition-colors"
          >
            {countryLabel}
          </Link>
          {cleanCity && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-[#9C9790] shrink-0" aria-hidden="true" />
              <Link
                href={`/real-estate-agencies?country=${agencyCountry}&city=${encodeURIComponent(cleanCity)}`}
                className="hover:text-[#1B5888] hover:underline underline-offset-2 transition-colors"
              >
                {cleanCity}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-[#9C9790] shrink-0" aria-hidden="true" />
          <span aria-current="page" className="text-[#1A1A1A] font-semibold truncate max-w-[260px] sm:max-w-md">
            {agency.acente_adi}
          </span>
        </nav>

        <AgencyShowcase
          agency={agency}
          isModal={false}
          countryLabel={countryLabel}
          copiedItem={copiedItem}
          onCopy={handleCopy}
          onCloseOrReset={() => router.push("/real-estate-agencies")}
          onOpenProfileRequest={setRequestAgency}
          t={t}
        />
      </main>

      <ProfileRequestModal
        agency={requestAgency}
        lang={lang}
        onClose={() => setRequestAgency(null)}
        onSuccess={showToast}
        t={t}
      />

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
        <div className="max-w-5xl mx-auto px-6 text-center space-y-3">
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
