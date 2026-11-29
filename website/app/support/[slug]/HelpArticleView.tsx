"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../../components/LanguageProvider";
import {
  getHelpArticleBySlug,
  getHelpCategoryById,
  getModuleBadgeKey,
  HELP_ARTICLES,
} from "../../../lib/helpCenterData";
import {
  AudienceRolePill,
  HelpCategoryIcon,
  HelpDocsShell,
} from "../HelpDocsShell";
import { HelpScreenSimulation } from "./HelpScreenSimulations";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Clock,
  Headphones,
  Lightbulb,
  ThumbsUp,
  ThumbsDown,
  CheckCircle2,
  Compass,
  Layers,
} from "lucide-react";

export function HelpArticleView({ slug }: { slug: string }) {
  const { t } = useLanguage();
  const [feedback, setFeedback] = useState<"yes" | "no" | null>(null);

  const articleIndex = HELP_ARTICLES.findIndex((a) => a.slug === slug);
  const article = getHelpArticleBySlug(slug);

  if (!article) {
    return (
      <HelpDocsShell>
        <div className="st-card p-10 text-center bg-white">
          <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[#1A1A1A] mb-3">
            {t("help_not_found_title")}
          </h1>
          <p className="text-[#4A4A4A] mb-6">{t("help_not_found_desc")}</p>
          <Link href="/support" className="st-btn-primary px-6 text-sm">
            {t("help_back_to_center")}
          </Link>
        </div>
      </HelpDocsShell>
    );
  }

  const category = getHelpCategoryById(article.categoryId);
  const prevArticle = articleIndex > 0 ? HELP_ARTICLES[articleIndex - 1] : null;
  const nextArticle =
    articleIndex >= 0 && articleIndex < HELP_ARTICLES.length - 1
      ? HELP_ARTICLES[articleIndex + 1]
      : null;

  const rightToc = (
    <div className="space-y-3">
      <p className="text-xs font-bold text-[#666666]">{t("help_on_this_page")}</p>
      <ul className="space-y-2 border-l border-[#E5E3DF] pl-3.5">
        {article.steps.map((step, idx) => (
          <li key={step.titleKey}>
            <a
              href={`#step-${idx + 1}`}
              className="flex items-baseline gap-2 text-xs text-[#4A4A4A] hover:text-[#1B5888] transition-colors leading-snug"
            >
              <span className="font-mono text-[#8A8A8A]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span>{t(step.titleKey)}</span>
            </a>
          </li>
        ))}
        {article.tipKey && (
          <li>
            <a
              href="#pro-tip"
              className="block text-xs font-semibold text-[#1B5888] hover:text-[#12406A] transition-colors leading-snug pt-1"
            >
              {t("help_tip_label")}
            </a>
          </li>
        )}
      </ul>
    </div>
  );

  return (
    <HelpDocsShell
      audience={article.audience}
      activeCategoryId={article.categoryId}
      activeSlug={article.slug}
      rightSidebar={rightToc}
    >
      <div className="space-y-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#666666]"
        >
          <Link
            href="/support"
            className="hover:text-[#1B5888] font-semibold transition-colors"
          >
            {t("help_breadcrumb_home")}
          </Link>
          {category && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-[#8A8A8A]" />
              <Link
                href={`/support?category=${category.id}`}
                className="hover:text-[#1B5888] font-medium transition-colors"
              >
                {t(category.titleKey)}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-[#8A8A8A]" />
          <span className="text-[#1A1A1A] font-semibold truncate max-w-[240px] sm:max-w-md">
            {t(article.titleKey)}
          </span>
        </nav>

        {/* Main Editorial Article Sheet */}
        <article className="st-card p-6 sm:p-8 md:p-10 bg-white">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <AudienceRolePill
              audience={article.audience}
              label={t(
                article.audience === "agencies"
                  ? "help_audience_agencies"
                  : "help_audience_individuals"
              )}
            />

            {category && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A4A4A] bg-[#F8F7F5] border border-[#E5E3DF] px-2.5 py-1 rounded-[6px]">
                <HelpCategoryIcon
                  name={category.icon}
                  className="w-3.5 h-3.5 text-[#1B5888]"
                />
                {t(category.titleKey)}
              </span>
            )}

            {article.moduleRequirement && (
              <Link
                href="/support/agency-packages-modules"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5888] bg-[#E5EEF6] border border-[#1B5888]/25 px-2.5 py-1 rounded-[6px] hover:bg-[#1B5888] hover:text-white transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{t(getModuleBadgeKey(article.moduleRequirement))}</span>
              </Link>
            )}

            <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#666666]">
              <Clock className="w-3.5 h-3.5" />
              {t("help_read_time", { min: article.readTimeMinutes })}
            </span>
          </div>

          <h1 className="font-[family-name:var(--font-outfit)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] tracking-tight mb-3 leading-[1.2]">
            {t(article.titleKey)}
          </h1>

          <p className="text-base text-[#4A4A4A] leading-relaxed pb-7 border-b border-[#E5E3DF]">
            {t(article.summaryKey)}
          </p>

          {/* Package Module Scope Callout */}
          {article.moduleRequirement && article.moduleNoteKey && (
            <div className="mt-6 p-4 rounded-[10px] bg-[#F8F7F5] border border-[#E5E3DF] border-l-[3px] border-l-[#1B5888] flex items-start gap-3">
              <Layers className="w-4 h-4 text-[#1B5888] flex-shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                <span className="font-bold text-[#1A1A1A]">
                  {t("help_mod_label_prefix")}:{" "}
                  {t(getModuleBadgeKey(article.moduleRequirement))}
                </span>{" "}
                <span className="text-[#4A4A4A]">{t(article.moduleNoteKey)}</span>
              </div>
            </div>
          )}

          {/* Connected Step-by-Step Ledger Timeline */}
          <div className="mt-8 relative">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute left-[19px] top-6 bottom-6 w-[1.5px] bg-[#E5E3DF]"
            />

            <div className="space-y-6">
              {article.steps.map((step, idx) => (
                <section
                  id={`step-${idx + 1}`}
                  key={step.titleKey}
                  className="scroll-mt-44 relative flex gap-4 sm:gap-5"
                >
                  <div className="relative z-10 w-10 h-10 rounded-[10px] bg-[#1B5888] text-white font-mono font-semibold text-sm flex items-center justify-center flex-shrink-0 shadow-sm">
                    {String(idx + 1).padStart(2, "0")}
                  </div>
                  <div className="flex-1 min-w-0 p-5 rounded-[10px] bg-[#F8F7F5] border border-[#E5E3DF]">
                    <p className="text-xs font-bold text-[#1B5888] mb-1">
                      {t("help_step_label", { num: idx + 1 })}
                    </p>
                    <h2 className="text-[17px] font-bold text-[#1A1A1A] mb-1.5">
                      {t(step.titleKey)}
                    </h2>

                    {step.uiPath && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white border border-[#E5E3DF] text-xs font-mono text-[#4A4A4A] mb-2.5 max-w-full overflow-x-auto">
                        <Compass className="w-3.5 h-3.5 text-[#1B5888] flex-shrink-0" />
                        <span className="whitespace-nowrap">{step.uiPath}</span>
                      </div>
                    )}

                    <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                      {t(step.bodyKey)}
                    </p>

                    {step.mockup && (
                      <HelpScreenSimulation
                        mockupId={step.mockup.id}
                        captionKey={step.mockup.captionKey}
                      />
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>

          {/* Pro Tip Callout */}
          {article.tipKey && (
            <div
              id="pro-tip"
              className="scroll-mt-44 mt-8 p-5 rounded-[10px] border border-[#1B5888]/20 border-l-[3px] border-l-[#1B5888] bg-[#E5EEF6]/55 flex items-start gap-3.5"
            >
              <div className="p-2 rounded-[8px] bg-[#1B5888] text-white flex-shrink-0">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1B5888] mb-1">
                  {t("help_tip_label")}
                </p>
                <p className="text-sm sm:text-[15px] text-[#1A1A1A] leading-relaxed">
                  {t(article.tipKey)}
                </p>
              </div>
            </div>
          )}

          {/* Helpfulness Feedback */}
          <div className="mt-9 pt-7 border-t border-[#E5E3DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {feedback === null ? (
              <>
                <span className="text-sm font-bold text-[#1A1A1A]">
                  {t("help_helpful_question")}
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFeedback("yes")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] border border-[#E5E3DF] bg-white hover:border-[#2A6E43] hover:bg-[#E6F3EA]/50 hover:text-[#2A6E43] text-sm font-semibold transition-colors"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    {t("help_helpful_yes")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedback("no")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] border border-[#E5E3DF] bg-white hover:border-[#A33C29] hover:bg-[#FBEAE6]/50 hover:text-[#A33C29] text-sm font-semibold transition-colors"
                  >
                    <ThumbsDown className="w-4 h-4" />
                    {t("help_helpful_no")}
                  </button>
                </div>
              </>
            ) : feedback === "yes" ? (
              <div className="flex items-center gap-2.5 text-sm font-bold text-[#2A6E43]">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <span>{t("help_helpful_thanks_yes")}</span>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
                <span className="text-sm font-medium text-[#4A4A4A]">
                  {t("help_helpful_thanks_no")}
                </span>
                <Link
                  href="/support#contact"
                  className="st-btn-secondary px-4 text-sm whitespace-nowrap"
                >
                  {t("help_contact_cta_btn")}
                </Link>
              </div>
            )}
          </div>
        </article>

        {/* Previous / Next Guide Pagination */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {prevArticle ? (
            <Link
              href={`/support/${prevArticle.slug}`}
              className="st-card p-4 bg-white hover:border-[#1B5888] transition-all group"
            >
              <span className="text-xs font-semibold text-[#666666] inline-flex items-center gap-1 mb-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                {t("help_prev_guide")}
              </span>
              <p className="text-sm font-bold text-[#1A1A1A] group-hover:text-[#1B5888] transition-colors truncate">
                {t(prevArticle.titleKey)}
              </p>
            </Link>
          ) : (
            <div />
          )}

          {nextArticle && (
            <Link
              href={`/support/${nextArticle.slug}`}
              className="st-card p-4 bg-white hover:border-[#1B5888] transition-all group text-right"
            >
              <span className="text-xs font-semibold text-[#666666] inline-flex items-center justify-end gap-1 mb-1">
                {t("help_next_guide")}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <p className="text-sm font-bold text-[#1A1A1A] group-hover:text-[#1B5888] transition-colors truncate">
                {t(nextArticle.titleKey)}
              </p>
            </Link>
          )}
        </div>

        {/* Contact CTA */}
        <section className="st-card p-6 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-[10px] bg-[#E5EEF6] border border-[#1B5888]/20 text-[#1B5888] flex items-center justify-center flex-shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1A] mb-0.5">
                {t("help_contact_title")}
              </h2>
              <p className="text-sm text-[#4A4A4A]">
                {t("help_contact_subtitle")}
              </p>
            </div>
          </div>
          <Link
            href="/support#contact"
            className="st-btn-primary px-5 text-sm whitespace-nowrap w-full sm:w-auto"
          >
            {t("help_contact_cta_btn")}
          </Link>
        </section>
      </div>
    </HelpDocsShell>
  );
}
