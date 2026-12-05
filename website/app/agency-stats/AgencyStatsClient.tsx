"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { useLanguage } from "../../components/LanguageProvider";
import {
  QrCode,
  Mail,
  KeyRound,
  ArrowRight,
  TrendingUp,
  Building2,
  CheckCircle2,
  ShieldCheck,
  LogOut,
  Download,
  UserCheck,
  AlertCircle,
  BarChart3,
} from "lucide-react";
import {
  requestAgencyOtp,
  verifyAgencyOtp,
  lookupReferralAgency,
} from "../../lib/referralClientService";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

const inputBase =
  "w-full min-h-[46px] pl-11 pr-4 py-3 bg-[#F8F7F5] border border-[#E5E3DF] hover:border-[#CFCBC4] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/20 focus:bg-white focus:outline-none rounded-[10px] text-sm text-[#1A1A1A] placeholder:text-[#575551] transition-colors";

interface PartnerInfo {
  id: string;
  agency_name: string;
  contact_name?: string;
  email: string;
  slug: string;
  referral_code: string;
  city?: string;
}

interface StatsData {
  totalReferred: number;
  landlordCount: number;
  tenantCount: number;
}

interface TrendItem {
  label: string;
  count: number;
}

export function AgencyStatsClient() {
  const { t } = useLanguage();

  const [screenState, setScreenState] = useState<"email" | "otp" | "dashboard">("email");
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [initialChecking, setInitialChecking] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const [partner, setPartner] = useState<PartnerInfo | null>(null);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [trend, setTrend] = useState<TrendItem[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  // 1. Check existing session on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const localPartnerStr = localStorage.getItem("stanomer_agency_partner");
        if (localPartnerStr) {
          const localPartner = JSON.parse(localPartnerStr);
          if (localPartner?.email) {
            setPartner(localPartner);
            const lookup = await lookupReferralAgency(localPartner.email);
            if (lookup.stats) setStats(lookup.stats);
            setScreenState("dashboard");
            setInitialChecking(false);
            return;
          }
        }

        const res = await fetch("/api/agency-stats/dashboard");
        if (res.ok) {
          const contentType = res.headers.get("content-type") || "";
          if (contentType.includes("application/json")) {
            const data = await res.json();
            if (data.success && data.partner) {
              setPartner(data.partner);
              setStats(data.stats);
              setTrend(data.trend || []);
              setScreenState("dashboard");
            }
          }
        }
      } catch (e) {
        console.warn("Session check warning:", e);
      } finally {
        setInitialChecking(false);
      }
    }

    checkSession();
  }, []);

  // Generate QR Code preview on dashboard state
  useEffect(() => {
    if (partner?.slug && screenState === "dashboard") {
      const codeToken = partner.referral_code || partner.slug;
      const targetUrl = `stanomer://referral?token=${codeToken}`;

      if (canvasRef.current) {
        QRCode.toCanvas(
          canvasRef.current,
          targetUrl,
          {
            width: 400,
            margin: 2,
            color: {
              dark: "#12406A",
              light: "#ffffff",
            },
          },
          (err) => {
            if (err) console.error("QR Code error:", err);
            else if (canvasRef.current) {
              setQrDataUrl(canvasRef.current.toDataURL("image/png"));
            }
          }
        );
      }
    }
  }, [partner, screenState]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage(t("invalid_email"));
      return;
    }

    setLoading(true);
    try {
      const data = await requestAgencyOtp(email.trim());

      if (data.isRateLimited) {
        setErrorMessage(data.message);
      } else if (data.success) {
        setInfoMessage(data.message);
        setScreenState("otp");
      } else {
        setErrorMessage(data.message || t("error_msg"));
      }
    } catch (err) {
      console.error("Request OTP Error:", err);
      setErrorMessage(t("error_msg"));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setErrorMessage(t("stats_otp_label"));
      return;
    }

    setLoading(true);
    try {
      const data = await verifyAgencyOtp(email.trim(), otpCode.trim());

      if (data.success && data.partner) {
        setPartner(data.partner);
        const lookup = await lookupReferralAgency(data.partner.email);
        if (lookup.stats) setStats(lookup.stats);
        setScreenState("dashboard");
      } else {
        setErrorMessage(data.message || t("error_msg"));
      }
    } catch (err) {
      console.error("Verify OTP Error:", err);
      setErrorMessage(t("error_msg"));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      localStorage.removeItem("stanomer_agency_partner");
      await fetch("/api/agency-stats/logout", { method: "POST" });
    } catch (e) {
      console.error("Logout error:", e);
    } finally {
      setLoading(false);
      setPartner(null);
      setStats(null);
      setTrend([]);
      setEmail("");
      setOtpCode("");
      setScreenState("email");
    }
  };

  if (initialChecking) {
    return (
      <div className="min-h-screen bg-[#F8F7F5] flex items-center justify-center text-[#1A1A1A] font-sans">
        <div
          className="w-8 h-8 border-[3px] border-[#E5EEF6] border-t-[#1B5888] rounded-full animate-spin"
          role="status"
          aria-label="Loading"
        />
      </div>
    );
  }

  const maxTrendCount = Math.max(...trend.map((item) => item.count), 1);

  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col font-sans text-[#1A1A1A] overflow-x-clip selection:bg-[#1B5888] selection:text-white">
      <div className="h-[80px]" aria-hidden="true" />

      <main
        id="main-content"
        className="flex-1 py-12 md:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full flex flex-col justify-center"
      >
        {/* STATE 1: EMAIL ENTRY */}
        {screenState === "email" && (
          <div className="max-w-md mx-auto w-full space-y-6">
            <div className="text-center space-y-2.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5888]">
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("stats_portal_badge")}</span>
              </p>

              <h1 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight leading-[1.15]">
                {t("stats_email_title")}
              </h1>

              <p className="text-sm text-[#4A4A4A] leading-relaxed max-w-sm mx-auto">
                {t("stats_email_subtitle")}
              </p>
            </div>

            <div className="bg-white rounded-[16px] p-6 sm:p-8 border border-[#E5E3DF] space-y-5">
              {errorMessage && (
                <div
                  role="alert"
                  className="bg-[#FBEAE6] border border-[#B5432E]/25 text-[#A33C29] p-3.5 rounded-[10px] text-xs sm:text-sm font-medium flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleRequestOtp} className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="stats-email" className="block text-xs font-semibold text-[#1A1A1A]">
                    {t("stats_field_email")} <span className="text-[#1B5888]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      id="stats-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t("stats_placeholder_email")}
                      className={inputBase}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`group w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm sm:text-base shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 disabled:opacity-50 cursor-pointer ${focusRing}`}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                      <span>{t("stats_sending_code")}</span>
                    </>
                  ) : (
                    <>
                      <span>{t("stats_btn_send_code")}</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </form>

              <p className="pt-3 text-center text-xs text-[#575551] border-t border-[#E5E3DF]">
                {t("stats_otp_note")}
              </p>
            </div>
          </div>
        )}

        {/* STATE 2: OTP CODE ENTRY */}
        {screenState === "otp" && (
          <div className="max-w-md mx-auto w-full space-y-6">
            <div className="text-center space-y-2.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5888]">
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("stats_otp_title")}</span>
              </p>

              <h1 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight">
                {t("stats_otp_title")}
              </h1>

              <p className="text-sm text-[#4A4A4A] leading-relaxed">
                <strong className="text-[#1A1A1A]">{email}</strong> {t("stats_otp_subtitle")}
              </p>
            </div>

            <div className="bg-white rounded-[16px] p-6 sm:p-8 border border-[#E5E3DF] space-y-5">
              {infoMessage && (
                <div className="bg-[#E5EEF6] border border-[#1B5888]/20 text-[#12406A] p-3.5 rounded-[10px] text-xs sm:text-sm font-medium flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1B5888] shrink-0" aria-hidden="true" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="bg-[#FBEAE6] border border-[#B5432E]/25 text-[#A33C29] p-3.5 rounded-[10px] text-xs sm:text-sm font-medium flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="space-y-2 text-center">
                  <label htmlFor="stats-otp" className="block text-xs font-semibold text-[#1A1A1A]">
                    {t("stats_otp_label")}
                  </label>
                  <input
                    id="stats-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full min-h-[54px] py-3 text-center tracking-[0.45em] text-2xl font-mono tabular-nums font-semibold bg-[#F8F7F5] border border-[#E5E3DF] hover:border-[#CFCBC4] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/20 focus:bg-white focus:outline-none rounded-[10px] text-[#1A1A1A] placeholder:text-[#CFCBC4] placeholder:tracking-normal transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || otpCode.length !== 6}
                  className={`group w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm sm:text-base shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 cursor-pointer disabled:opacity-50 ${focusRing}`}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                      <span>{t("stats_verifying")}</span>
                    </>
                  ) : (
                    <>
                      <span>{t("stats_btn_login")}</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </form>

              <div className="flex items-center justify-between text-xs text-[#575551] pt-3 border-t border-[#E5E3DF]">
                <button
                  type="button"
                  onClick={() => {
                    setScreenState("email");
                    setErrorMessage("");
                    setInfoMessage("");
                  }}
                  className={`hover:text-[#1A1A1A] font-medium transition-colors cursor-pointer rounded ${focusRing}`}
                >
                  {t("stats_change_email")}
                </button>

                <button
                  type="button"
                  onClick={handleRequestOtp}
                  disabled={loading}
                  className={`text-[#1B5888] hover:text-[#12406A] font-semibold transition-colors cursor-pointer rounded ${focusRing}`}
                >
                  {t("stats_resend_code")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STATE 3: AUTHENTICATED DASHBOARD */}
        {screenState === "dashboard" && partner && (
          <div className="space-y-6">
            {/* Header & Logout bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-[16px] border border-[#E5E3DF]">
              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A6E43]">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t("stats_dash_badge")}</span>
                </p>
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight">
                  {partner.agency_name} {t("stats_dash_title_suffix")}
                </h1>
                <p className="text-xs text-[#575551] flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>{partner.email}</span>
                  {partner.city && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{partner.city}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>
                    {t("ref_code_label")}:{" "}
                    <code className="text-[#12406A] font-mono font-semibold bg-[#E5EEF6] px-2 py-0.5 rounded">
                      {partner.slug}
                    </code>
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#F8F7F5] hover:bg-[#F1EFEA] text-[#4A4A4A] hover:text-[#1A1A1A] text-xs font-semibold border border-[#E5E3DF] transition-colors cursor-pointer shrink-0 ${focusRing}`}
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{t("stats_logout")}</span>
              </button>
            </div>

            {/* 3 STAT CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {/* Total Referral Count Card */}
              <div className="bg-[#12406A] p-6 rounded-[14px] text-white space-y-2.5 border border-[#0E3152]">
                <div className="flex items-center justify-between text-[#C8DDF0]">
                  <span className="text-xs font-semibold">{t("stats_total_card")}</span>
                  <BarChart3 className="w-4 h-4 text-[#E0A63A]" aria-hidden="true" />
                </div>
                <p className="font-mono tabular-nums text-4xl font-semibold text-white">
                  {stats?.totalReferred ?? 0}
                </p>
                <p className="text-xs text-[#D8E7F5]">{t("stats_total_sub")}</p>
              </div>

              {/* Landlords Breakdown Card */}
              <div className="bg-white p-6 rounded-[14px] border border-[#E5E3DF] space-y-2.5">
                <div className="flex items-center justify-between text-[#575551]">
                  <span className="text-xs font-semibold">{t("stats_landlords_card")}</span>
                  <Building2 className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                </div>
                <p className="font-mono tabular-nums text-4xl font-semibold text-[#1A1A1A]">
                  {stats?.landlordCount ?? 0}
                </p>
                <p className="text-xs text-[#575551]">{t("stats_landlords_sub")}</p>
              </div>

              {/* Tenants Breakdown Card */}
              <div className="bg-white p-6 rounded-[14px] border border-[#E5E3DF] space-y-2.5">
                <div className="flex items-center justify-between text-[#575551]">
                  <span className="text-xs font-semibold">{t("stats_tenants_card")}</span>
                  <UserCheck className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                </div>
                <p className="font-mono tabular-nums text-4xl font-semibold text-[#1A1A1A]">
                  {stats?.tenantCount ?? 0}
                </p>
                <p className="text-xs text-[#575551]">{t("stats_tenants_sub")}</p>
              </div>
            </div>

            {/* TIME-BASED TREND GRAPH */}
            <div className="bg-white p-6 sm:p-7 rounded-[16px] border border-[#E5E3DF] space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                  <h2 className="text-base sm:text-lg font-semibold text-[#1A1A1A]">
                    {t("stats_trend_title")}
                  </h2>
                </div>
                <span className="text-xs text-[#575551] font-medium">{t("stats_trend_sub")}</span>
              </div>

              <div className="pt-3 pb-1">
                {trend.length > 0 ? (
                  <div className="flex items-end justify-between gap-2 sm:gap-4 h-48 px-2 border-b border-[#E5E3DF]">
                    {trend.map((item, idx) => {
                      const heightPercent = Math.max(Math.round((item.count / maxTrendCount) * 100), 8);
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#12406A]">
                            {item.count}
                          </span>
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className="w-full max-w-[44px] bg-[#1B5888] group-hover:bg-[#12406A] rounded-t-lg transition-colors"
                          />
                          <span className="text-[11px] font-medium text-[#575551] mt-1">
                            {item.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-10 text-center text-xs text-[#575551]">
                    {t("stats_trend_empty")}
                  </div>
                )}
              </div>
            </div>

            {/* QR CODE PREVIEW & RE-DOWNLOAD LINK */}
            <div className="bg-white p-6 sm:p-7 rounded-[16px] border border-[#E5E3DF] flex flex-col sm:flex-row items-center gap-6 justify-between">
              <canvas ref={canvasRef} className="hidden" />

              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-[#12406A] rounded-[12px] border border-[#0E3152]">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="Stanomer QR Code"
                      className="w-24 h-24 object-contain rounded-lg bg-white p-1"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-[#F1EFEA] rounded-lg flex items-center justify-center">
                      <QrCode className="w-8 h-8 text-[#575551]" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-base font-semibold text-[#1A1A1A]">{t("stats_qr_title")}</p>
                  <p className="text-xs font-mono text-[#12406A] font-semibold bg-[#E5EEF6] px-2.5 py-0.5 rounded inline-block">
                    {partner.slug}
                  </p>
                  <p className="text-xs text-[#575551] pt-1">{t("stats_qr_sub")}</p>
                </div>
              </div>

              <Link
                href="/agency-referral"
                className={`min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white text-xs sm:text-sm font-semibold transition-colors flex-shrink-0 ${focusRing}`}
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{t("stats_qr_download_btn")}</span>
              </Link>
            </div>

            {/* PRIVACY NOTICE BANNER */}
            <div className="bg-[#F8F7F5] border border-[#E5E3DF] p-5 rounded-[12px] text-xs text-[#4A4A4A] leading-relaxed flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
              <div dangerouslySetInnerHTML={{ __html: t("stats_privacy_notice") }} />
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="py-10 border-t border-[#E5E3DF] bg-white w-full mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 opacity-75">
            <img src="/assets/logo.png" alt="Stanomer Logo" className="w-6 h-6 object-contain" />
            <span className="font-bold text-sm tracking-tight text-[#1A1A1A]">Stanomer</span>
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#4A4A4A]">
            <Link href="/agencies" className={`hover:text-[#1B5888] transition-colors font-semibold text-[#1B5888] rounded ${focusRing}`}>
              {t("nav_for_agencies")}
            </Link>
            <Link href="/agency-referral" className={`hover:text-[#1B5888] transition-colors rounded ${focusRing}`}>
              {t("nav_agency_referral_title")}
            </Link>
            <Link href="/privacy" className={`hover:text-[#1B5888] transition-colors rounded ${focusRing}`}>
              {t("footer_privacy")}
            </Link>
            <Link href="/terms" className={`hover:text-[#1B5888] transition-colors rounded ${focusRing}`}>
              {t("footer_terms")}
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
