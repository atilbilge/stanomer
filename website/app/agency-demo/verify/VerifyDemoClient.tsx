"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "../../../components/LanguageProvider";
import {
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Building2,
  Compass,
} from "lucide-react";
import { AgencyDemoModal } from "../../../components/AgencyDemoModal";
import { supabase } from "../../../lib/supabaseClient";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

export function VerifyDemoClient() {
  const { lang, t, setLang } = useLanguage();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const rawUrlLang = searchParams.get("lang") || searchParams.get("locale");

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [wasExpired, setWasExpired] = useState(false);
  const [agencyName, setAgencyName] = useState<string | null>(null);
  const [targetUrl, setTargetUrl] = useState<string>("/dev-app/");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  // Synchronize language from URL if present
  useEffect(() => {
    if (rawUrlLang) {
      let clean = rawUrlLang.toUpperCase().replace("-", "_");
      if (clean === "SR" || clean === "RS" || clean === "SRB") clean = "SR_LAT";
      if (["TR", "EN", "SR_LAT", "SR_CYR", "RU"].includes(clean)) {
        setLang(clean as any);
      }
    }
  }, [rawUrlLang, setLang]);

  let activeLang = "SR_LAT";
  if (rawUrlLang) {
    let clean = rawUrlLang.toUpperCase().replace("-", "_");
    if (clean === "SR" || clean === "RS" || clean === "SRB") clean = "SR_LAT";
    if (["TR", "EN", "SR_LAT", "SR_CYR", "RU"].includes(clean)) activeLang = clean;
  } else if (lang) {
    activeLang = lang;
  }

  let flutterLocale = "sr_Latn";
  if (activeLang === "TR") flutterLocale = "tr";
  else if (activeLang === "EN") flutterLocale = "en";
  else if (activeLang === "RU") flutterLocale = "ru";
  else if (activeLang === "SR_CYR") flutterLocale = "sr_Cyrl";
  else if (activeLang === "SR_LAT") flutterLocale = "sr_Latn";

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setErrorMessage(t("demo_verify_err_missing"));
      return;
    }

    const verifyAndLogin = async () => {
      try {
        const supabaseUrl = "https://nbcbfmhztnnhfnapvaet.supabase.co";
        const supabaseKey = "sb_publishable_kY2aoizXZkGz2DsG6-sg-Q_Vm2Ef2mq";

        // 1. Verify demo token and provision agency sandbox user on Dev Supabase
        const res = await fetch(`${supabaseUrl}/rest/v1/rpc/verify_agency_demo_token`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({ p_token: token }),
        });

        const data = await res.json();

        if (res.ok && data?.success) {
          setSuccess(true);
          setAgencyName(data.agency_name || null);
          if (data.was_expired) {
            setWasExpired(true);
          }

          // 2. Perform browser authentication with Supabase SDK
          if (data.email && data.temp_password) {
            try {
              const { error: signInErr } = await supabase.auth.signInWithPassword({
                email: data.email,
                password: data.temp_password,
              });
              if (signInErr) {
                console.warn("Supabase signInWithPassword error:", signInErr);
              }
            } catch (authErr) {
              console.warn("Direct session initialization note:", authErr);
            }
          }

          // 2.2 Store Flutter app locale and stanomer website lang
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem("flutter.app_locale", flutterLocale);
              localStorage.setItem("stanomer_lang", activeLang);
            } catch {}
          }

          // 2.5 Auto-trigger agency theme & logo scraping if website is configured
          if (data.user_id) {
            try {
              fetch(`${supabaseUrl}/rest/v1/profiles?id=eq.${data.user_id}&select=website_url`, {
                headers: {
                  apikey: supabaseKey,
                  Authorization: `Bearer ${supabaseKey}`,
                },
              })
                .then((r) => r.json())
                .then((rows) => {
                  const siteUrl = rows?.[0]?.website_url;
                  if (siteUrl && typeof siteUrl === "string" && siteUrl.trim()) {
                    fetch("/api/scrape-agency-theme", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        url: siteUrl.trim(),
                        agency_id: data.user_id,
                      }),
                    }).catch(() => {
                      try {
                        let cleanUrl = siteUrl.trim();
                        if (!/^https?:\/\//i.test(cleanUrl)) cleanUrl = "https://" + cleanUrl;
                        let domain = new URL(cleanUrl).hostname;
                        if (domain.includes(".") && !domain.startsWith("www.")) {
                          domain = `www.${domain}`;
                        }
                        const faviconUrl = `https://images.weserv.nl/?url=www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}%26sz=128`;
                        fetch(`${supabaseUrl}/rest/v1/profiles?id=eq.${data.user_id}`, {
                          method: "PATCH",
                          headers: {
                            "Content-Type": "application/json",
                            apikey: supabaseKey,
                            Authorization: `Bearer ${supabaseKey}`,
                          },
                          body: JSON.stringify({
                            logo_url: faviconUrl,
                            updated_at: new Date().toISOString(),
                          }),
                        }).catch(() => {});
                      } catch {}
                    });
                  }
                })
                .catch(() => {});
            } catch {}
          }

          // 3. Store verified status in localStorage for /agency-panel
          if (typeof window !== "undefined") {
            try {
              const currentDemo = localStorage.getItem("stanomer_agency_demo");
              const parsedDemo = currentDemo ? JSON.parse(currentDemo) : {};
              localStorage.setItem(
                "stanomer_agency_demo",
                JSON.stringify({
                  ...parsedDemo,
                  token,
                  agencyName: data.agency_name || parsedDemo.agencyName || "Agency",
                  email: data.email || parsedDemo.email,
                  userId: data.user_id,
                  isVerified: true,
                  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                })
              );
            } catch {}
          }

          // 4. Target URL for the Next.js Agency Panel with token and language
          const appUrl = `/agency-panel?verified_demo=1&demo_token=${encodeURIComponent(token)}&lang=${encodeURIComponent(activeLang)}`;
          setTargetUrl(appUrl);

          // 5. Auto-redirect to the agency panel
          setTimeout(() => {
            if (typeof window !== "undefined") {
              window.location.href = appUrl;
            }
          }, 1200);
        } else {
          setSuccess(false);
          setErrorMessage(data?.message || t("demo_verify_err_expired"));
        }
      } catch {
        setSuccess(false);
        setErrorMessage(t("demo_verify_err_network"));
      } finally {
        setLoading(false);
      }
    };

    verifyAndLogin();
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1A1A1A] flex flex-col font-sans selection:bg-[#1B5888] selection:text-white">
      <div className="h-[80px]" aria-hidden="true" />

      <main id="main-content" className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6">
        <div className="w-full max-w-lg">
          <div className="bg-white py-10 px-6 sm:px-10 rounded-[16px] border border-[#E5E3DF] text-center">
            {loading ? (
              <div className="py-10 space-y-4">
                <div className="mx-auto w-14 h-14 rounded-full border-[3px] border-[#E5EEF6] border-t-[#1B5888] animate-spin" aria-hidden="true" />
                <div className="space-y-1.5">
                  <h1 className="text-xl font-semibold text-[#1A1A1A]">
                    {t("demo_verify_loading_title")}
                  </h1>
                  <p className="text-sm text-[#575551]">
                    {t("demo_verify_loading_desc")}
                  </p>
                </div>
              </div>
            ) : success ? (
              <div className="py-2 space-y-6">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-[#E6F3EA] text-[#2A6E43]">
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </div>

                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5EEF6] text-[#12406A] text-xs font-semibold border border-[#1B5888]/20">
                    <Building2 className="w-3.5 h-3.5 text-[#1B5888]" aria-hidden="true" />
                    <span>{agencyName || t("demo_verify_sandbox_badge")}</span>
                  </div>

                  <h1 className="text-2xl font-semibold text-[#1A1A1A] tracking-tight">
                    {t("demo_verify_success_title")}
                  </h1>

                  {wasExpired && (
                    <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#FBF1DC] text-[#8A5206] text-xs font-semibold border border-[#E0A63A]">
                      <span>{t("demo_verify_renewed_note")}</span>
                    </div>
                  )}

                  <p className="text-sm text-[#4A4A4A] leading-relaxed max-w-md mx-auto">
                    {t("demo_verify_success_desc")}
                  </p>
                </div>

                <div className="pt-1">
                  <a
                    href={targetUrl}
                    className={`group w-full min-h-[48px] inline-flex justify-center items-center gap-2.5 px-6 py-3.5 rounded-[10px] text-white bg-[#1B5888] hover:bg-[#12406A] font-semibold text-sm sm:text-base shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 ${focusRing}`}
                  >
                    <span>{t("demo_verify_launch_btn")}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>

                <div className="p-4 bg-[#F8F7F5] rounded-[12px] border border-[#E5E3DF] text-left space-y-1.5 text-xs text-[#4A4A4A]">
                  <p className="font-semibold text-[#1A1A1A] flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-[#1B5888] shrink-0" aria-hidden="true" />
                    <span>{t("demo_verify_next_title")}</span>
                  </p>
                  <p className="leading-relaxed">
                    {t("demo_verify_next_desc")}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-4 space-y-6">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-[#FBF1DC] text-[#8A5206]">
                  <AlertTriangle className="h-8 w-8" aria-hidden="true" />
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl font-semibold text-[#1A1A1A] tracking-tight">
                    {t("demo_verify_expired_title")}
                  </h1>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed max-w-md mx-auto">
                    {errorMessage || t("demo_verify_expired_desc")}
                  </p>
                </div>

                <div className="pt-1 flex flex-col sm:flex-row justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsDemoModalOpen(true)}
                    className={`min-h-[46px] inline-flex justify-center items-center gap-2 px-6 py-3 rounded-[10px] text-white bg-[#1B5888] hover:bg-[#12406A] font-semibold text-sm transition-colors cursor-pointer ${focusRing}`}
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    <span>{t("demo_verify_request_new_btn")}</span>
                  </button>
                  <Link
                    href="/"
                    className={`min-h-[46px] inline-flex justify-center items-center px-5 py-3 border border-[#E5E3DF] text-sm font-semibold rounded-[10px] text-[#4A4A4A] hover:text-[#1A1A1A] bg-white hover:bg-[#F1EFEA] transition-colors ${focusRing}`}
                  >
                    {t("agency_demo_back_home")}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <AgencyDemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        defaultAgencyName={agencyName || ""}
      />
    </div>
  );
}
