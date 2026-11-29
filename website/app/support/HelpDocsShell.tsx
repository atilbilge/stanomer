"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "../../components/Navbar";
import { useLanguage } from "../../components/LanguageProvider";
import {
  HELP_ARTICLES,
  HELP_CATEGORIES,
  HELP_FAQS,
  HelpAudience,
  HelpIconName,
} from "../../lib/helpCenterData";
import {
  Search,
  X,
  Menu,
  Smartphone,
  Home,
  Receipt,
  Wrench,
  Building2,
  ShieldCheck,
  CreditCard,
  FileText,
  HelpCircle,
  Headphones,
  BookOpen,
  ChevronRight,
} from "lucide-react";

export type AudienceFilter = "all" | HelpAudience;

export function HelpCategoryIcon({
  name,
  className = "w-4 h-4",
}: {
  name: HelpIconName;
  className?: string;
}) {
  switch (name) {
    case "smartphone":
      return <Smartphone className={className} />;
    case "home":
      return <Home className={className} />;
    case "receipt":
      return <Receipt className={className} />;
    case "wrench":
      return <Wrench className={className} />;
    case "building":
      return <Building2 className={className} />;
    case "shield":
      return <ShieldCheck className={className} />;
    case "credit-card":
      return <CreditCard className={className} />;
    case "file-text":
    default:
      return <FileText className={className} />;
  }
}

export function AudienceRolePill({
  audience,
  label,
}: {
  audience: HelpAudience;
  label: string;
}) {
  const Icon = audience === "agencies" ? Building2 : Smartphone;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-xs font-bold bg-[#F8F7F5] text-[#4A4A4A] border border-[#E5E3DF] tracking-[0.02em]">
      <Icon className="w-3.5 h-3.5 text-[#1B5888] flex-shrink-0" />
      <span>{label}</span>
    </span>
  );
}

interface HelpDocsShellProps {
  audience?: AudienceFilter;
  onSelectAudience?: (audience: AudienceFilter) => void;
  activeCategoryId?: string | null;
  activeSlug?: string | null;
  onSelectCategory?: (categoryId: string | null) => void;
  rightSidebar?: React.ReactNode;
  children: React.ReactNode;
}

export function HelpDocsShell({
  audience = "all",
  onSelectAudience,
  activeCategoryId = null,
  activeSlug = null,
  onSelectCategory,
  rightSidebar,
  children,
}: HelpDocsShellProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cmd+K / Ctrl+K shortcut to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape" && searchFocused) {
        searchInputRef.current?.blur();
        setSearchFocused(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchFocused]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const handleAudienceClick = (next: AudienceFilter) => {
    if (onSelectAudience) {
      onSelectAudience(next);
    } else {
      const url = next === "all" ? "/support" : `/support?audience=${next}`;
      router.push(url);
    }
    setMobileMenuOpen(false);
  };

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return { articles: [], faqs: [] };

    const articles = HELP_ARTICLES.filter((article) => {
      const cat = HELP_CATEGORIES.find((c) => c.id === article.categoryId);
      const haystack = [
        t(article.titleKey),
        t(article.summaryKey),
        cat ? t(cat.titleKey) : "",
        ...article.steps.flatMap((s) => [t(s.titleKey), t(s.bodyKey)]),
        article.tipKey ? t(article.tipKey) : "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    }).slice(0, 6);

    const faqs = HELP_FAQS.filter((faq) => {
      const haystack = `${t(faq.questionKey)} ${t(faq.answerKey)}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    }).slice(0, 3);

    return { articles, faqs };
  }, [normalizedQuery, t]);

  const totalMatches = searchResults.articles.length + searchResults.faqs.length;

  const individualCategories = useMemo(
    () => HELP_CATEGORIES.filter((c) => c.audience === "individuals"),
    []
  );
  const agencyCategories = useMemo(
    () => HELP_CATEGORIES.filter((c) => c.audience === "agencies"),
    []
  );

  const renderCategoryTree = (categories: typeof HELP_CATEGORIES) => (
    <div className="space-y-3.5">
      {categories.map((cat) => {
        const catArticles = HELP_ARTICLES.filter((a) => a.categoryId === cat.id);
        const isCatActive = !activeSlug && activeCategoryId === cat.id;

        return (
          <div key={cat.id}>
            {onSelectCategory ? (
              <button
                type="button"
                onClick={() => {
                  onSelectCategory(cat.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-left text-[13px] font-bold transition-colors ${
                  isCatActive
                    ? "bg-[#E5EEF6] text-[#1B5888]"
                    : "text-[#1A1A1A] hover:bg-[#F8F7F5]"
                }`}
              >
                <HelpCategoryIcon
                  name={cat.icon}
                  className={`w-4 h-4 flex-shrink-0 ${
                    isCatActive ? "text-[#1B5888]" : "text-[#666666]"
                  }`}
                />
                <span className="truncate">{t(cat.titleKey)}</span>
              </button>
            ) : (
              <Link
                href={`/support?category=${cat.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-left text-[13px] font-bold transition-colors ${
                  isCatActive
                    ? "bg-[#E5EEF6] text-[#1B5888]"
                    : "text-[#1A1A1A] hover:bg-[#F8F7F5]"
                }`}
              >
                <HelpCategoryIcon
                  name={cat.icon}
                  className={`w-4 h-4 flex-shrink-0 ${
                    isCatActive ? "text-[#1B5888]" : "text-[#666666]"
                  }`}
                />
                <span className="truncate">{t(cat.titleKey)}</span>
              </Link>
            )}

            <ul className="mt-1 ml-4 border-l border-[#E5E3DF] space-y-0.5">
              {catArticles.map((art) => {
                const isArtActive = activeSlug === art.slug;
                return (
                  <li key={art.slug} className="relative">
                    {isArtActive && (
                      <span
                        aria-hidden="true"
                        className="absolute -left-[1.5px] top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-[#1B5888]"
                      />
                    )}
                    <Link
                      href={`/support/${art.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block pl-3.5 pr-2.5 py-1.5 rounded-r-[8px] text-[13px] leading-snug transition-colors ${
                        isArtActive
                          ? "bg-[#E5EEF6]/75 text-[#1B5888] font-semibold"
                          : "text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#F8F7F5]"
                      }`}
                    >
                      {t(art.titleKey)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <nav aria-label={t("help_sidebar_menu")} className="space-y-6 pb-8">
      {/* Overview / Home */}
      <div>
        {onSelectCategory ? (
          <button
            type="button"
            onClick={() => {
              onSelectCategory(null);
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-[13px] font-bold transition-colors ${
              !activeSlug && !activeCategoryId
                ? "bg-[#1B5888] text-white shadow-sm"
                : "text-[#1A1A1A] hover:bg-[#F8F7F5]"
            }`}
          >
            <BookOpen className="w-4 h-4 flex-shrink-0" />
            <span>{t("help_breadcrumb_home")}</span>
          </button>
        ) : (
          <Link
            href="/support"
            onClick={() => setMobileMenuOpen(false)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-[13px] font-bold text-[#1A1A1A] hover:bg-[#F8F7F5] transition-colors"
          >
            <BookOpen className="w-4 h-4 flex-shrink-0" />
            <span>{t("help_breadcrumb_home")}</span>
          </Link>
        )}
      </div>

      {/* Individuals Group (Role differentiated by icon + label, never semantic green) */}
      {(audience === "all" || audience === "individuals") && (
        <div>
          <div className="px-2.5 mb-2.5 flex items-center gap-2 text-xs font-bold text-[#666666]">
            <Smartphone className="w-3.5 h-3.5 text-[#1B5888] flex-shrink-0" />
            <span>{t("help_tab_individuals")}</span>
          </div>
          {renderCategoryTree(individualCategories)}
        </div>
      )}

      {/* Agencies Group */}
      {(audience === "all" || audience === "agencies") && (
        <div>
          <div className="px-2.5 mb-2.5 flex items-center gap-2 text-xs font-bold text-[#666666]">
            <Building2 className="w-3.5 h-3.5 text-[#1B5888] flex-shrink-0" />
            <span>{t("help_tab_agencies")}</span>
          </div>
          {renderCategoryTree(agencyCategories)}
        </div>
      )}

      {/* Utility Links */}
      <div className="pt-4 border-t border-[#E5E3DF] space-y-1">
        <Link
          href="/support#faq"
          onClick={() => {
            if (onSelectCategory) onSelectCategory(null);
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] font-semibold text-[#4A4A4A] hover:text-[#1B5888] hover:bg-[#F8F7F5] transition-colors"
        >
          <HelpCircle className="w-4 h-4 flex-shrink-0" />
          <span>{t("help_faq_title")}</span>
        </Link>
        <Link
          href="/support#contact"
          onClick={() => {
            if (onSelectCategory) onSelectCategory(null);
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] font-semibold text-[#4A4A4A] hover:text-[#1B5888] hover:bg-[#F8F7F5] transition-colors"
        >
          <Headphones className="w-4 h-4 flex-shrink-0" />
          <span>{t("help_contact_cta_btn")}</span>
        </Link>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F5] text-[#1A1A1A] font-sans">
      <Navbar />
      <div className="h-[72px]" />

      {/* Top Sticky SaaS Docs Bar */}
      <div className="sticky top-[72px] z-30 bg-white border-b border-[#E5E3DF] shadow-[0_1px_0_rgba(0,0,0,0.03)]">
        {/* Subtle 2px Brand Signature Line (Measured Logo Blue #1B5888 + Logo Green #40945D) */}
        <div className="h-[2px] w-full flex" aria-hidden="true">
          <div className="w-2/3 bg-[#1B5888]" />
          <div className="w-1/3 bg-[#40945D]" />
        </div>

        {/* Row 1: Primary Audience Tabs (Top-Most Product Split) */}
        <div className="border-b border-[#E5E3DF]/80 bg-[#F8F7F5]/75">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { id: "all", labelKey: "help_tab_all", icon: BookOpen },
                  {
                    id: "individuals",
                    labelKey: "help_tab_individuals",
                    icon: Smartphone,
                  },
                  {
                    id: "agencies",
                    labelKey: "help_tab_agencies",
                    icon: Building2,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = audience === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleAudienceClick(tab.id)}
                    className={`relative inline-flex items-center gap-2 px-4 py-3 text-[13px] sm:text-sm font-bold whitespace-nowrap transition-colors ${
                      active
                        ? "text-[#1B5888]"
                        : "text-[#4A4A4A] hover:text-[#1A1A1A]"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${
                        active ? "text-[#1B5888]" : "text-[#666666]"
                      }`}
                    />
                    <span>{t(tab.labelKey)}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-3 right-3 h-[2.5px] rounded-t-full bg-[#1B5888]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <Link
              href="/support#contact"
              className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[8px] bg-[#E5EEF6] hover:bg-[#1B5888] text-[#1B5888] hover:text-white border border-[#1B5888]/25 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>{t("help_contact_cta_btn")}</span>
            </Link>
          </div>
        </div>

        {/* Row 2: Mobile Menu + Brand Label + Command Search */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={t("help_sidebar_menu")}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[#E5E3DF] bg-[#F8F7F5] text-xs font-bold text-[#1A1A1A] hover:border-[#1B5888]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>{t("help_sidebar_menu")}</span>
            </button>

            <Link
              href="/support"
              onClick={() => onSelectCategory?.(null)}
              className="hidden lg:inline-flex items-center gap-2.5 text-sm font-bold text-[#1A1A1A] hover:text-[#1B5888] transition-colors truncate"
            >
              <span className="w-7 h-7 rounded-[8px] bg-[#E5EEF6] border border-[#1B5888]/20 text-[#1B5888] inline-flex items-center justify-center flex-shrink-0">
                <Headphones className="w-3.5 h-3.5" />
              </span>
              <span className="font-[family-name:var(--font-outfit)] tracking-tight truncate">
                {t("help_badge")}
              </span>
            </Link>
          </div>

          {/* Command-Style Search Input */}
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              placeholder={t("help_search_placeholder")}
              aria-label={t("help_search_placeholder")}
              className="w-full pl-10 pr-16 py-2 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] text-sm text-[#1A1A1A] placeholder:text-[#666666] focus:bg-white focus:border-[#1B5888] focus:ring-[3px] focus:ring-[#1B5888]/25 outline-none transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={t("help_search_clear")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#666666] hover:text-[#1A1A1A]"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-[4px] border border-[#E5E3DF] bg-white font-mono text-xs text-[#666666] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                ⌘K
              </kbd>
            )}

            {searchFocused && normalizedQuery && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#E5E3DF] rounded-[10px] shadow-[0_16px_40px_rgba(0,0,0,0.14)] overflow-hidden z-50 max-h-[70vh] overflow-y-auto">
                {totalMatches === 0 ? (
                  <div className="p-6 text-center">
                    <p className="text-sm font-bold text-[#1A1A1A] mb-1">
                      {t("help_search_no_results_title")}
                    </p>
                    <p className="text-xs text-[#666666] mb-3">
                      {t("help_search_no_results_desc")}
                    </p>
                    <Link
                      href="/support#contact"
                      className="text-xs font-bold text-[#1B5888] hover:underline"
                    >
                      {t("help_contact_cta_btn")} →
                    </Link>
                  </div>
                ) : (
                  <div className="p-2 space-y-1">
                    <p className="px-2.5 py-1.5 text-xs font-bold text-[#1B5888] border-b border-[#F0EEEA]">
                      {t("help_search_results_count", { count: totalMatches })}
                    </p>
                    {searchResults.articles.map((art) => {
                      const cat = HELP_CATEGORIES.find((c) => c.id === art.categoryId);
                      return (
                        <Link
                          key={art.slug}
                          href={`/support/${art.slug}`}
                          onClick={() => setSearchQuery("")}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[8px] hover:bg-[#E5EEF6]/50 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1A1A1A] truncate">
                              {t(art.titleKey)}
                            </p>
                            {cat && (
                              <p className="text-xs text-[#666666] truncate">
                                {t(cat.titleKey)}
                              </p>
                            )}
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#8A8A8A] flex-shrink-0" />
                        </Link>
                      );
                    })}
                    {searchResults.faqs.map((faq) => (
                      <Link
                        key={faq.id}
                        href="/support#faq"
                        onClick={() => setSearchQuery("")}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[8px] hover:bg-[#E5EEF6]/50 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1B5888]">
                            {t("help_faq_title")}
                          </p>
                          <p className="text-sm font-medium text-[#1A1A1A] truncate">
                            {t(faq.questionKey)}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#8A8A8A] flex-shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Collapsible Sidebar Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E5E3DF] bg-white max-h-[75vh] overflow-y-auto px-4 py-4 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
            {sidebarContent}
          </div>
        )}
      </div>

      {/* Main 2-Column / 3-Column SaaS Docs Workspace */}
      <div className="flex-grow max-w-[1440px] w-full mx-auto flex items-start">
        {/* Persistent Left Sidebar (Desktop) */}
        <aside className="hidden lg:block w-[280px] flex-shrink-0 sticky top-[180px] h-[calc(100vh-180px)] overflow-y-auto border-r border-[#E5E3DF] bg-white px-4 py-6">
          {sidebarContent}
        </aside>

        {/* Center Content Pane */}
        <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
          <div className="max-w-4xl mx-auto">{children}</div>
        </main>

        {/* Optional Right "On This Page" TOC (Desktop xl+) */}
        {rightSidebar && (
          <aside className="hidden xl:block w-[248px] flex-shrink-0 sticky top-[180px] h-[calc(100vh-180px)] overflow-y-auto px-5 py-8 border-l border-[#E5E3DF] bg-[#F8F7F5]/60">
            {rightSidebar}
          </aside>
        )}
      </div>

      {/* Compact Brand Footer */}
      <footer className="py-8 border-t border-[#E5E3DF] bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#666666]">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/logo.png"
              alt="Stanomer"
              className="w-5 h-5 object-contain"
            />
            <span className="font-bold text-[#1A1A1A]">Stanomer</span>
            <span className="text-[#8A8A8A]">© 2026</span>
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 font-semibold">
            <Link
              href="/support"
              className="text-[#1B5888] hover:text-[#12406A] transition-colors"
            >
              {t("help_breadcrumb_home")}
            </Link>
            <Link href="/guide" className="hover:text-[#1B5888] transition-colors">
              {t("footer_guide")}
            </Link>
            <Link href="/privacy" className="hover:text-[#1B5888] transition-colors">
              {t("footer_privacy")}
            </Link>
            <Link href="/terms" className="hover:text-[#1B5888] transition-colors">
              {t("footer_terms")}
            </Link>
            <Link href="/changelog" className="hover:text-[#1B5888] transition-colors">
              {t("footer_changelog")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
