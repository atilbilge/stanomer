"use client";

import React from "react";
import { LegalLayout } from "../../components/LegalLayout";
import { useLanguage } from "../../components/LanguageProvider";
import {
  FileText,
  ShieldCheck,
  CreditCard,
  Smartphone,
  UserCheck,
  Scale,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

export function TermsClient() {
  const { t } = useLanguage();
  const rawText = t("eula_content") || "";

  const rawSections = rawText.split(/(?=\b[1-7]\.\s)/);
  const headerText = rawSections[0] || "";
  const sections = rawSections.slice(1);

  const sectionIcons = [
    FileText,
    Smartphone,
    CreditCard,
    UserCheck,
    ShieldCheck,
    Scale,
    AlertTriangle,
  ];

  const subKeyKeywords = [
    "Apple App Store:",
    "Google Play Store:",
    "Ödeme:",
    "Yenileme:",
    "Yönetim:",
    "Payment:",
    "Renewal:",
    "Management:",
    "Plaćanje:",
    "Obnavljanje:",
    "Upravljanje:",
    "Плаћање:",
    "Обнављање:",
    "Управљање:",
    "Sırbistan Yasası (ZZPL):",
    "Serbian Law (ZZPL):",
    "Zakon Srbije (ZZPL):",
    "Закон Србије (ZZPL):",
    "GDPR:",
    "KVKK:",
  ];

  return (
    <LegalLayout activeTab="terms">
      <div className="space-y-8">
        {/* Page Header Banner */}
        <header className="border-b border-[#E5E3DF] pb-6 space-y-4">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight flex items-center gap-3">
            <FileText className="w-6 h-6 text-[#1B5888] shrink-0" aria-hidden="true" />
            <span>{t("terms_title")}</span>
          </h1>
          {headerText && (
            <div className="text-sm text-[#4A4A4A] leading-relaxed bg-[#F8F7F5] p-4 rounded-[12px] border border-[#E5E3DF] flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-[#1A1A1A]">{t("terms_eula_heading")}</p>
                <p>{headerText.trim()}</p>
              </div>
            </div>
          )}
        </header>

        {/* Structured Section Cards */}
        <div className="space-y-5">
          {sections.map((section, idx) => {
            const trimmed = section.trim();
            const titleMatch = trimmed.match(/^([1-7]\.\s+[^.\n]+)(?:\.|\s|$)/);
            let title = titleMatch ? titleMatch[1] : `${idx + 1}.`;
            const body = titleMatch ? trimmed.substring(titleMatch[0].length).trim() : trimmed;

            if (title.length > 60) {
              title = title.split(". ")[0];
            }

            const hasAppleLink = body.includes("apple.com");
            const Icon = sectionIcons[idx] || FileText;

            let formattedContent: React.ReactNode[] = [body];
            subKeyKeywords.forEach((keyword) => {
              const newContent: React.ReactNode[] = [];
              formattedContent.forEach((item) => {
                if (typeof item === "string" && item.includes(keyword)) {
                  const parts = item.split(keyword);
                  parts.forEach((part, pIdx) => {
                    newContent.push(part);
                    if (pIdx < parts.length - 1) {
                      newContent.push(
                        <span key={`${keyword}-${pIdx}`} className="block font-semibold text-[#1A1A1A] mt-2 mb-0.5">
                          · {keyword}
                        </span>
                      );
                    }
                  });
                } else {
                  newContent.push(item);
                }
              });
              formattedContent = newContent;
            });

            return (
              <section
                key={idx}
                className="p-5 sm:p-6 rounded-[12px] bg-[#F8F7F5] border border-[#E5E3DF] space-y-3"
              >
                <div className="flex items-center gap-3 border-b border-[#E5E3DF] pb-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#E5E3DF] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold text-[#1A1A1A] tracking-tight">
                    {title}
                  </h2>
                </div>

                <div className="text-sm text-[#4A4A4A] leading-relaxed space-y-2">
                  {formattedContent.map((chunk, cIdx) => (
                    <React.Fragment key={cIdx}>
                      {typeof chunk === "string" ? <span className="inline">{chunk}</span> : chunk}
                    </React.Fragment>
                  ))}
                </div>

                {hasAppleLink && (
                  <div className="pt-3 border-t border-[#E5E3DF]">
                    <a
                      href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 text-xs font-semibold text-[#12406A] hover:text-[#1B5888] bg-white px-3.5 py-2 rounded-[9px] border border-[#E5E3DF] transition-colors ${focusRing}`}
                    >
                      <span>{t("terms_apple_eula_link")}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </LegalLayout>
  );
}
