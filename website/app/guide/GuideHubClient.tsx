"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../components/LanguageProvider";
import { allGuides } from "./guideData";
import { BookOpen, ArrowRight, Globe2, ChevronDown, ChevronUp } from "lucide-react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

export function GuideHubClient() {
  const { lang, t } = useLanguage();
  const [showOtherLangs, setShowOtherLangs] = useState(false);

  const primaryGuides = allGuides.filter((g) => g.lang === lang);
  const otherGuides = allGuides.filter((g) => g.lang !== lang);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#F8F7F5] text-[#1A1A1A] selection:bg-[#1B5888] selection:text-white">
      <div className="h-[80px]" aria-hidden="true" />

      {/* Editorial Header */}
      <header className="bg-white border-b border-[#E5E3DF] py-10 sm:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5888]">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("guide_hub_tag")}</span>
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight leading-[1.15]">
            {t("guide_hub_title")}
          </h1>
          <p className="text-sm sm:text-base text-[#4A4A4A] max-w-2xl leading-relaxed">
            {t("guide_hub_sub")}
          </p>
        </div>
      </header>

      <main id="main-content" className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Primary Matching Guides */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-semibold text-[#1A1A1A] tracking-tight">
              {t("guide_hub_featured")}
            </h2>
            <span className="font-mono tabular-nums text-xs font-medium text-[#575551]">
              {String(primaryGuides.length).padStart(2, "0")}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {primaryGuides.map((guide) => (
              <Link
                key={guide.path}
                href={guide.path}
                className={`block p-6 bg-white rounded-[12px] border border-[#E5E3DF] hover:border-[#1B5888] transition-colors group no-underline ${focusRing}`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#575551]">
                    <span className="px-2 py-0.5 rounded bg-[#E5EEF6] text-[#12406A] font-semibold">
                      {guide.badge}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.city}</span>
                  </div>
                  <span className="text-xs text-[#1B5888] font-semibold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1 shrink-0">
                    <span>{t("guide_hub_read")}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-semibold text-[#1A1A1A] group-hover:text-[#1B5888] transition-colors mb-1.5 leading-snug">
                  {guide.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                  {guide.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Accordion / Toggle for Other Languages */}
        <section className="pt-6 border-t border-[#E5E3DF] space-y-4">
          <button
            type="button"
            onClick={() => setShowOtherLangs(!showOtherLangs)}
            aria-expanded={showOtherLangs}
            className={`w-full min-h-[48px] flex items-center justify-between px-4 py-3 bg-white hover:bg-[#F1EFEA] rounded-[10px] border border-[#E5E3DF] text-xs sm:text-sm font-semibold text-[#1A1A1A] transition-colors cursor-pointer ${focusRing}`}
          >
            <span className="inline-flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
              <span>
                {t("guide_hub_other")} ({otherGuides.length})
              </span>
            </span>
            {showOtherLangs ? (
              <ChevronUp className="w-4 h-4 text-[#575551]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#575551]" aria-hidden="true" />
            )}
          </button>

          {showOtherLangs && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {otherGuides.map((guide) => (
                <Link
                  key={guide.path}
                  href={guide.path}
                  className={`block p-4 bg-white rounded-[10px] border border-[#E5E3DF] hover:border-[#1B5888] transition-colors group no-underline ${focusRing}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded bg-[#F1EFEA] text-[11px] font-semibold text-[#4A4A4A]">
                      {guide.badge}
                    </span>
                    <span className="text-xs text-[#575551] group-hover:text-[#1B5888] inline-flex items-center gap-1">
                      <span>{t("guide_hub_read")}</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </span>
                  </div>

                  <h4 className="text-sm font-semibold text-[#1A1A1A] group-hover:text-[#1B5888] transition-colors mb-1 leading-snug">
                    {guide.title}
                  </h4>

                  <p className="text-xs text-[#575551] line-clamp-2 leading-relaxed">
                    {guide.description}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="py-10 border-t border-[#E5E3DF] bg-white w-full mt-auto">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 opacity-75">
            <img src="/assets/logo.png" alt="Stanomer Logo" className="w-6 h-6 object-contain" />
            <span className="font-bold text-sm tracking-tight text-[#1A1A1A]">Stanomer</span>
          </div>
          <p className="text-[#575551] text-xs">© 2026 Stanomer. {t("footer_rights")}</p>
        </div>
      </footer>
    </div>
  );
}
