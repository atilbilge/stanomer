"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLanguage, Language } from "./LanguageProvider";
import { captureUtmParams } from "../lib/utm";
import {
  ChevronDown,
  Menu,
  X,
  ArrowUpRight,
  Users,
  BookOpen,
  Building2,
  Home,
  CheckSquare,
  ShieldCheck,
  Calculator,
  Play,
  Globe,
  MapPin,
  FileText,
  CheckCircle2,
  type LucideIcon
} from "lucide-react";

const quickGuideLabels: Record<Language, { belgrade: string; noviSad: string; lease: string; beliKarton: string }> = {
  TR: {
    belgrade: "Belgrad Rehberi",
    noviSad: "Novi Sad Rehberi",
    lease: "Kira Sözleşmesi",
    beliKarton: "Beli Karton"
  },
  EN: {
    belgrade: "Belgrade Guide",
    noviSad: "Novi Sad Guide",
    lease: "Lease Agreement",
    beliKarton: "Beli Karton"
  },
  SR_LAT: {
    belgrade: "Vodič za Beograd",
    noviSad: "Vodič za Novi Sad",
    lease: "Ugovor o zakupu",
    beliKarton: "Beli karton"
  },
  SR_CYR: {
    belgrade: "Водич за Београд",
    noviSad: "Водич за Нови Сад",
    lease: "Уговор о закупу",
    beliKarton: "Бели картон"
  },
  RU: {
    belgrade: "Гайд по Белграду",
    noviSad: "Гайд по Нови-Саду",
    lease: "Договор аренды",
    beliKarton: "Белый картон"
  }
};

const belgradeGuideRoutes: Record<Language, string> = {
  TR: "/guide/belgrad-kiralik-daire-rehberi",
  EN: "/guide/belgrade-apartment-rental-guide",
  SR_LAT: "/guide/vodic-za-izdavanje-stanova-beograd",
  SR_CYR: "/guide/vodic-za-izdavanje-stanova-beograd-cirilica",
  RU: "/guide/belgrade-apartment-rental-guide-ru"
};

const noviSadGuideRoutes: Record<Language, string> = {
  TR: "/guide/novi-sad-mulk-yonetimi-rehberi",
  EN: "/guide/novi-sad-property-management-guide",
  SR_LAT: "/guide/upravljanje-nekretninama-novi-sad",
  SR_CYR: "/guide/upravljanje-nekretninama-novi-sad-cirilica",
  RU: "/guide/novi-sad-property-management-guide-ru"
};

const leaseAgreementGuideRoutes: Record<Language, string> = {
  TR: "/guide/sirbistan-kira-sozlesmesi-rehberi",
  EN: "/guide/serbia-lease-agreement-guide",
  SR_LAT: "/guide/ugovor-o-zakupu-stana-srbija",
  SR_CYR: "/guide/ugovor-o-zakupu-stana-srbija-cirilica",
  RU: "/guide/serbia-lease-agreement-guide-ru"
};

const beliKartonGuideRoutes: Record<Language, string> = {
  TR: "/guide/dijital-gocmenlere-ev-kiralama-beli-karton",
  EN: "/guide/renting-to-foreigners-digital-nomads-beli-karton",
  SR_LAT: "/guide/izdavanje-stana-strancima-beli-karton",
  SR_CYR: "/guide/izdavanje-stana-strancima-beli-karton-cirilica",
  RU: "/guide/renting-to-foreigners-digital-nomads-beli-karton-ru"
};

const IOS_APP_URL = "https://apps.apple.com/us/app/stanomer/id6762311157";
const ANDROID_APP_URL = "https://play.google.com/store/apps/details?id=com.aboptima.stanomer";
const WEB_APP_URL = "/agency-panel";

const languages: { code: Language; codeLabel: string; nativeLabel: string; flag: string }[] = [
  { code: "EN", codeLabel: "EN", nativeLabel: "English", flag: "🇬🇧" },
  { code: "SR_LAT", codeLabel: "SR", nativeLabel: "Srpski (Lat)", flag: "🇷🇸" },
  { code: "SR_CYR", codeLabel: "СРБ", nativeLabel: "Српски (Ћир)", flag: "🇷🇸" },
  { code: "RU", codeLabel: "RU", nativeLabel: "Русский", flag: "🇷🇺" },
  { code: "TR", codeLabel: "TR", nativeLabel: "Türkçe", flag: "🇹🇷" }
];

export function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  // Dropdowns
  const [openDropdown, setOpenDropdown] = useState<"individuals" | "agencies" | "app" | "language" | null>(null);

  // Mobile
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const demoBtnRef = useRef<HTMLAnchorElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    captureUtmParams();
  }, []);

  useEffect(() => {
    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    const handleMouseMove = (e: MouseEvent) => {
      const btn = demoBtnRef.current;
      if (!btn) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const pctX = Math.max(0, Math.min(100, (e.clientX / vw) * 100));
      const pctY = Math.max(0, Math.min(100, (e.clientY / vh) * 100));
      btn.style.setProperty("--demo-mx", `${pctX.toFixed(1)}%`);
      btn.style.setProperty("--demo-my", `${pctY.toFixed(1)}%`);
      btn.style.setProperty("--demo-mx-pct", `${pctX.toFixed(1)}%`);
      btn.style.setProperty("--demo-glow", "1");
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (demoBtnRef.current) {
          demoBtnRef.current.style.setProperty("--demo-glow", "0.25");
        }
      }, 450);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (idleTimer) clearTimeout(idleTimer);
    };
  }, []);

  // Close dropdown on outside click or ESC
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleMouseEnter = (type: "individuals" | "agencies" | "app" | "language") => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setOpenDropdown(type);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 180);
  };

  const isBeliKartonGuide = !!pathname && (
    pathname.includes("beli-karton") ||
    pathname.includes("digital-nomads") ||
    pathname.includes("strancima")
  );
  const isLeaseAgreementGuide = !!pathname && !isBeliKartonGuide && (
    pathname.includes("lease-agreement") ||
    pathname.includes("ugovor-o-zakupu") ||
    pathname.includes("kira-sozlesmesi")
  );
  const isNoviSadGuide = !!pathname && !isLeaseAgreementGuide && !isBeliKartonGuide && (pathname.includes("novi-sad") || pathname.includes("upravljanje-nekretninama"));
  const isBelgradeGuide = !!pathname && !isLeaseAgreementGuide && !isBeliKartonGuide && (
    pathname.includes("belgrade") || 
    pathname.includes("belgrad") || 
    pathname.includes("beograd")
  );

  const handleLanguageClick = (targetLang: Language) => {
    setLang(targetLang);
    if (isBeliKartonGuide) {
      const targetPath = beliKartonGuideRoutes[targetLang] || beliKartonGuideRoutes.EN;
      router.push(targetPath);
    } else if (isLeaseAgreementGuide) {
      const targetPath = leaseAgreementGuideRoutes[targetLang] || leaseAgreementGuideRoutes.EN;
      router.push(targetPath);
    } else if (isNoviSadGuide) {
      const targetPath = noviSadGuideRoutes[targetLang] || noviSadGuideRoutes.EN;
      router.push(targetPath);
    } else if (isBelgradeGuide) {
      const targetPath = belgradeGuideRoutes[targetLang] || belgradeGuideRoutes.EN;
      router.push(targetPath);
    }
  };

  const isDirectoryActive =
    pathname?.startsWith("/real-estate-agencies") ||
    pathname?.startsWith("/acente-bul") ||
    pathname?.startsWith("/find-agency");
  const isIndividualsActive = !isDirectoryActive && (pathname?.startsWith("/individuals") || pathname?.startsWith("/guide"));
  const isAgenciesActive = pathname?.startsWith("/agencies") || pathname?.startsWith("/agency-") || pathname?.startsWith("/agency_");

  const currentLangConfig = languages.find((l) => l.code === lang) || languages[0];
  const guideLabels = quickGuideLabels[lang] || quickGuideLabels.EN;

  const menus: Record<"individuals" | "agencies", { href: string; icon: LucideIcon; color: string; title: string; desc?: string; badge?: string }[]> = {
    individuals: [
      { href: "/individuals", icon: Users, color: "text-blue-600", title: t("nav_ind_overview_title"), desc: t("nav_ind_overview_desc") },
      { href: "/guide", icon: BookOpen, color: "text-indigo-600", title: t("nav_ind_guides_title"), desc: t("nav_ind_guides_desc") }
    ],
    agencies: [
      { href: "/agencies", icon: Building2, color: "text-[#1B5888]", title: t("nav_agency_overview_title"), desc: t("nav_agency_overview_desc") }
    ]
  };
  const agencyAnchorLinks = [
    { href: "/agencies#section-portfolio", icon: Globe, color: "text-[#1B5888]", label: t("nav_agency_mod_portfolio"), desc: t("nav_agency_mod_portfolio_sub"), badge: t("nav_agency_optional_badge") },
    { href: "/agencies#section-property-lease", icon: Home, color: "text-[#2A6E43]", label: t("nav_agency_mod_property"), desc: t("nav_agency_mod_property_sub"), badge: t("nav_agency_optional_badge") },
    { href: "/agencies#section-tasks", icon: CheckSquare, color: "text-indigo-600", label: t("nav_agency_mod_tasks"), desc: t("nav_agency_mod_tasks_sub") },
    { href: "/agencies#section-compliance", icon: ShieldCheck, color: "text-[#1B5888]", label: t("nav_agency_mod_compliance"), desc: t("nav_agency_mod_compliance_sub") },
    { href: "/agencies#section-pricing", icon: Calculator, color: "text-amber-600", label: t("nav_agency_pricing"), desc: t("nav_agency_pricing_sub") }
  ];
  const guideLinks = [
    { href: belgradeGuideRoutes[lang] || belgradeGuideRoutes.EN, icon: MapPin, color: "text-rose-500", label: guideLabels.belgrade },
    { href: noviSadGuideRoutes[lang] || noviSadGuideRoutes.EN, icon: MapPin, color: "text-rose-500", label: guideLabels.noviSad },
    { href: leaseAgreementGuideRoutes[lang] || leaseAgreementGuideRoutes.EN, icon: FileText, color: "text-blue-600", label: guideLabels.lease },
    { href: beliKartonGuideRoutes[lang] || beliKartonGuideRoutes.EN, icon: CheckCircle2, color: "text-emerald-600", label: guideLabels.beliKarton }
  ];

  const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
  const panel = "absolute top-full mt-2 bg-white rounded-lg border border-slate-200 shadow-lg p-1.5 z-50 before:content-[''] before:absolute before:inset-x-0 before:bottom-full before:h-2";
  const itemCls = `block rounded-md px-3 py-2 hover:bg-slate-50 ${focus}`;
  const topCls = (active: boolean) =>
    `inline-flex items-center gap-1 px-3 py-2 rounded-md text-sm cursor-pointer ${focus} ${
      active ? "text-slate-900 font-semibold" : "text-slate-600 hover:text-slate-900"
    }`;

  const renderDropdown = (key: "individuals" | "agencies", label: string, active: boolean, withGuides: boolean) => (
    <div className="relative" onMouseEnter={() => handleMouseEnter(key)} onMouseLeave={handleMouseLeave}>
      <button
        type="button"
        aria-expanded={openDropdown === key}
        aria-controls={`nav-${key}-menu`}
        onClick={() => setOpenDropdown(openDropdown === key ? null : key)}
        className={topCls(!!active || openDropdown === key)}
      >
        {label}
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openDropdown === key ? "rotate-180" : ""}`} />
      </button>
      {openDropdown === key && (
        <div id={`nav-${key}-menu`} className={`${panel} left-0 w-80`}>
          {menus[key].map((m) => (
            <Link
              key={m.href}
              href={m.href}
              onClick={() => {
                setOpenDropdown(null);
                if (pathname === m.href && typeof window !== "undefined") {
                  if (window.location.hash) {
                    window.history.replaceState(null, "", m.href);
                  }
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              aria-current={pathname === m.href ? "page" : undefined}
              className={`${itemCls} flex items-start gap-3`}
            >
              <m.icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${m.color}`} aria-hidden="true" />
              <span>
                <span className="block text-sm font-medium text-slate-900">{m.title}</span>
                {m.desc && <span className="block text-xs text-slate-500 mt-0.5">{m.desc}</span>}
              </span>
            </Link>
          ))}
          {key === "agencies" && (
            <div className="mt-1.5 pt-1.5 border-t border-slate-100 space-y-0.5">
              {agencyAnchorLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    setOpenDropdown(null);
                    const hash = item.href.split("#")[1];
                    if (pathname === "/agencies" && hash) {
                      const el = document.getElementById(hash);
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                  className={`${itemCls} flex items-start gap-3`}
                >
                  <item.icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${item.color}`} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-slate-900 leading-snug">
                      {item.label}
                      {item.badge && (
                        <span className="ml-1.5 inline-block text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded align-middle">
                          {item.badge}
                        </span>
                      )}
                    </span>
                    <span className="block text-xs text-slate-500 mt-0.5 leading-snug">
                      {item.desc}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}
          {withGuides && (
            <div className="mt-1.5 pt-1.5 border-t border-slate-100">
              {guideLinks.map((g) => (
                <Link key={g.href} href={g.href} onClick={() => setOpenDropdown(null)} className={`${itemCls} text-sm text-slate-600 hover:text-slate-900 py-1.5 flex items-center gap-3`}>
                  <g.icon className={`w-4 h-4 flex-shrink-0 ${g.color}`} aria-hidden="true" />
                  {g.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <nav
      ref={navRef}
      aria-label="Primary"
      className="h-[80px] flex items-center fixed top-0 w-full z-[1000] bg-white border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex justify-between items-center">
        <div className="flex items-center gap-6">
          <a href="/" className={`flex items-center gap-2 no-underline flex-shrink-0 rounded-md ${focus}`}>
            <img src="/assets/logo.png" alt="Stanomer Logo" className="h-[30px] w-auto object-contain" />
            <span className="font-bold text-xl text-slate-900 tracking-tight">Stanomer</span>
          </a>

          <div className="hidden md:flex items-center gap-1">
            {renderDropdown("individuals", t("nav_for_individuals"), isIndividualsActive, true)}
            {renderDropdown("agencies", t("nav_for_agencies"), isAgenciesActive, false)}
            <Link
              href="/real-estate-agencies"
              aria-current={isDirectoryActive ? "page" : undefined}
              className={`${topCls(!!isDirectoryActive)} group text-[#1B5888] hover:text-[#12406A] hover:bg-[#E5EEF6]/70 active:bg-[#E5EEF6] transition-colors`}
            >
              <span className="underline-offset-4 group-hover:underline">{t("nav_ind_agencies_title")}</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60 transition group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language */}
          <div className="relative hidden md:block" onMouseEnter={() => handleMouseEnter("language")} onMouseLeave={handleMouseLeave}>
            <button
              type="button"
              aria-expanded={openDropdown === "language"}
              aria-controls="nav-language-menu"
              aria-label="Language Selector"
              onClick={() => setOpenDropdown(openDropdown === "language" ? null : "language")}
              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-md text-sm text-slate-600 hover:text-slate-900 cursor-pointer ${focus}`}
            >
              {currentLangConfig.codeLabel}
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
            {openDropdown === "language" && (
              <div id="nav-language-menu" className={`${panel} right-0 w-48`}>
                {languages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    aria-current={lang === l.code ? "true" : undefined}
                    onClick={() => {
                      handleLanguageClick(l.code);
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left cursor-pointer text-sm ${itemCls} ${lang === l.code ? "font-semibold text-slate-900" : "text-slate-600"}`}
                  >
                    {l.nativeLabel}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Launch Interactive Demo */}
          <Link
            ref={demoBtnRef}
            href="/agency-panel?launch_demo=1"
            className={`st-demo-glow-btn hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#1B5888]/45 text-sm font-bold text-[#12406A] cursor-pointer ${focus}`}
          >
            <Play className="w-3.5 h-3.5 text-[#1B5888] fill-[#1B5888]" aria-hidden="true" />
            <span>{t("lp_hero_cta_demo")}</span>
          </Link>

          {/* Get the app */}
          <div className="relative hidden sm:block" onMouseEnter={() => handleMouseEnter("app")} onMouseLeave={handleMouseLeave}>
            <button
              type="button"
              aria-expanded={openDropdown === "app"}
              aria-controls="nav-app-menu"
              onClick={() => setOpenDropdown(openDropdown === "app" ? null : "app")}
              className={`inline-flex items-center gap-1.5 bg-[#1B5888] hover:bg-[#12406A] text-white text-sm font-semibold px-4 py-2 rounded-[10px] transition-colors cursor-pointer ${focus}`}
            >
              {t("nav_btn_get_app")}
              <ChevronDown className="w-4 h-4" />
            </button>
            {openDropdown === "app" && (
              <div id="nav-app-menu" className={`${panel} right-0 w-72`}>
                <Link
                  href={WEB_APP_URL}
                  onClick={() => setOpenDropdown(null)}
                  className={`${itemCls} flex items-start gap-3`}
                >
                  <Globe className="w-4 h-4 mt-0.5 text-[#1B5888] flex-shrink-0" aria-hidden="true" />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium text-slate-900">{t("nav_web_app_title")}</span>
                    <span className="block text-xs text-slate-500 mt-0.5">{t("nav_web_app_sub")}</span>
                  </span>
                </Link>
                <a
                  href={IOS_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpenDropdown(null)}
                  className={`${itemCls} flex items-start gap-3`}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 mt-0.5 text-[#1A1A1A] flex-shrink-0" fill="currentColor" aria-hidden="true">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.7-.115 1.85-1.01 2.96 1.07.08 2.16-.52 2.83-1.33z" />
                  </svg>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center justify-between text-sm font-medium text-slate-900">
                      <span>App Store</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    </span>
                    <span className="block text-xs text-slate-500 mt-0.5">{t("nav_app_store_sub")}</span>
                  </span>
                </a>
                <a
                  href={ANDROID_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpenDropdown(null)}
                  className={`${itemCls} flex items-start gap-3`}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 mt-0.5 text-[#1B5888] flex-shrink-0" fill="currentColor" aria-hidden="true">
                    <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z" />
                  </svg>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center justify-between text-sm font-medium text-slate-900">
                      <span>Google Play</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    </span>
                    <span className="block text-xs text-slate-500 mt-0.5">{t("nav_google_play_sub")}</span>
                  </span>
                </a>
              </div>
            )}
          </div>

          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle Menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`md:hidden p-2 rounded-md text-slate-700 hover:bg-slate-100 ${focus}`}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-[80px] left-0 w-full h-[calc(100dvh-80px)] bg-white z-[999] overflow-y-auto px-5 py-4">
          {(["individuals", "agencies"] as const).map((key) => (
            <section key={key} className="py-3 border-b border-slate-100">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                {key === "individuals" ? t("nav_for_individuals") : t("nav_for_agencies")}
              </h2>
              {menus[key].map((m) => (
                <Link
                  key={m.href}
                  href={m.href}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (pathname === m.href && typeof window !== "undefined") {
                      if (window.location.hash) {
                        window.history.replaceState(null, "", m.href);
                      }
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="block py-2"
                >
                  <span className="block text-sm font-medium text-slate-900">{m.title}</span>
                  {m.desc && <span className="block text-xs text-slate-500 mt-0.5">{m.desc}</span>}
                </Link>
              ))}
              {key === "agencies" &&
                agencyAnchorLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 pl-3"
                  >
                    <span className="flex items-center gap-2 text-sm font-medium text-slate-800">
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {item.badge}
                        </span>
                      )}
                    </span>
                    <span className="block text-xs text-slate-500 mt-0.5">{item.desc}</span>
                  </Link>
                ))}
              {key === "individuals" &&
                guideLinks.map((g) => (
                  <Link key={g.href} href={g.href} onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-sm text-slate-600">
                    {g.label}
                  </Link>
                ))}
            </section>
          ))}
          <Link
            href="/real-estate-agencies"
            aria-current={isDirectoryActive ? "page" : undefined}
            onClick={() => setMobileMenuOpen(false)}
            className="block py-4 border-b border-slate-100 text-sm font-medium text-slate-900"
          >
            {t("nav_ind_agencies_title")}
          </Link>

          <section className="py-3 border-b border-slate-100">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">{t("nav_btn_get_app")}</h2>
            <Link href={WEB_APP_URL} onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-slate-900">
              {t("nav_web_app_title")}
            </Link>
            <a href={IOS_APP_URL} target="_blank" rel="noopener noreferrer" className="block py-2 text-sm text-slate-600">App Store</a>
            <a href={ANDROID_APP_URL} target="_blank" rel="noopener noreferrer" className="block py-2 text-sm text-slate-600">Google Play</a>
          </section>

          <section className="py-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">{t("language") || "Language"}</h2>
            <div className="flex flex-wrap gap-2">
              {languages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  aria-current={lang === l.code ? "true" : undefined}
                  onClick={() => {
                    handleLanguageClick(l.code);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-md text-sm border ${
                    lang === l.code ? "border-slate-900 text-slate-900 font-semibold" : "border-slate-200 text-slate-600"
                  }`}
                >
                  {l.codeLabel}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </nav>
  );
}
