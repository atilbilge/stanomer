"use client";

import { LegalLayout } from "../../components/LegalLayout";
import { useLanguage } from "../../components/LanguageProvider";

export function PrivacyClient() {
  const { t } = useLanguage();

  return (
    <LegalLayout activeTab="privacy">
      <div className="space-y-8 text-[#1A1A1A]">
        <header className="border-b border-[#E5E3DF] pb-6 space-y-2.5">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight">
            {t("privacy_title")}
          </h1>
          <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">{t("intro")}</p>
        </header>

        <div className="space-y-8">
          <section className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-[#1A1A1A] flex items-center gap-2.5">
              <span className="w-1 h-5 bg-[#2A6E43] rounded-full" aria-hidden="true" />
              <span>{t("privacy_title")}</span>
            </h2>
            <div className="pl-3.5 space-y-2.5 text-sm text-[#4A4A4A] leading-relaxed">
              <p>{t("data_collect")}</p>
              <p>{t("storage")}</p>
            </div>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-[#1A1A1A] flex items-center gap-2.5">
              <span className="w-1 h-5 bg-[#1B5888] rounded-full" aria-hidden="true" />
              <span>{t("rights")}</span>
            </h2>
            <p className="pl-3.5 text-sm text-[#4A4A4A] leading-relaxed">{t("rights")}</p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-[#1A1A1A] flex items-center gap-2.5">
              <span className="w-1 h-5 bg-[#9C9790] rounded-full" aria-hidden="true" />
              <span>{t("legal")}</span>
            </h2>
            <p className="pl-3.5 text-sm text-[#4A4A4A] leading-relaxed">{t("legal")}</p>
          </section>
        </div>
      </div>
    </LegalLayout>
  );
}
