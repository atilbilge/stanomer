"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "../components/LanguageProvider";
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Compass,
  Play,
  Search,
} from "lucide-react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

export function NotFoundClient() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen flex flex-col justify-center bg-[#F8F7F5] text-[#1A1A1A] px-4 sm:px-6 pt-28 pb-16">
      <div className="max-w-2xl mx-auto w-full bg-white rounded-[16px] border border-[#E5E3DF] shadow-xs p-7 sm:p-10 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5EEF6] text-[#12406A] text-xs font-bold tracking-wide">
          <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t("not_found_badge")}</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight leading-snug">
            {t("not_found_title")}
          </h1>
          <p className="text-sm sm:text-base text-[#4A4A4A] max-w-xl mx-auto leading-relaxed">
            {t("not_found_desc")}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/"
            className={`min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm transition-colors ${focusRing}`}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t("not_found_home_btn")}</span>
          </Link>

          <Link
            href="/agency-panel?launch_demo=1"
            className={`min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#FAF9F7] hover:bg-[#E5EEF6]/60 border border-[#E5E3DF] hover:border-[#1B5888]/40 text-[#1B5888] font-semibold text-sm transition-colors ${focusRing}`}
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>{t("not_found_demo_btn")}</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-[#E5E3DF] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <Link
            href="/agencies"
            className={`p-3 rounded-[10px] bg-[#FAF9F7] border border-[#E5E3DF] hover:border-[#1B5888] hover:text-[#1B5888] font-medium inline-flex items-center justify-center gap-2 transition-colors ${focusRing}`}
          >
            <Building2 className="w-3.5 h-3.5 shrink-0 text-[#1B5888]" aria-hidden="true" />
            <span>{t("not_found_agencies_btn")}</span>
          </Link>
          <Link
            href="/real-estate-agencies"
            className={`p-3 rounded-[10px] bg-[#FAF9F7] border border-[#E5E3DF] hover:border-[#1B5888] hover:text-[#1B5888] font-medium inline-flex items-center justify-center gap-2 transition-colors ${focusRing}`}
          >
            <Search className="w-3.5 h-3.5 shrink-0 text-[#1B5888]" aria-hidden="true" />
            <span>{t("not_found_directory_btn")}</span>
          </Link>
          <Link
            href="/guide"
            className={`p-3 rounded-[10px] bg-[#FAF9F7] border border-[#E5E3DF] hover:border-[#1B5888] hover:text-[#1B5888] font-medium inline-flex items-center justify-center gap-2 transition-colors ${focusRing}`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#1B5888]" aria-hidden="true" />
            <span>{t("not_found_guides_btn")}</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
