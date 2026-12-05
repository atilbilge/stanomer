"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { Navbar } from "./Navbar";
import { Crown, Trash2, ShieldCheck, FileText, Headphones, History } from "lucide-react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

export function LegalLayout({
  children,
  activeTab,
}: {
  children: React.ReactNode;
  activeTab: "privacy" | "terms" | "support" | "changelog";
}) {
  const { t } = useLanguage();

  const tabs = [
    { id: "privacy" as const, href: "/privacy", icon: ShieldCheck, label: t("privacy_title") },
    { id: "terms" as const, href: "/terms", icon: FileText, label: t("terms_title") },
    { id: "changelog" as const, href: "/changelog", icon: History, label: t("footer_changelog") },
    { id: "support" as const, href: "/support", icon: Headphones, label: t("support_title") },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#F8F7F5] text-[#1A1A1A] selection:bg-[#1B5888] selection:text-white">
      <Navbar />
      <div className="h-[80px]" aria-hidden="true" />

      <main
        id="main-content"
        className="flex-grow max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-10 w-[calc(100%-2rem)] bg-white rounded-[16px] border border-[#E5E3DF] my-6 sm:my-10"
      >
        {/* Tab Switcher */}
        <nav
          aria-label="Legal sections"
          className="grid grid-cols-2 sm:inline-flex gap-1 bg-[#F1EFEA] p-1 rounded-[12px] mb-8 border border-[#E5E3DF] w-full sm:w-auto"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={`min-h-[40px] px-3.5 py-2 rounded-[9px] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 ${focusRing} ${
                  active
                    ? "bg-white text-[#12406A] border border-[#E5E3DF]"
                    : "text-[#575551] hover:text-[#1A1A1A]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="text-[#1A1A1A]">{children}</div>

        {/* Account Actions Section */}
        <section className="mt-10 grid md:grid-cols-2 gap-4 pt-8 border-t border-[#E5E3DF]">
          <div className="p-5 rounded-[12px] bg-[#E6F3EA]/60 border border-[#2A6E43]/20 space-y-2">
            <div className="w-9 h-9 rounded-[9px] bg-white border border-[#2A6E43]/20 flex items-center justify-center">
              <Crown className="w-4 h-4 text-[#2A6E43]" aria-hidden="true" />
            </div>
            <h3 className="text-[#2A6E43] text-sm font-semibold">
              {t("restore_purchases_title")}
            </h3>
            <p className="text-[#4A4A4A] text-xs sm:text-sm leading-relaxed">
              {t("restore_purchases_desc")}
            </p>
          </div>

          <div className="p-5 rounded-[12px] bg-[#FBEAE6]/60 border border-[#A33C29]/20 space-y-2">
            <div className="w-9 h-9 rounded-[9px] bg-white border border-[#A33C29]/20 flex items-center justify-center">
              <Trash2 className="w-4 h-4 text-[#A33C29]" aria-hidden="true" />
            </div>
            <h3 className="text-[#A33C29] text-sm font-semibold">
              {t("delete_account_title")}
            </h3>
            <p className="text-[#4A4A4A] text-xs sm:text-sm leading-relaxed">
              {t("delete_account_desc")}
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-10 border-t border-[#E5E3DF] bg-white mt-auto">
        <div className="max-w-3xl mx-auto px-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 opacity-75">
            <img src="/assets/logo.png" alt="Stanomer Logo" className="w-6 h-6 object-contain" />
            <span className="font-bold text-sm tracking-tight text-[#1A1A1A]">Stanomer</span>
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#4A4A4A]">
            <Link href="/guide" className={`hover:text-[#1B5888] transition-colors font-semibold text-[#1B5888] rounded ${focusRing}`}>
              {t("footer_guide")}
            </Link>
            <Link href="/privacy" className={`hover:text-[#1B5888] transition-colors rounded ${focusRing}`}>
              {t("footer_privacy")}
            </Link>
            <Link href="/terms" className={`hover:text-[#1B5888] transition-colors rounded ${focusRing}`}>
              {t("footer_terms")}
            </Link>
            <Link href="/changelog" className={`hover:text-[#1B5888] transition-colors rounded ${focusRing}`}>
              {t("footer_changelog")}
            </Link>
            <Link href="/support" className={`hover:text-[#1B5888] transition-colors rounded ${focusRing}`}>
              {t("footer_support")}
            </Link>
          </div>

          <p className="text-[#575551] text-xs">© 2026 Stanomer. {t("footer_rights")}</p>
        </div>
      </footer>
    </div>
  );
}
