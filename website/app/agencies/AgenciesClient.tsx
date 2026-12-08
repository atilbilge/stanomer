"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProductTourSlideshow } from "../../components/ProductTourSlideshow";
import { useLanguage } from "../../components/LanguageProvider";
import { AgencyPricingSection } from "../../components/AgencyPricingSection";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CheckSquare,
  FileText,
  Globe,
  Home,
  Inbox,
  MessageCircle,
  Play,
  QrCode,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
} from "lucide-react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

function plainHeading(raw: string): string {
  return raw.replace(/\|/g, "");
}

export function AgenciesClient() {
  const { t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        const timer = setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: "smooth" });
          }
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const portfolioCards = [
    {
      icon: Globe,
      tag: t("lp_mod_tab_portfolio"),
      title: t("lp_mod_portfolio_title"),
      desc: t("lp_mod_portfolio_desc"),
      bullets: [
        t("lp_mod_portfolio_b1"),
        t("lp_mod_portfolio_b2"),
        t("lp_mod_portfolio_b3"),
      ],
    },
    {
      icon: Inbox,
      tag: t("lp_mod_tab_crm"),
      title: t("lp_mod_crm_title"),
      desc: t("lp_mod_crm_desc"),
      bullets: [t("lp_mod_crm_b1"), t("lp_mod_crm_b2"), t("lp_mod_crm_b3")],
    },
  ];

  const propertyLeaseCards = [
    {
      icon: Home,
      tag: t("lp_mod_tab_properties"),
      title: t("lp_mod_properties_title"),
      desc: t("lp_mod_properties_desc"),
      bullets: [
        t("lp_mod_properties_b1"),
        t("lp_mod_properties_b2"),
        t("lp_mod_properties_b3"),
      ],
    },
    {
      icon: Wallet,
      tag: t("lp_mod_tab_finance"),
      title: t("lp_mod_finance_title"),
      desc: t("lp_mod_finance_desc"),
      bullets: [
        t("lp_mod_finance_b1"),
        t("lp_mod_finance_b2"),
        t("lp_mod_finance_b3"),
      ],
    },
  ];

  const tasksCard = {
    icon: CheckSquare,
    tag: t("lp_mod_tab_tasks"),
    title: t("lp_mod_tasks_title"),
    desc: t("lp_mod_tasks_desc"),
    bullets: [
      t("lp_mod_tasks_b1"),
      t("lp_mod_tasks_b2"),
      t("lp_mod_tasks_b3"),
    ],
  };

  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col font-sans text-[#1A1A1A] overflow-x-clip selection:bg-[#1B5888] selection:text-white">
      <div className="h-[80px]" aria-hidden="true" />

      <main id="main-content" className="flex-grow">
        {/* ===================================================================== */}
        {/* SECTION 1: EDITORIAL LIGHT HERO (Unified with Home & Directory)       */}
        {/* ===================================================================== */}
        <section className="bg-white border-b border-[#E5E3DF] py-12 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-xs font-semibold text-[#1B5888]">
                  {t("nav_for_agencies")}
                </p>

                <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#1A1A1A] tracking-tight leading-[1.12]">
                  {t("lp_hero_title_line1")}
                  <br />
                  <span className="text-[#1B5888]">{t("lp_hero_title_accent")}</span>
                </h1>

                <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed max-w-2xl">
                  {t("lp_hero_desc")}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/agency-panel?launch_demo=1"
                    className={`group min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 ${focusRing}`}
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
                    href="/agency-panel"
                    className={`min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[10px] bg-white hover:bg-[#F8F7F5] border border-[#E5E3DF] hover:border-[#CFCBC4] text-[#1A1A1A] font-semibold text-sm transition-colors ${focusRing}`}
                  >
                    <Building2 className="w-4 h-4 text-[#575551]" aria-hidden="true" />
                    <span>{t("lp_hero_cta_login")}</span>
                  </Link>
                </div>

                <p className="text-xs text-[#575551] font-medium flex items-center gap-1.5 pt-1">
                  <Check className="w-3.5 h-3.5 text-[#1B5888] shrink-0" aria-hidden="true" />
                  <span>{t("lp_hero_note")}</span>
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-[14px] bg-[#F8F7F5] border border-[#E5E3DF] p-2">
                  <ProductTourSlideshow tone="light" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================== */}
        {/* SECTION 2: #section-portfolio — PORTFOLIO & DISTRIBUTION              */}
        {/* ===================================================================== */}
        <section
          id="section-portfolio"
          className="py-14 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8 scroll-mt-24"
        >
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold text-[#1B5888]">
              {t("nav_agency_mod_portfolio")}
              <span className="text-[#575551] font-normal"> · {t("nav_agency_optional_badge")}</span>
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-semibold text-[#1A1A1A] tracking-tight leading-[1.18]">
              {plainHeading(t("agencies_sec_portfolio_title"))}
            </h2>
            <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              {t("agencies_anchor_portfolio_desc")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {portfolioCards.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.tag}
                  className="bg-white rounded-[12px] border border-[#E5E3DF] hover:border-[#CFCBC4] p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#575551]">
                      <Icon className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                      <span>{mod.tag}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#1A1A1A] leading-snug">
                      {mod.title}
                    </h3>
                    <p className="text-sm text-[#4A4A4A] leading-relaxed">{mod.desc}</p>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-[#E5E3DF] text-xs sm:text-sm text-[#1A1A1A]">
                    {mod.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* ===================================================================== */}
        {/* SECTION 3: #section-property-lease — PROPERTY & LEASE MANAGEMENT      */}
        {/* ===================================================================== */}
        <section
          id="section-property-lease"
          className="py-14 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-[#E5E3DF] scroll-mt-24"
        >
          <span id="section-whitelabel" className="sr-only" />
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs font-semibold text-[#1B5888]">
                {t("nav_agency_mod_property")}
                <span className="text-[#575551] font-normal"> · {t("nav_agency_optional_badge")}</span>
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-semibold text-[#1A1A1A] tracking-tight leading-[1.18]">
                {plainHeading(t("agencies_sec_property_title"))}
              </h2>
              <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                {t("agencies_anchor_property_desc")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {propertyLeaseCards.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.tag}
                    className="rounded-[12px] border border-[#E5E3DF] bg-[#F8F7F5] hover:border-[#CFCBC4] p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#575551]">
                        <Icon className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                        <span>{mod.tag}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-[#1A1A1A] leading-snug">
                        {mod.title}
                      </h3>
                      <p className="text-sm text-[#4A4A4A] leading-relaxed">{mod.desc}</p>
                    </div>

                    <ul className="space-y-2.5 pt-4 border-t border-[#E5E3DF] text-xs sm:text-sm text-[#1A1A1A]">
                      {mod.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Mobile App & Live Lifecycle */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-4 border-t border-[#E5E3DF]">
              <div className="lg:col-span-7 space-y-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5888]">
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t("lp_mobile_badge")}</span>
                </p>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#1A1A1A] tracking-tight">
                  {t("lp_mobile_title")}
                </h3>
                <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                  {t("lp_mobile_desc")}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="rounded-[10px] border border-[#E5E3DF] bg-[#F8F7F5] p-4">
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#1A1A1A]">
                      <Globe className="w-4 h-4 text-[#1B5888] shrink-0" aria-hidden="true" />
                      <span>{t("lp_mod_portfolio_b2")}</span>
                    </div>
                  </div>
                  <div className="rounded-[10px] border border-[#E5E3DF] bg-[#F8F7F5] p-4">
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#1A1A1A]">
                      <Users className="w-4 h-4 text-[#1B5888] shrink-0" aria-hidden="true" />
                      <span>{t("lp_mod_properties_b2")}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-[12px] bg-[#F8F7F5] border border-[#E5E3DF] p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E3DF]">
                    <span className="font-semibold text-sm text-[#1A1A1A]">
                      {t("lp_flow_title")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#2A6E43]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2A6E43]" aria-hidden="true" />
                      {t("lp_live_sync")}
                    </span>
                  </div>
                  <div className="space-y-3.5 text-xs">
                    {[
                      { num: "01", title: t("lp_flow_s1_title"), desc: t("lp_flow_s1_desc") },
                      { num: "02", title: t("lp_flow_s2_title"), desc: t("lp_flow_s2_desc") },
                      { num: "03", title: t("lp_flow_s3_title"), desc: t("lp_flow_s3_desc") },
                      { num: "04", title: t("lp_flow_s4_title"), desc: t("lp_flow_s4_desc") },
                    ].map((s) => (
                      <div key={s.num} className="flex items-start gap-3">
                        <span className="font-mono tabular-nums text-[11px] font-semibold text-[#575551] pt-0.5 shrink-0">
                          {s.num}
                        </span>
                        <div>
                          <p className="font-semibold text-[#1A1A1A]">{s.title}</p>
                          <p className="text-[#575551] mt-0.5 leading-relaxed">{s.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================== */}
        {/* SECTION 4: #section-tasks — TASK MANAGEMENT & REGIONAL STACK          */}
        {/* ===================================================================== */}
        <section
          id="section-tasks"
          className="py-14 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8 scroll-mt-24"
        >
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold text-[#1B5888]">
              {t("nav_agency_mod_tasks")}
              <span className="text-[#575551] font-normal"> · {t("nav_agency_included_badge")}</span>
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-semibold text-[#1A1A1A] tracking-tight leading-[1.18]">
              {plainHeading(t("agencies_sec_tasks_title"))}
            </h2>
            <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              {t("agencies_anchor_tasks_desc")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Kanban Card — Monochrome + Single Accent */}
            <div className="bg-white rounded-[12px] border border-[#E5E3DF] hover:border-[#CFCBC4] p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#575551]">
                  <tasksCard.icon className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                  <span>{tasksCard.tag}</span>
                </div>
                <h3 className="text-lg font-semibold text-[#1A1A1A] leading-snug">
                  {tasksCard.title}
                </h3>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">{tasksCard.desc}</p>

                {/* Restrained Monochrome 3-Column Kanban Preview */}
                <div className="rounded-[10px] border border-[#E5E3DF] bg-[#F8F7F5] p-3 grid grid-cols-3 gap-2">
                  {/* Column 1: To Do */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-semibold text-[#575551] truncate">
                        {t("agencies_kanban_col_todo")}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-[#575551]">2</span>
                    </div>
                    <div className="rounded-[8px] bg-white border border-[#E5E3DF] p-2 space-y-1.5">
                      <p className="text-xs font-medium text-[#1A1A1A] leading-snug">
                        {t("agencies_kanban_t1")}
                      </p>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] font-medium text-[#575551] bg-[#F1EFEA] px-1.5 py-0.5 rounded">
                          XML
                        </span>
                        <span className="w-5 h-5 rounded-full bg-[#F1EFEA] text-[#4A4A4A] font-mono text-[10px] font-semibold inline-flex items-center justify-center">
                          MP
                        </span>
                      </div>
                    </div>
                    <div className="rounded-[8px] bg-white border border-[#E5E3DF] p-2 space-y-1.5">
                      <p className="text-xs font-medium text-[#1A1A1A] leading-snug">
                        {t("agencies_kanban_t2")}
                      </p>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] font-medium text-[#575551] bg-[#F1EFEA] px-1.5 py-0.5 rounded">
                          EOP
                        </span>
                        <span className="w-5 h-5 rounded-full bg-[#F1EFEA] text-[#4A4A4A] font-mono text-[10px] font-semibold inline-flex items-center justify-center">
                          JD
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Column 2: In Progress (single brand accent) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-semibold text-[#1B5888] truncate">
                        {t("agencies_kanban_col_progress")}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] font-semibold text-[#1B5888]">2</span>
                    </div>
                    <div className="rounded-[8px] bg-white border border-[#1B5888]/35 p-2 space-y-1.5">
                      <p className="text-xs font-medium text-[#1A1A1A] leading-snug">
                        {t("agencies_kanban_t3")}
                      </p>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono tabular-nums text-[10px] font-semibold text-[#12406A] bg-[#E5EEF6] px-1.5 py-0.5 rounded">
                          -€85
                        </span>
                        <span className="w-5 h-5 rounded-full bg-[#12406A] text-white font-mono text-[10px] font-semibold inline-flex items-center justify-center">
                          AN
                        </span>
                      </div>
                    </div>
                    <div className="rounded-[8px] bg-white border border-[#E5E3DF] p-2 space-y-1.5">
                      <p className="text-xs font-medium text-[#1A1A1A] leading-snug">
                        {t("agencies_kanban_t4")}
                      </p>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] font-medium text-[#575551] bg-[#F1EFEA] px-1.5 py-0.5 rounded">
                          RSD
                        </span>
                        <span className="w-5 h-5 rounded-full bg-[#F1EFEA] text-[#4A4A4A] font-mono text-[10px] font-semibold inline-flex items-center justify-center">
                          MP
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Column 3: Done */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-semibold text-[#575551] truncate">
                        {t("agencies_kanban_col_done")}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-[#575551]">1</span>
                    </div>
                    <div className="rounded-[8px] bg-white border border-[#E5E3DF] p-2 space-y-1.5">
                      <p className="text-xs font-medium text-[#1A1A1A] leading-snug">
                        {t("agencies_kanban_t5")}
                      </p>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono tabular-nums text-[10px] font-medium text-[#575551] bg-[#F1EFEA] px-1.5 py-0.5 rounded">
                          €650
                        </span>
                        <span className="w-5 h-5 rounded-full bg-[#F1EFEA] text-[#4A4A4A] font-mono text-[10px] font-semibold inline-flex items-center justify-center">
                          JD
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <ul className="space-y-2.5 pt-4 border-t border-[#E5E3DF] text-xs sm:text-sm text-[#1A1A1A]">
                {tasksCard.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Regional Market Native Stack Card */}
            <div className="rounded-[12px] border border-[#E5E3DF] hover:border-[#CFCBC4] bg-white p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#575551]">
                  <ShieldCheck className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                  <span>{t("lp_region_badge")}</span>
                </div>
                <h3 className="text-lg font-semibold text-[#1A1A1A] leading-snug">
                  {t("lp_region_title")}
                </h3>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">
                  {t("lp_region_desc")}
                </p>

                {/* Clean Tabular Market Spec Preview */}
                <div className="rounded-[10px] border border-[#E5E3DF] bg-[#F8F7F5] divide-y divide-[#E5E3DF] overflow-hidden">
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1A1A1A]">
                        {t("agencies_serbia_ui_xml_label")}
                      </p>
                      <p className="font-mono text-[11px] text-[#575551]">4zida.rs · Halo Oglasi</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2A6E43] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {t("agencies_serbia_ui_xml_ok")}
                    </span>
                  </div>

                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white">
                    <p className="text-xs font-semibold text-[#1A1A1A]">
                      {t("agencies_serbia_ui_currency_label")}
                    </p>
                    <div className="flex items-center gap-1.5 font-mono tabular-nums text-xs shrink-0">
                      <span className="px-2 py-0.5 rounded bg-[#E5EEF6] text-[#12406A] font-semibold">
                        €650 EUR
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A]">
                        14,200 RSD
                      </span>
                    </div>
                  </div>

                  <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-white">
                    <p className="text-xs font-semibold text-[#1A1A1A]">
                      {t("agencies_serbia_ui_bills_label")}
                    </p>
                    <div className="flex flex-wrap items-center gap-1">
                      {["Infostan", "Struja", "Internet", "Upravnik"].map((bill) => (
                        <span
                          key={bill}
                          className="px-2 py-0.5 rounded bg-[#F8F7F5] border border-[#E5E3DF] text-[11px] font-medium text-[#4A4A4A]"
                        >
                          {bill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-[#F8F7F5]">
                    <p className="text-xs font-semibold text-[#1A1A1A]">
                      {t("agencies_serbia_ui_lang_label")}
                    </p>
                    <div className="flex flex-wrap items-center gap-1 font-mono text-[11px] font-medium text-[#4A4A4A]">
                      {["SR", "СР", "EN", "RU", "TR"].map((code) => (
                        <span
                          key={code}
                          className="px-1.5 py-0.5 rounded bg-white border border-[#E5E3DF]"
                        >
                          {code}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <ul className="space-y-2.5 pt-4 border-t border-[#E5E3DF] text-xs sm:text-sm text-[#1A1A1A]">
                {[t("lp_region_p1"), t("lp_region_p2"), t("lp_region_p3"), t("lp_region_p4")].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ===================================================================== */}
        {/* SECTION 5: #section-compliance — EOP & AML (ZSPNFT) COMPLIANCE        */}
        {/* ===================================================================== */}
        <section
          id="section-compliance"
          className="py-14 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E5E3DF] scroll-mt-24"
        >
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs font-semibold text-[#1B5888]">
                {t("nav_agency_mod_compliance")}
                <span className="text-[#575551] font-normal"> · {t("nav_agency_included_badge")}</span>
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-semibold text-[#1A1A1A] tracking-tight leading-[1.18]">
                {plainHeading(t("agencies_sec_compliance_title"))}
              </h2>
              <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                {t("agencies_anchor_compliance_desc")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  icon: FileText,
                  tag: "EOP",
                  title: t("agencies_eop_title"),
                  desc: t("agencies_eop_desc"),
                  bullets: [t("agencies_eop_b1"), t("agencies_eop_b2"), t("agencies_eop_b3")],
                },
                {
                  icon: ShieldCheck,
                  tag: "AML / ZSPNFT",
                  title: t("agencies_aml_title"),
                  desc: t("agencies_aml_desc"),
                  bullets: [t("agencies_aml_b1"), t("agencies_aml_b2"), t("agencies_aml_b3")],
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.tag}
                    className="rounded-[12px] border border-[#E5E3DF] bg-[#F8F7F5] hover:border-[#CFCBC4] p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#575551]">
                        <Icon className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                        <span>{card.tag}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-[#1A1A1A] leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[#4A4A4A] leading-relaxed">{card.desc}</p>
                    </div>
                    <ul className="space-y-2.5 pt-4 border-t border-[#E5E3DF] text-xs sm:text-sm text-[#1A1A1A]">
                      {card.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===================================================================== */}
        {/* SECTION 6: TRANSPARENT AGENCY PRICING CALCULATOR                      */}
        {/* ===================================================================== */}
        <AgencyPricingSection onOpenSimulation={() => router.push("/agency-panel?launch_demo=1")} />

        {/* ===================================================================== */}
        {/* SECTION 7: #section-referral — PARTNER REFERRAL STRIP                 */}
        {/* ===================================================================== */}
        <section
          id="section-referral"
          className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full scroll-mt-24"
        >
          <div className="bg-white rounded-[14px] border border-[#E5E3DF] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold text-[#1B5888]">
                {t("nav_agency_referral_title")}
              </p>
              <h3 className="text-xl font-semibold text-[#1A1A1A]">
                {t("agencies_ref_title")}
              </h3>
              <p className="text-sm text-[#4A4A4A] leading-relaxed">
                {t("agencies_ref_subtitle")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/agency-referral"
                className={`min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-white hover:bg-[#F1EFEA] border border-[#E5E3DF] hover:border-[#CFCBC4] text-[#1A1A1A] font-semibold text-xs sm:text-sm transition-colors ${focusRing}`}
              >
                <QrCode className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                <span>{t("agencies_ref_cta_btn")}</span>
              </Link>
              <Link
                href="/agency-stats"
                className={`min-h-[44px] inline-flex items-center text-xs sm:text-sm font-semibold text-[#1B5888] hover:text-[#12406A] hover:underline underline-offset-2 px-2 py-2 rounded ${focusRing}`}
              >
                {t("footer_already_partner")}
              </Link>
            </div>
          </div>
        </section>

        {/* ===================================================================== */}
        {/* SECTION 8: MINIMAL TYPOGRAPHIC CLOSING STRIP                          */}
        {/* ===================================================================== */}
        <section className="py-14 px-4 sm:px-6 lg:px-8 border-t border-[#E5E3DF] bg-[#F8F7F5]">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight leading-[1.15]">
                {plainHeading(t("lp_cta_title"))}
              </h2>
              <p className="text-sm text-[#4A4A4A] leading-relaxed">
                {t("lp_cta_desc")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/agency-panel?launch_demo=1"
                className={`group min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 ${focusRing}`}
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
                href="/support?audience=agencies#contact"
                className={`min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[10px] bg-white hover:bg-[#F1EFEA] border border-[#E5E3DF] hover:border-[#CFCBC4] text-[#1A1A1A] font-semibold text-sm transition-colors ${focusRing}`}
              >
                <MessageCircle className="w-4 h-4 text-[#575551]" aria-hidden="true" />
                <span>{t("agency_panel_footer_support_contact")}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* B2B SEO Guides Strip */}
        <section aria-label={t("guide_agency_guides_label")} className="pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="bg-white rounded-[12px] border border-[#E5E3DF] p-5 sm:p-6">
            <p className="text-xs font-semibold text-[#575551] mb-3">
              {t("guide_agency_guides_label")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              <Link href="/guide/evidencija-o-posredovanju-eop-softver" className={`px-3.5 py-2.5 rounded-[10px] bg-[#FAF9F7] border border-[#E5E3DF] hover:border-[#1B5888] hover:text-[#1B5888] font-medium transition-colors ${focusRing}`}>
                {t("guide_agency_rel_eop")}
              </Link>
              <Link href="/guide/zspnft-aml-procena-rizika-agencije-za-nekretnine" className={`px-3.5 py-2.5 rounded-[10px] bg-[#FAF9F7] border border-[#E5E3DF] hover:border-[#1B5888] hover:text-[#1B5888] font-medium transition-colors ${focusRing}`}>
                {t("guide_agency_rel_aml")}
              </Link>
              <Link href="/guide/4zida-halo-oglasi-xml-integracija-agencije" className={`px-3.5 py-2.5 rounded-[10px] bg-[#FAF9F7] border border-[#E5E3DF] hover:border-[#1B5888] hover:text-[#1B5888] font-medium transition-colors ${focusRing}`}>
                {t("guide_agency_rel_xml")}
              </Link>
              <Link href="/guide/softver-crm-za-agencije-za-nekretnine-srbija" className={`px-3.5 py-2.5 rounded-[10px] bg-[#FAF9F7] border border-[#E5E3DF] hover:border-[#1B5888] hover:text-[#1B5888] font-medium transition-colors ${focusRing}`}>
                {t("guide_agency_rel_crm")}
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="py-10 border-t border-[#E5E3DF] bg-white w-full mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 opacity-75 mb-5">
            <img src="/assets/logo.png" alt="Stanomer Logo" className="w-6 h-6 object-contain" />
            <span className="font-bold text-sm tracking-tight text-[#1A1A1A]">Stanomer</span>
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-5 text-xs font-medium text-[#4A4A4A]">
            <Link href="/agency-panel" className={`hover:text-[#1B5888] transition-colors font-semibold text-[#1B5888] rounded ${focusRing}`}>
              {t("lp_hero_cta_login")}
            </Link>
            <Link href="/agency-stats" className={`hover:text-[#1B5888] transition-colors font-medium rounded ${focusRing}`}>
              {t("footer_already_partner")}
            </Link>
            <Link href="/guide" className={`hover:text-[#1B5888] transition-colors font-medium rounded ${focusRing}`}>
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
            <Link href="/support?audience=agencies" className={`hover:text-[#1B5888] transition-colors rounded ${focusRing}`}>
              {t("footer_support")}
            </Link>
          </div>

          <p className="text-[#575551] text-xs">© 2026 Stanomer. {t("footer_rights")}</p>
        </div>
      </footer>
    </div>
  );
}
