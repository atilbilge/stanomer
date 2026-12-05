"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "../../components/LanguageProvider";
import { InteractiveFlow } from "../../components/InteractiveFlow";
import {
  Shield,
  Cloud,
  Heart,
  ClipboardList,
  FileText,
  Bell,
  Wrench,
  Globe,
  Check,
  Building2,
  Home,
  Key,
  MessageSquare,
  Search,
  ArrowRight,
} from "lucide-react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

export function IndividualsContent() {
  const { t } = useLanguage();
  const [deviceOS, setDeviceOS] = useState<string | null>(null);

  useEffect(() => {
    const userAgent = window.navigator.userAgent || window.navigator.vendor;
    const isIOS =
      /iPad|iPhone|iPod/.test(userAgent) ||
      (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
    const isAndroid = /android/i.test(userAgent);

    if (isIOS) {
      setDeviceOS("ios");
    } else if (isAndroid) {
      setDeviceOS("android");
    } else {
      setDeviceOS("desktop");
    }
  }, []);

  const features = [
    { icon: ClipboardList, title: t("feature_1_title"), desc: t("feature_1_desc") },
    { icon: FileText, title: t("feature_2_title"), desc: t("feature_2_desc") },
    { icon: Bell, title: t("feature_3_title"), desc: t("feature_3_desc") },
    { icon: Wrench, title: t("feature_4_title"), desc: t("feature_4_desc") },
    { icon: Globe, title: t("feature_5_title"), desc: t("feature_5_desc") },
    { icon: Shield, title: t("feature_6_title"), desc: t("feature_6_desc") },
  ];

  const trustCards = [
    { icon: Shield, title: t("trust_1_title"), desc: t("trust_1_desc") },
    { icon: Cloud, title: t("trust_2_title"), desc: t("trust_2_desc") },
    { icon: Heart, title: t("trust_3_title"), desc: t("trust_3_desc") },
  ];

  const renderStoreBadges = (inverted = false) => {
    const heightClass = inverted ? "h-11 w-[145px]" : "h-10 w-[135px]";
    const showIOS = deviceOS === null || deviceOS === "desktop" || deviceOS === "ios";
    const showAndroid = deviceOS === null || deviceOS === "desktop" || deviceOS === "android";

    return (
      <div className="flex flex-wrap items-center gap-3">
        {showIOS && (
          <a
            href="https://apps.apple.com/us/app/stanomer/id6762311157"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex transition-opacity hover:opacity-85 rounded ${focusRing}`}
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/9/91/Download_on_the_App_Store_RGB_blk.svg"
              alt="Download on the App Store"
              className={`${heightClass} block ${inverted ? "invert" : ""}`}
            />
          </a>
        )}
        {showAndroid && (
          <a
            href="https://play.google.com/store/apps/details?id=com.aboptima.stanomer"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex transition-opacity hover:opacity-85 rounded ${focusRing}`}
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
              alt="Get it on Google Play"
              className={`${heightClass} block`}
            />
          </a>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#F8F7F5] text-[#1A1A1A] overflow-x-clip selection:bg-[#1B5888] selection:text-white">
      <main id="main-content" className="flex-grow">
        {/* ========================================================================= */}
        {/* SECTION 1: EDITORIAL LIGHT HERO + PRODUCT MOCKUP                          */}
        {/* ========================================================================= */}
        <section className="bg-white border-b border-[#E5E3DF] py-12 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Side: Headline & Store CTAs */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <h1
                  className="text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#1A1A1A] tracking-tight leading-[1.12] [&_span]:text-[#1B5888] [&_span]:not-italic"
                  dangerouslySetInnerHTML={{ __html: t("hero_title") }}
                />

                <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed max-w-2xl">
                  {t("hero_desc")}
                </p>

                <div className="pt-1 space-y-3">
                  {renderStoreBadges(false)}
                  <p className="text-xs text-[#575551] font-medium">{t("hero_note")}</p>
                </div>
              </div>

              {/* Right Side: Clean Property Status Mockup */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="w-full max-w-md bg-[#F8F7F5] rounded-[16px] p-5 border border-[#E5E3DF] space-y-3.5">
                  {/* Card Header: Property Identity */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E3DF]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-[10px] bg-white border border-[#E5E3DF] text-[#1B5888] flex items-center justify-center">
                        <Building2 className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#1A1A1A]">{t("hero_mockup_title")}</p>
                        <p className="text-[11px] text-[#575551]">{t("hero_mockup_subtitle")}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#2A6E43] inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2A6E43]" aria-hidden="true" />
                      {t("hero_mockup_contract_badge")}
                    </span>
                  </div>

                  {/* Property Stats */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-white p-3 rounded-[10px] border border-[#E5E3DF]">
                      <p className="text-[11px] text-[#575551] font-medium">
                        {t("hero_mockup_monthly_rent")}
                      </p>
                      <p className="font-mono tabular-nums text-base font-semibold text-[#1A1A1A] mt-0.5">
                        €650{" "}
                        <span className="font-sans text-[11px] text-[#2A6E43] font-semibold ml-1">
                          {t("hero_mockup_paid")}
                        </span>
                      </p>
                    </div>
                    <div className="bg-white p-3 rounded-[10px] border border-[#E5E3DF]">
                      <p className="text-[11px] text-[#575551] font-medium">
                        {t("hero_mockup_duration_label")}
                      </p>
                      <p className="font-mono tabular-nums text-base font-semibold text-[#12406A] mt-0.5">
                        {t("hero_mockup_days_left")}
                      </p>
                    </div>
                  </div>

                  {/* Confirmed Payment Card */}
                  <div className="bg-[#12406A] text-white rounded-[12px] p-3.5 space-y-2 border border-[#0E3152]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        {t("hero_mockup_payment_title")}
                      </span>
                      <span className="text-[10px] font-semibold bg-white/15 text-[#E6F3EA] px-2 py-0.5 rounded">
                        {t("hero_mockup_confirmed")}
                      </span>
                    </div>
                    <div className="bg-white/10 p-2.5 rounded-[8px] text-xs space-y-1">
                      <div className="flex justify-between font-mono text-[10px] text-[#C8DDF0]">
                        <span>{t("hero_mockup_receipt_no")}</span>
                        <span>{t("hero_mockup_date")}</span>
                      </div>
                      <p className="text-[11px] font-medium text-white">
                        {t("hero_mockup_transfer_confirmed")}
                      </p>
                    </div>
                  </div>

                  {/* Maintenance Ticket */}
                  <div className="bg-white border border-[#E5E3DF] rounded-[10px] p-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#FBF1DC] text-[#8A5206] flex items-center justify-center shrink-0">
                        <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#1A1A1A]">
                          {t("hero_mockup_maint_title")}
                        </p>
                        <p className="text-[11px] text-[#575551]">{t("hero_mockup_maint_desc")}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#2A6E43] bg-[#E6F3EA] px-2 py-0.5 rounded shrink-0">
                      {t("hero_mockup_completed")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 2: PAIN STRIP                                                     */}
        {/* ========================================================================= */}
        <section className="py-14 md:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight">
              {t("pain_strip_title")}
            </h2>
            <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              {t("pain_strip_summary")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: FileText, text: t("pain_strip_1") },
              { icon: MessageSquare, text: t("pain_strip_2") },
              { icon: Search, text: t("pain_strip_3") },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-[12px] border border-[#E5E3DF] space-y-3"
                >
                  <div className="w-9 h-9 rounded-[10px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#1B5888] flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-medium text-[#1A1A1A] leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3: LANDLORD & TENANT ROLES + AGENCY TEASER                        */}
        {/* ========================================================================= */}
        <section className="py-14 md:py-18 bg-white border-y border-[#E5E3DF] px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="max-w-2xl space-y-1.5">
              <p className="text-xs font-semibold text-[#1B5888]">{t("roles_label")}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Landlord Card */}
              <div className="bg-[#F8F7F5] border border-[#E5E3DF] rounded-[14px] p-7 space-y-5">
                <div className="flex items-center gap-3 pb-3.5 border-b border-[#E5E3DF]">
                  <div className="w-9 h-9 rounded-[10px] bg-white border border-[#E5E3DF] text-[#1B5888] flex items-center justify-center">
                    <Home className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#1A1A1A]">{t("roles_landlord")}</h3>
                </div>

                <ul className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#1A1A1A]">
                      <Check className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{t(`roles_landlord_${i}`)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tenant Card */}
              <div className="bg-[#F8F7F5] border border-[#E5E3DF] rounded-[14px] p-7 space-y-5">
                <div className="flex items-center gap-3 pb-3.5 border-b border-[#E5E3DF]">
                  <div className="w-9 h-9 rounded-[10px] bg-white border border-[#E5E3DF] text-[#1B5888] flex items-center justify-center">
                    <Key className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#1A1A1A]">{t("roles_tenant")}</h3>
                </div>

                <ul className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#1A1A1A]">
                      <Check className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{t(`roles_tenant_${i}`)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Agency Teaser Strip */}
            <div className="bg-[#F8F7F5] border border-[#E5E3DF] rounded-[12px] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <span className="text-sm font-medium text-[#1A1A1A]">{t("agency_teaser_text")}</span>
              <Link
                href="/agencies"
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1B5888] hover:bg-[#12406A] rounded-[10px] transition-colors whitespace-nowrap shrink-0 ${focusRing}`}
              >
                <span>{t("agency_teaser_link")}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4: INTERACTIVE FLOW                                               */}
        {/* ========================================================================= */}
        <section className="py-10">
          <InteractiveFlow />
        </section>

        {/* ========================================================================= */}
        {/* SECTION 5: FEATURES GRID                                                  */}
        {/* ========================================================================= */}
        <section className="py-14 md:py-20 bg-white border-y border-[#E5E3DF] px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-[#1B5888]">{t("features_label")}</p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight">
                {t("features_title")}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {features.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={idx}
                    className="bg-[#F8F7F5] p-6 rounded-[12px] border border-[#E5E3DF] hover:border-[#CFCBC4] transition-colors space-y-3"
                  >
                    <div className="w-10 h-10 rounded-[10px] bg-white border border-[#E5E3DF] text-[#1B5888] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-[#1A1A1A]">{feat.title}</h3>
                    <p className="text-[#4A4A4A] text-sm leading-relaxed">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 6: TRUST & SECURITY                                               */}
        {/* ========================================================================= */}
        <section className="py-14 md:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-[#1B5888]">{t("trust_label")}</p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight">
                {t("trust_title")}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {trustCards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white p-6 rounded-[12px] border border-[#E5E3DF] space-y-3"
                  >
                    <div className="w-10 h-10 rounded-[10px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#1B5888] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-[#1A1A1A]">{card.title}</h3>
                    <p className="text-[#4A4A4A] text-sm leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 7: PRICING                                                        */}
        {/* ========================================================================= */}
        <section className="py-14 md:py-20 bg-white border-t border-[#E5E3DF] px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-[#1B5888]">{t("pricing_label")}</p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight">
                {t("pricing_title")}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Free Plan Card */}
              <div className="bg-[#F8F7F5] border border-[#E5E3DF] rounded-[16px] p-7 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <p className="text-xs font-semibold text-[#2A6E43]">{t("pricing_free_badge")}</p>

                  <div>
                    <h3 className="text-xl font-semibold text-[#1A1A1A]">{t("pricing_free_title")}</h3>
                    <p className="text-sm text-[#4A4A4A] mt-1">{t("pricing_free_desc")}</p>
                  </div>

                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono tabular-nums text-4xl font-semibold text-[#1A1A1A]">
                      {t("pricing_free_price")}
                    </span>
                    <span className="text-[#575551] text-sm font-medium">
                      {t("pricing_free_period")}
                    </span>
                  </div>

                  <ul className="pt-4 border-t border-[#E5E3DF] space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <li key={i} className="flex items-center gap-2.5 text-sm text-[#1A1A1A]">
                        <Check className="w-4 h-4 text-[#1B5888] shrink-0" aria-hidden="true" />
                        <span>{t(`pricing_free_feat_${i}`)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4">{renderStoreBadges(false)}</div>
              </div>

              {/* Pro / Agency Plan Card */}
              <div className="bg-[#12406A] border border-[#0E3152] rounded-[16px] p-7 sm:p-8 flex flex-col justify-between text-white space-y-6">
                <div className="space-y-5">
                  <p className="text-xs font-semibold text-[#C8DDF0]">{t("pricing_pro_badge")}</p>

                  <div>
                    <h3 className="text-xl font-semibold text-white">{t("pricing_pro_title")}</h3>
                    <p className="text-sm text-[#D8E7F5] mt-1">{t("pricing_pro_desc")}</p>
                  </div>

                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono tabular-nums text-3xl font-semibold text-white">
                      {t("pricing_pro_price")}
                    </span>
                    <span className="text-[#C8DDF0] text-sm font-medium">
                      {t("pricing_pro_period")}
                    </span>
                  </div>

                  <ul className="pt-4 border-t border-white/15 space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <li key={i} className="flex items-center gap-2.5 text-sm text-[#E5EEF6]">
                        <Check className="w-4 h-4 text-[#E0A63A] shrink-0" aria-hidden="true" />
                        <span>{t(`pricing_pro_feat_${i}`)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4">
                  <Link
                    href="/agencies"
                    className={`w-full min-h-[46px] inline-flex justify-center items-center gap-2 px-6 py-3 rounded-[10px] text-[#0E3152] bg-white hover:bg-[#F1EFEA] font-semibold text-sm transition-colors ${focusRing}`}
                  >
                    <span>{t("pricing_pro_btn")}</span>
                    <ArrowRight className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 8: CLOSING CTA BAND                                               */}
        {/* ========================================================================= */}
        <section className="py-14 md:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="bg-[#12406A] rounded-[16px] p-8 sm:p-12 text-center text-white border border-[#0E3152]">
            <div className="max-w-2xl mx-auto space-y-5">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-white">
                {t("footer_cta_title")}
              </h2>

              <p
                className="text-[#D8E7F5] text-sm sm:text-base leading-relaxed"
                dangerouslySetInnerHTML={{ __html: t("footer_cta_desc") }}
              />

              <div className="pt-2 flex justify-center">{renderStoreBadges(true)}</div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="py-10 border-t border-[#E5E3DF] bg-white w-full">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 opacity-75 mb-5">
            <img src="/assets/logo.png" alt="Stanomer Logo" className="w-6 h-6 object-contain" />
            <span className="font-bold text-sm tracking-tight text-[#1A1A1A]">Stanomer</span>
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-5 text-xs font-medium text-[#4A4A4A]">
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
