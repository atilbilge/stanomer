"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../components/LanguageProvider";
import {
  getModuleBadgeKey,
  HELP_ARTICLES,
  HELP_CATEGORIES,
  HELP_FAQS,
} from "../../lib/helpCenterData";
import {
  AudienceFilter,
  AudienceRolePill,
  HelpCategoryIcon,
  HelpDocsShell,
} from "./HelpDocsShell";
import { SupportForm } from "./SupportForm";
import {
  Clock,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Mail,
  Headphones,
  Crown,
  Trash2,
  BookOpen,
  Sparkles,
  ListChecks,
  Layers,
  PlayCircle,
  CheckCircle2,
} from "lucide-react";

export function SupportContent() {
  const { t } = useLanguage();
  const [audience, setAudience] = useState<AudienceFilter>("all");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(HELP_FAQS[0]?.id ?? null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const audParam = params.get("audience");
      if (audParam === "individuals" || audParam === "agencies") {
        setAudience(audParam);
      }
      const catParam = params.get("category");
      if (catParam && HELP_CATEGORIES.some((c) => c.id === catParam)) {
        setSelectedCategoryId(catParam);
      }
    } catch {
      // ignore URL errors
    }
  }, []);

  const selectAudience = (next: AudienceFilter) => {
    setAudience(next);
    if (selectedCategoryId) {
      const cat = HELP_CATEGORIES.find((c) => c.id === selectedCategoryId);
      if (cat && next !== "all" && cat.audience !== next) {
        setSelectedCategoryId(null);
      }
    }
    try {
      const url = new URL(window.location.href);
      if (next === "all") {
        url.searchParams.delete("audience");
      } else {
        url.searchParams.set("audience", next);
      }
      if (selectedCategoryId) {
        const cat = HELP_CATEGORIES.find((c) => c.id === selectedCategoryId);
        if (cat && next !== "all" && cat.audience !== next) {
          url.searchParams.delete("category");
        }
      }
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectCategory = (catId: string | null) => {
    setSelectedCategoryId(catId);
    try {
      const url = new URL(window.location.href);
      if (catId) {
        url.searchParams.set("category", catId);
      } else {
        url.searchParams.delete("category");
      }
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const visibleCategories = useMemo(
    () =>
      HELP_CATEGORIES.filter((cat) =>
        audience === "all" ? true : cat.audience === audience
      ),
    [audience]
  );

  const selectedCategory = useMemo(
    () => HELP_CATEGORIES.find((c) => c.id === selectedCategoryId) ?? null,
    [selectedCategoryId]
  );

  const visibleArticles = useMemo(() => {
    return HELP_ARTICLES.filter((art) => {
      if (selectedCategoryId) return art.categoryId === selectedCategoryId;
      if (audience !== "all") return art.audience === audience;
      return true;
    });
  }, [selectedCategoryId, audience]);

  const visibleFaqs = useMemo(() => {
    return HELP_FAQS.filter((faq) => {
      if (selectedCategory) return faq.audience === selectedCategory.audience;
      if (audience !== "all") return faq.audience === audience;
      return true;
    });
  }, [selectedCategory, audience]);

  return (
    <HelpDocsShell
      audience={audience}
      onSelectAudience={selectAudience}
      activeCategoryId={selectedCategoryId}
      onSelectCategory={selectCategory}
    >
      <div className="space-y-12">
        {selectedCategory ? (
          <section className="space-y-6">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#666666]"
            >
              <button
                type="button"
                onClick={() => selectCategory(null)}
                className="inline-flex items-center gap-1.5 font-semibold text-[#1B5888] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t("help_breadcrumb_home")}
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#8A8A8A]" />
              <span className="font-bold text-[#1A1A1A]">
                {t(selectedCategory.titleKey)}
              </span>
            </nav>

            {/* Editorial Category Header Card */}
            <div className="relative overflow-hidden st-card p-6 sm:p-8 bg-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 bottom-0 w-40 opacity-50 bg-[radial-gradient(#E5E3DF_1px,transparent_1px)] [background-size:14px_14px]"
              />
              <div className="relative flex items-start gap-4">
                <div className="w-12 h-12 rounded-[10px] bg-[#E5EEF6] border border-[#1B5888]/20 text-[#1B5888] flex items-center justify-center flex-shrink-0">
                  <HelpCategoryIcon name={selectedCategory.icon} className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <AudienceRolePill
                      audience={selectedCategory.audience}
                      label={t(
                        selectedCategory.audience === "agencies"
                          ? "help_audience_agencies"
                          : "help_audience_individuals"
                      )}
                    />
                    <span className="text-xs font-semibold text-[#1B5888] inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      {t("help_articles_count", { count: visibleArticles.length })}
                    </span>
                  </div>
                  <h1 className="font-[family-name:var(--font-outfit)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] tracking-tight mb-1.5">
                    {t(selectedCategory.titleKey)}
                  </h1>
                  <p className="text-sm sm:text-base text-[#4A4A4A] max-w-2xl leading-relaxed">
                    {t(selectedCategory.descKey)}
                  </p>
                </div>
              </div>
            </div>

            {/* Category Guides */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleArticles.map((article, idx) => (
                <Link
                  key={article.slug}
                  href={`/support/${article.slug}`}
                  className="st-card p-6 hover:border-[#1B5888] transition-all flex flex-col justify-between group bg-white"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-xs font-bold bg-[#E5EEF6] text-[#1B5888]">
                          <ListChecks className="w-3.5 h-3.5" />
                          {t("help_steps_count", { count: article.steps.length })}
                        </span>
                        {article.moduleRequirement && (
                          <span className="rounded-[6px] px-2 py-1 text-xs font-semibold bg-[#F8F7F5] text-[#4A4A4A] border border-[#E5E3DF]">
                            {t(getModuleBadgeKey(article.moduleRequirement))}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs font-medium text-[#666666] inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {t("help_read_time", { min: article.readTimeMinutes })}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2.5 mb-2">
                      <span className="font-mono text-xs font-medium text-[#8A8A8A]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h2 className="text-[17px] font-bold text-[#1A1A1A] group-hover:text-[#1B5888] transition-colors leading-snug">
                        {t(article.titleKey)}
                      </h2>
                    </div>

                    <p className="text-sm text-[#4A4A4A] leading-relaxed mb-5">
                      {t(article.summaryKey)}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-[#E5E3DF]/80 flex items-center justify-end text-sm font-bold text-[#1B5888]">
                    <span className="inline-flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
                      {t("help_read_article")}
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : (
          <>
            {/* Editorial Overview Ledger Header */}
            <section className="relative overflow-hidden st-card p-6 sm:p-8 bg-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 bottom-0 w-48 sm:w-64 opacity-60 bg-[radial-gradient(#E5E3DF_1px,transparent_1px)] [background-size:14px_14px]"
              />
              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-[6px] px-2.5 py-1 text-xs font-bold bg-[#E5EEF6] text-[#1B5888] border border-[#1B5888]/20 mb-4">
                  <Headphones className="w-3.5 h-3.5" />
                  <span>{t("help_badge")}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1A1A] mb-2.5 leading-[1.15]">
                  {t("help_hero_title_line1")}{" "}
                  <span className="text-[#1B5888] italic">{t("help_hero_title_accent")}</span>
                </h1>

                <p className="text-sm sm:text-base text-[#4A4A4A] max-w-2xl leading-relaxed mb-6">
                  {t("help_hero_subtitle")}
                </p>

                {/* Crisp Ledger Metadata Strip */}
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E5E3DF]/80 text-xs font-semibold text-[#4A4A4A]">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF]">
                    <span className="font-mono font-semibold text-[#1B5888]">
                      {String(visibleCategories.length).padStart(2, "0")}
                    </span>
                    <span>{t("help_categories_title")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF]">
                    <span className="font-mono font-semibold text-[#1B5888]">
                      {String(visibleArticles.length).padStart(2, "0")}
                    </span>
                    <span>{t("help_popular_title")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF]">
                    <span className="font-mono font-semibold text-[#1B5888]">
                      {String(visibleFaqs.length).padStart(2, "0")}
                    </span>
                    <span>{t("help_faq_title")}</span>
                  </span>
                </div>
              </div>
            </section>

            {/* Agency First-15-Minutes Quick-Start + Two Modules Overview */}
            {audience === "agencies" && (
              <section className="space-y-4">
                <div className="st-card p-6 sm:p-7 bg-white space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-xs font-bold bg-[#E5EEF6] text-[#1B5888] border border-[#1B5888]/20 mb-2.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{t("help_agency_start_badge")}</span>
                      </div>
                      <h2 className="font-[family-name:var(--font-outfit)] text-xl font-bold text-[#1A1A1A] mb-1">
                        {t("help_agency_start_title")}
                      </h2>
                      <p className="text-sm text-[#4A4A4A] max-w-2xl leading-relaxed">
                        {t("help_agency_start_subtitle")}
                      </p>
                    </div>
                    <Link
                      href="/agency-panel?launch_demo=1"
                      className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white text-xs font-bold px-4 py-2.5 transition-colors shrink-0"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>{t("help_agency_start_demo_cta")}</span>
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      {
                        step: "01",
                        slug: "agency-onboarding-team",
                        titleKey: "help_agency_start_s1_title",
                        descKey: "help_agency_start_s1_desc",
                      },
                      {
                        step: "02",
                        slug: "agency-listings-xml-leads",
                        titleKey: "help_agency_start_s2_title",
                        descKey: "help_agency_start_s2_desc",
                      },
                      {
                        step: "03",
                        slug: "managed-properties-owners",
                        titleKey: "help_agency_start_s3_title",
                        descKey: "help_agency_start_s3_desc",
                      },
                      {
                        step: "04",
                        slug: "agency-dashboard-cockpit",
                        titleKey: "help_agency_start_s4_title",
                        descKey: "help_agency_start_s4_desc",
                      },
                    ].map((item) => (
                      <Link
                        key={item.slug}
                        href={`/support/${item.slug}`}
                        className="group rounded-[10px] border border-[#E5E3DF] bg-[#F8F7F5]/60 hover:bg-white hover:border-[#1B5888] p-4 transition-all flex flex-col justify-between gap-3"
                      >
                        <div>
                          <span className="inline-flex items-center justify-center rounded-[6px] bg-[#E5EEF6] text-[#1B5888] font-mono text-xs font-bold px-2 py-0.5 mb-2.5">
                            {item.step}
                          </span>
                          <h3 className="text-sm font-bold text-[#1A1A1A] group-hover:text-[#1B5888] transition-colors mb-1 leading-snug">
                            {t(item.titleKey)}
                          </h3>
                          <p className="text-xs text-[#4A4A4A] leading-relaxed">
                            {t(item.descKey)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1B5888]">
                          <span>{t("help_read_article")}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Two Modules at a Glance */}
                <div className="st-card p-6 bg-white space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-[family-name:var(--font-outfit)] text-lg font-bold text-[#1A1A1A] inline-flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#1B5888]" />
                      <span>{t("help_agency_mod_overview_title")}</span>
                    </h2>
                    <Link
                      href="/support/agency-packages-modules"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1B5888] hover:underline"
                    >
                      <span>{t("help_agency_mod_overview_link")}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-[10px] border border-[#E5E3DF] bg-[#F8F7F5]/70 p-4">
                      <h3 className="text-sm font-bold text-[#1A1A1A] mb-1.5">
                        {t("help_agency_mod1_title")}
                      </h3>
                      <p className="text-xs text-[#4A4A4A] leading-relaxed">
                        {t("help_agency_mod1_items")}
                      </p>
                    </div>
                    <div className="rounded-[10px] border border-[#E5E3DF] bg-[#F8F7F5]/70 p-4">
                      <h3 className="text-sm font-bold text-[#1A1A1A] mb-1.5">
                        {t("help_agency_mod2_title")}
                      </h3>
                      <p className="text-xs text-[#4A4A4A] leading-relaxed">
                        {t("help_agency_mod2_items")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-[10px] border border-[#1B5888]/20 bg-[#E5EEF6]/60 px-3.5 py-2.5 text-xs font-medium text-[#1B5888]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{t("help_agency_mod_shared")}</span>
                  </div>
                </div>
              </section>
            )}

            {/* Categories Grid (Editorial Ledger Cards with Nested Guide Links) */}
            <section>
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="font-[family-name:var(--font-outfit)] text-xl font-bold text-[#1A1A1A]">
                  {t("help_categories_title")}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleCategories.map((cat, idx) => {
                  const catArticles = HELP_ARTICLES.filter(
                    (a) => a.categoryId === cat.id
                  );

                  return (
                    <div
                      key={cat.id}
                      className="st-card p-6 hover:border-[#1B5888] transition-all flex flex-col justify-between bg-white group/card"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => selectCategory(cat.id)}
                          className="w-full text-left group"
                        >
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-[10px] bg-[#E5EEF6] border border-[#1B5888]/20 text-[#1B5888] flex items-center justify-center flex-shrink-0 group-hover:bg-[#1B5888] group-hover:text-white transition-colors">
                                <HelpCategoryIcon name={cat.icon} className="w-5 h-5" />
                              </div>
                              <AudienceRolePill
                                audience={cat.audience}
                                label={t(
                                  cat.audience === "agencies"
                                    ? "help_audience_agencies"
                                    : "help_audience_individuals"
                                )}
                              />
                            </div>
                            <span className="font-mono text-xs font-medium text-[#8A8A8A]">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                          </div>

                          <h3 className="text-[17px] font-bold text-[#1A1A1A] group-hover:text-[#1B5888] transition-colors mb-1.5">
                            {t(cat.titleKey)}
                          </h3>
                          <p className="text-sm text-[#4A4A4A] leading-relaxed mb-4">
                            {t(cat.descKey)}
                          </p>
                        </button>

                        {/* Nested Guides List */}
                        <ul className="space-y-1 pt-3 border-t border-[#E5E3DF]/80 mb-4">
                          {catArticles.map((art) => (
                            <li key={art.slug}>
                              <Link
                                href={`/support/${art.slug}`}
                                className="text-[13px] font-semibold text-[#4A4A4A] hover:text-[#1B5888] flex items-center justify-between gap-2 py-1.5 px-2 -mx-2 rounded-[6px] hover:bg-[#F8F7F5] group/item transition-colors"
                              >
                                <span className="truncate">{t(art.titleKey)}</span>
                                <ChevronRight className="w-4 h-4 text-[#8A8A8A] group-hover/item:text-[#1B5888] group-hover/item:translate-x-0.5 transition-all flex-shrink-0" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => selectCategory(cat.id)}
                        className="w-full pt-3 border-t border-[#E5E3DF]/80 text-xs font-bold text-[#1B5888] flex items-center justify-between hover:text-[#12406A]"
                      >
                        <span className="text-[#666666]">
                          {t("help_articles_count", { count: catArticles.length })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          {t("help_view_category_guides")}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* FAQ Accordion */}
        <section id="faq" className="scroll-mt-44">
          <div className="mb-5">
            <h2 className="font-[family-name:var(--font-outfit)] text-xl font-bold text-[#1A1A1A] mb-1">
              {t("help_faq_title")}
            </h2>
            <p className="text-sm text-[#4A4A4A]">{t("help_faq_subtitle")}</p>
          </div>

          <div className="st-card divide-y divide-[#E5E3DF] overflow-hidden bg-white">
            {visibleFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8F7F5] transition-colors"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <AudienceRolePill
                        audience={faq.audience}
                        label={t(
                          faq.audience === "agencies"
                            ? "help_audience_agencies"
                            : "help_audience_individuals"
                        )}
                      />
                      <span className="font-bold text-sm sm:text-[15px] text-[#1A1A1A]">
                        {t(faq.questionKey)}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#666666] flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#1B5888]" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-sm sm:text-[15px] text-[#4A4A4A] leading-relaxed bg-[#F8F7F5]/50">
                      {t(faq.answerKey)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact & Support Form */}
        <section id="contact" className="scroll-mt-44">
          <div className="st-card p-6 sm:p-8 bg-white">
            <div className="flex items-start gap-3.5 mb-6 pb-6 border-b border-[#E5E3DF]">
              <div className="w-11 h-11 rounded-[10px] bg-[#E5EEF6] border border-[#1B5888]/20 text-[#1B5888] flex items-center justify-center flex-shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-[family-name:var(--font-outfit)] text-xl sm:text-2xl font-bold text-[#1A1A1A] mb-1">
                  {t("help_contact_title")}
                </h2>
                <p className="text-sm text-[#4A4A4A]">
                  {t("help_contact_subtitle")}
                </p>
              </div>
            </div>

            <SupportForm />

            <div className="mt-8 pt-6 border-t border-[#E5E3DF] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <a
                href="mailto:aboptimasoftware@gmail.com"
                className="flex items-center gap-3.5 px-4 py-3.5 rounded-[10px] border border-[#E5E3DF] hover:border-[#1B5888] hover:bg-[#E5EEF6]/35 transition-all bg-[#F8F7F5]"
              >
                <Mail className="w-5 h-5 text-[#1B5888] flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-[#666666] mb-0.5">
                    {t("support_email_label")}
                  </p>
                  <p className="text-[#1B5888] font-bold text-sm">
                    aboptimasoftware@gmail.com
                  </p>
                </div>
              </a>

              <div className="flex items-center gap-3.5 px-4 py-3.5 rounded-[10px] border border-[#E5E3DF] bg-[#F8F7F5]">
                <Clock className="w-5 h-5 text-[#666666] flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-[#666666] mb-0.5">
                    {t("help_response_time_label")}
                  </p>
                  <p className="text-[#1A1A1A] font-bold text-sm">
                    {t("help_response_time_value")}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-[10px] border-l-[3px] border-[#1B5888] bg-[#E5EEF6]/50 text-xs sm:text-sm text-[#1B5888] font-semibold flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{t("help_mobile_tip")}</span>
            </div>
          </div>
        </section>

        {/* Account Self-Service Cards (Semantic Success & Alert tokens per Brand Kit) */}
        <section>
          <h2 className="font-[family-name:var(--font-outfit)] text-base font-bold text-[#1A1A1A] mb-3.5">
            {t("help_quick_links_title")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-[10px] bg-[#E6F3EA]/70 border border-[#2A6E43]/20">
              <div className="w-9 h-9 rounded-[8px] bg-white border border-[#2A6E43]/20 flex items-center justify-center mb-3">
                <Crown className="w-4 h-4 text-[#2A6E43]" />
              </div>
              <h3 className="text-[#2A6E43] text-sm font-bold mb-1">
                {t("restore_purchases_title")}
              </h3>
              <p className="text-[#4A4A4A] text-sm leading-relaxed">
                {t("restore_purchases_desc")}
              </p>
            </div>

            <div className="p-5 rounded-[10px] bg-[#FBEAE6]/70 border border-[#A33C29]/20">
              <div className="w-9 h-9 rounded-[8px] bg-white border border-[#A33C29]/20 flex items-center justify-center mb-3">
                <Trash2 className="w-4 h-4 text-[#A33C29]" />
              </div>
              <h3 className="text-[#A33C29] text-sm font-bold mb-1">
                {t("delete_account_title")}
              </h3>
              <p className="text-[#4A4A4A] text-sm leading-relaxed">
                {t("delete_account_desc")}
              </p>
            </div>
          </div>
        </section>
      </div>
    </HelpDocsShell>
  );
}
