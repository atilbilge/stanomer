"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { useLanguage } from "../../components/LanguageProvider";
import {
  QrCode,
  Download,
  Printer,
  CheckCircle2,
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Users,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  Search,
  ChevronDown,
  BarChart3,
} from "lucide-react";
import {
  ReferralPartner,
  registerReferralAgency,
  lookupReferralAgency,
  sendReferralQrEmail,
} from "../../lib/referralClientService";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

const inputBase =
  "w-full min-h-[44px] pl-11 pr-4 py-2.5 bg-[#F8F7F5] border border-[#E5E3DF] hover:border-[#CFCBC4] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/20 focus:bg-white focus:outline-none rounded-[10px] text-sm text-[#1A1A1A] placeholder:text-[#575551] transition-colors";

export function AgencyReferralClient() {
  const { t, lang } = useLanguage();

  // Form states
  const [agencyName, setAgencyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Belgrade");
  const [website, setWebsite] = useState("");
  const [agencySize, setAgencySize] = useState("");
  const [referralSource, setReferralSource] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [referralStats, setReferralStats] = useState<{
    totalReferred: number;
    landlordCount: number;
    tenantCount: number;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<"register" | "lookup">("register");
  const [lookupEmail, setLookupEmail] = useState("");

  const [partnerResult, setPartnerResult] = useState<ReferralPartner | null>(null);
  const [isExisting, setIsExisting] = useState(false);
  const [fromLookup, setFromLookup] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [resendEmailSuccess, setResendEmailSuccess] = useState(false);

  // QR Code canvas reference
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  // Generate QR Code on canvas when partnerResult changes
  useEffect(() => {
    if (partnerResult?.slug) {
      const codeToken = partnerResult.referral_code || partnerResult.slug;
      const targetUrl = `stanomer://referral?token=${codeToken}`;

      if (canvasRef.current) {
        QRCode.toCanvas(
          canvasRef.current,
          targetUrl,
          {
            width: 1000,
            margin: 2,
            color: {
              dark: "#12406A",
              light: "#ffffff",
            },
          },
          (err) => {
            if (err) console.error("QR Code canvas render error:", err);
            else if (canvasRef.current) {
              setQrDataUrl(canvasRef.current.toDataURL("image/png"));
            }
          }
        );
      } else {
        QRCode.toDataURL(
          targetUrl,
          {
            width: 1000,
            margin: 2,
            color: {
              dark: "#12406A",
              light: "#ffffff",
            },
          },
          (err, url) => {
            if (!err && url) setQrDataUrl(url);
          }
        );
      }
    }
  }, [partnerResult]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!agencyName.trim() || !contactName.trim() || !email.trim() || !city.trim()) {
      setErrorMessage(t("ref_submit_error_required"));
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage(t("ref_submit_error_email"));
      return;
    }

    setLoading(true);

    try {
      let formattedWebsite = website.trim();
      if (formattedWebsite && !/^https?:\/\//i.test(formattedWebsite)) {
        formattedWebsite = `https://${formattedWebsite}`;
      }

      const res = await registerReferralAgency({
        agencyName: agencyName.trim(),
        contactName: contactName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        website: formattedWebsite || undefined,
        agencySize: agencySize || undefined,
        referralSource: referralSource || undefined,
        lang: lang || "SR_LAT",
      });

      if (res.success && res.partner) {
        setPartnerResult(res.partner);
        setIsExisting(!!res.isExisting);
        setFromLookup(false);
        setResendEmailSuccess(false);
        if (res.stats) setReferralStats(res.stats);
      } else {
        setErrorMessage(res.message || t("error_msg"));
      }
    } catch (err) {
      console.error("Referral registration error:", err);
      setErrorMessage(t("error_msg"));
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(lookupEmail.trim())) {
      setErrorMessage(t("ref_submit_error_email"));
      return;
    }

    setLoading(true);

    try {
      const res = await lookupReferralAgency(lookupEmail.trim(), lang || "SR_LAT");

      if (res.success && res.partner) {
        setPartnerResult(res.partner);
        setIsExisting(true);
        setFromLookup(true);
        setResendEmailSuccess(false);
        if (res.stats) setReferralStats(res.stats);
      } else {
        setErrorMessage(t("ref_lookup_not_found"));
      }
    } catch (err) {
      console.error("Referral lookup error:", err);
      setErrorMessage(t("error_msg"));
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!partnerResult || resendingEmail) return;
    setResendingEmail(true);
    try {
      const res = await sendReferralQrEmail(partnerResult, lang || "SR_LAT");
      if (res.success) {
        setResendEmailSuccess(true);
      }
    } catch (e) {
      console.error("Resend QR email error:", e);
    } finally {
      setResendingEmail(false);
    }
  };

  const handleDownloadPNG = () => {
    if (!qrDataUrl && !canvasRef.current) return;
    const dataUrl = qrDataUrl || (canvasRef.current ? canvasRef.current.toDataURL("image/png") : "");
    if (!dataUrl) return;

    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `stanomer-qr-${partnerResult?.slug || "referral"}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col font-sans text-[#1A1A1A] overflow-x-clip selection:bg-[#1B5888] selection:text-white">
      <div className="h-[80px] print:hidden" aria-hidden="true" />

      {/* Printable Poster Section (Visible only when printing) */}
      {partnerResult && (
        <div className="hidden print:block fixed inset-0 bg-white p-12 text-[#1A1A1A] z-[9999]">
          <div className="max-w-xl mx-auto border-4 border-[#12406A] rounded-2xl p-10 text-center space-y-8 h-full flex flex-col justify-between">
            {/* Header */}
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-3">
                <img src="/assets/logo.png" alt="Stanomer" className="w-10 h-10 object-contain" />
                <span className="text-3xl font-semibold tracking-tight text-[#12406A]">Stanomer</span>
              </div>
              <p className="text-sm font-medium text-[#575551]">
                {t("ref_poster_subtitle")}
              </p>
            </div>

            {/* Poster Headline */}
            <div className="space-y-2 py-4 border-y-2 border-[#E5E3DF]">
              <h1 className="text-3xl font-semibold text-[#1A1A1A] leading-tight">
                {t("ref_poster_headline")}
              </h1>
              <p className="text-base text-[#4A4A4A] max-w-md mx-auto">
                {t("ref_poster_tagline")}
              </p>
            </div>

            {/* QR Code */}
            <div className="flex flex-col items-center justify-center space-y-4 py-4">
              <div className="p-4 bg-[#12406A] rounded-2xl border border-[#0E3152]">
                {qrDataUrl && (
                  <img src={qrDataUrl} alt="Stanomer QR Code" className="w-64 h-64 object-contain rounded-lg bg-white p-1" />
                )}
              </div>
              <div>
                <p className="text-xl font-semibold text-[#12406A]">
                  {partnerResult.agency_name}
                </p>
                <p className="text-xs font-mono text-[#575551] mt-1">
                  {t("ref_code_label")}: {partnerResult.slug}
                </p>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-[#F8F7F5] p-6 rounded-xl border border-[#E5E3DF] text-[#1A1A1A] text-sm space-y-1">
              <p className="font-semibold text-[#12406A]">{t("ref_poster_how_title")}</p>
              <p className="text-xs text-[#4A4A4A] leading-relaxed">
                {t("ref_poster_how_desc")}
              </p>
            </div>

            {/* Footer */}
            <div className="text-xs text-[#575551] pt-4">
              www.stanomer.online · {t("ref_qr_card_footer")}
            </div>
          </div>
        </div>
      )}

      {/* Editorial Header */}
      <header className="bg-white border-b border-[#E5E3DF] py-10 sm:py-12 print:hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5888]">
            <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("nav_agency_referral_title")}</span>
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight leading-[1.15]">
            {t("ref_form_title")}
          </h1>
          <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed max-w-2xl">
            {t("ref_form_subtitle")}
          </p>
        </div>
      </header>

      {/* Standard Screen Content */}
      <main id="main-content" className="flex-1 py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full print:hidden">
        {/* STATE 1: FORM & LOOKUP TABS */}
        {!partnerResult ? (
          <div className="bg-white rounded-[16px] p-6 sm:p-8 lg:p-10 border border-[#E5E3DF] space-y-8">
            {/* Tab Switcher */}
            <div className="flex bg-[#F1EFEA] p-1 rounded-[12px] border border-[#E5E3DF] max-w-lg">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("register");
                  setErrorMessage("");
                }}
                className={`flex-1 min-h-[42px] py-2 px-4 rounded-[9px] text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${focusRing} ${
                  activeTab === "register"
                    ? "bg-white text-[#12406A] shadow-xs"
                    : "text-[#575551] hover:text-[#1A1A1A]"
                }`}
              >
                {t("agencies_ref_cta_btn")}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("lookup");
                  setErrorMessage("");
                }}
                className={`flex-1 min-h-[42px] py-2 px-4 rounded-[9px] text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${focusRing} ${
                  activeTab === "lookup"
                    ? "bg-white text-[#12406A] shadow-xs"
                    : "text-[#575551] hover:text-[#1A1A1A]"
                }`}
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("ref_lookup_tab")}</span>
              </button>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div
                role="alert"
                className="bg-[#FBEAE6] border border-[#B5432E]/25 text-[#A33C29] p-4 rounded-[10px] text-sm font-medium flex items-center gap-3"
              >
                <span className="w-2 h-2 rounded-full bg-[#B5432E] shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* TAB 1: REGISTER */}
            {activeTab === "register" ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Agency Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="ref-agency-name" className="block text-xs font-semibold text-[#1A1A1A]">
                      {t("ref_field_agency_name")} <span className="text-[#1B5888]">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="ref-agency-name"
                        type="text"
                        required
                        value={agencyName}
                        onChange={(e) => setAgencyName(e.target.value)}
                        placeholder={t("ref_placeholder_agency_name")}
                        className={inputBase}
                      />
                    </div>
                  </div>

                  {/* Contact Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="ref-contact-name" className="block text-xs font-semibold text-[#1A1A1A]">
                      {t("ref_field_contact_name")} <span className="text-[#1B5888]">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="ref-contact-name"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder={t("ref_placeholder_contact_name")}
                        className={inputBase}
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label htmlFor="ref-email" className="block text-xs font-semibold text-[#1A1A1A]">
                      {t("ref_field_email")} <span className="text-[#1B5888]">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="ref-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t("ref_placeholder_email")}
                        className={inputBase}
                      />
                    </div>
                  </div>

                  {/* Phone (Optional) */}
                  <div className="space-y-1.5">
                    <label htmlFor="ref-phone" className="block text-xs font-semibold text-[#1A1A1A]">
                      {t("ref_field_phone")}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="ref-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+381 61 123 4567"
                        className={inputBase}
                      />
                    </div>
                  </div>

                  {/* City / Region */}
                  <div className="space-y-1.5">
                    <label htmlFor="ref-city" className="block text-xs font-semibold text-[#1A1A1A]">
                      {t("ref_field_city")} <span className="text-[#1B5888]">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <select
                        id="ref-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className={`${inputBase} pr-9 appearance-none cursor-pointer`}
                      >
                        <option value="Belgrade">Belgrade / Beograd</option>
                        <option value="Novi Sad">Novi Sad</option>
                        <option value="Niš">Niš</option>
                        <option value="Subotica">Subotica</option>
                        <option value="Kragujevac">Kragujevac</option>
                        <option value="Podgorica">Podgorica</option>
                        <option value="Diğer">{t("ref_city_other")}</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#575551] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Agency Size (Optional) */}
                  <div className="space-y-1.5">
                    <label htmlFor="ref-size" className="block text-xs font-semibold text-[#1A1A1A]">
                      {t("ref_field_agency_size")}
                    </label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <select
                        id="ref-size"
                        value={agencySize}
                        onChange={(e) => setAgencySize(e.target.value)}
                        className={`${inputBase} pr-9 appearance-none cursor-pointer`}
                      >
                        <option value="">{t("ref_select_placeholder")}</option>
                        <option value="1-9">{t("ref_size_1_9")}</option>
                        <option value="10-49">{t("ref_size_10_49")}</option>
                        <option value="50+">{t("ref_size_50_plus")}</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#575551] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Website (Optional) */}
                  <div className="space-y-1.5">
                    <label htmlFor="ref-website" className="block text-xs font-semibold text-[#1A1A1A]">
                      {t("ref_field_website")}
                    </label>
                    <div className="relative">
                      <Globe className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="ref-website"
                        type="text"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder={t("ref_placeholder_website")}
                        className={inputBase}
                      />
                    </div>
                  </div>

                  {/* Referral Source (Optional) */}
                  <div className="space-y-1.5">
                    <label htmlFor="ref-source" className="block text-xs font-semibold text-[#1A1A1A]">
                      {t("ref_field_source")}
                    </label>
                    <div className="relative">
                      <HelpCircle className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <select
                        id="ref-source"
                        value={referralSource}
                        onChange={(e) => setReferralSource(e.target.value)}
                        className={`${inputBase} pr-9 appearance-none cursor-pointer`}
                      >
                        <option value="">{t("ref_select_placeholder")}</option>
                        <option value="Tavsiye">{t("ref_src_recommendation")}</option>
                        <option value="Sosyal Medya">{t("ref_src_social")}</option>
                        <option value="Google">{t("ref_src_google")}</option>
                        <option value="Emlak İlan Sitesi">{t("ref_src_portal")}</option>
                        <option value="Diğer">{t("ref_src_other")}</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#575551] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className={`group w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm sm:text-base shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${focusRing}`}
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                        <span>{t("ref_processing")}</span>
                      </>
                    ) : (
                      <>
                        <span>{t("ref_submit_btn")}</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* TAB 2: LOOKUP BY EMAIL */
              <form onSubmit={handleLookup} className="space-y-5 max-w-md py-2">
                <div className="space-y-1.5">
                  <h2 className="text-lg font-semibold text-[#1A1A1A]">
                    {t("ref_lookup_title")}
                  </h2>
                  <p className="text-sm text-[#575551] leading-relaxed">
                    {t("ref_lookup_subtitle")}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ref-lookup-email" className="block text-xs font-semibold text-[#1A1A1A]">
                    {t("ref_field_email")} <span className="text-[#1B5888]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#575551] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      id="ref-lookup-email"
                      type="email"
                      required
                      value={lookupEmail}
                      onChange={(e) => setLookupEmail(e.target.value)}
                      placeholder={t("ref_placeholder_email")}
                      className={inputBase}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`group w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm sm:text-base shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 cursor-pointer disabled:opacity-50 ${focusRing}`}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                      <span>{t("ref_fetching")}</span>
                    </>
                  ) : (
                    <>
                      <span>{t("ref_lookup_btn")}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* STATE 2: RESULT & QR DELIVERY & LIVE STATS */
          <div className="space-y-6">
            {/* Hidden canvas for high-res rendering */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Success & Dashboard Card */}
            <div className="bg-white rounded-[16px] p-6 sm:p-10 border border-[#E5E3DF] space-y-8 text-center">
              {/* Status Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6F3EA] border border-[#2A6E43]/25 text-[#2A6E43] text-xs sm:text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isExisting ? t("ref_result_existing_badge") : t("ref_result_title")}
                </span>
              </div>

              {/* LIVE REFERRAL STATS WIDGET */}
              {referralStats && (
                <div className="bg-[#12406A] p-6 sm:p-7 rounded-[14px] text-white max-w-xl mx-auto space-y-4 text-left border border-[#0E3152]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#E0A63A]" aria-hidden="true" />
                      <h2 className="font-semibold text-sm sm:text-base text-white">
                        {t("ref_stats_title")}
                      </h2>
                    </div>
                    <span className="font-mono text-[11px] font-semibold bg-white/10 text-[#6EE7B7] px-2.5 py-0.5 rounded-md border border-white/15">
                      {t("ref_live_badge")}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-1">
                    <div className="bg-white/10 p-3.5 rounded-[10px] border border-white/10 text-center">
                      <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#E0A63A]">
                        {referralStats.totalReferred}
                      </p>
                      <p className="text-xs font-medium text-[#D8E7F5] mt-1">
                        {t("ref_stat_total")}
                      </p>
                    </div>

                    <div className="bg-white/10 p-3.5 rounded-[10px] border border-white/10 text-center">
                      <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#6EE7B7]">
                        {referralStats.landlordCount}
                      </p>
                      <p className="text-xs font-medium text-[#D8E7F5] mt-1">
                        {t("ref_stat_landlords")}
                      </p>
                    </div>

                    <div className="bg-white/10 p-3.5 rounded-[10px] border border-white/10 text-center">
                      <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#93C5FD]">
                        {referralStats.tenantCount}
                      </p>
                      <p className="text-xs font-medium text-[#D8E7F5] mt-1">
                        {t("ref_stat_tenants")}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* QR Code Container */}
              <div className="space-y-4">
                <div className="inline-block p-5 bg-[#12406A] rounded-[16px] border border-[#0E3152]">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="Stanomer QR Code"
                      className="w-56 h-56 object-contain rounded-lg bg-white p-1.5"
                    />
                  ) : (
                    <div className="w-56 h-56 bg-[#F1EFEA] flex items-center justify-center rounded-lg">
                      <QrCode className="w-12 h-12 text-[#575551]" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="space-y-1 text-center">
                  <p className="text-xs font-medium text-[#575551]">
                    {t("ref_code_label")}
                  </p>
                  <p className="text-sm sm:text-base font-semibold font-mono text-[#12406A] bg-[#E5EEF6] py-1.5 px-3.5 rounded-lg border border-[#1B5888]/20 inline-block">
                    {partnerResult.slug}
                  </p>
                </div>
              </div>

              {/* Download & Print Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto pt-1">
                <button
                  type="button"
                  onClick={handleDownloadPNG}
                  className={`flex-1 min-h-[46px] inline-flex justify-center items-center gap-2 px-5 py-3 rounded-[10px] bg-[#1B5888] hover:bg-[#12406A] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(14,49,82,0.18),0_4px_12px_rgba(14,49,82,0.14)] hover:-translate-y-px active:translate-y-0 transition-all duration-150 cursor-pointer ${focusRing}`}
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{t("ref_download_png")}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintPDF}
                  className={`flex-1 min-h-[46px] inline-flex justify-center items-center gap-2 px-5 py-3 rounded-[10px] bg-[#1A1A1A] hover:bg-[#333333] text-white font-semibold text-sm transition-colors cursor-pointer ${focusRing}`}
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>{t("ref_download_pdf")}</span>
                </button>
              </div>

              {/* Usage Guide Box */}
              <div className="bg-[#F8F7F5] border border-[#E5E3DF] p-5 rounded-[12px] text-left space-y-2 text-sm text-[#4A4A4A] max-w-xl mx-auto">
                <div className="flex items-center gap-2 font-semibold text-[#1A1A1A]">
                  <ShieldCheck className="w-4 h-4 text-[#1B5888] shrink-0" aria-hidden="true" />
                  <span>{t("ref_usage_title")}</span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-[#4A4A4A]">
                  {t("ref_usage_guide")}
                </p>
              </div>

              {/* Notice / Resend Action depending on registration vs lookup */}
              {!fromLookup ? (
                <div className="bg-[#E5EEF6] border border-[#1B5888]/20 p-4 rounded-[10px] text-xs sm:text-sm text-[#12406A] font-medium flex items-start justify-center gap-2 max-w-xl mx-auto">
                  <CheckCircle2 className="w-4 h-4 text-[#1B5888] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="min-w-0 break-all">
                    <span
                      dangerouslySetInnerHTML={{
                        __html: t("ref_email_sent_to").replace(
                          "{{email}}",
                          `<strong>${partnerResult.email}</strong>`
                        ),
                      }}
                    />
                  </span>
                </div>
              ) : (
                <div className="max-w-xl mx-auto">
                  {resendEmailSuccess ? (
                    <div className="bg-[#E6F3EA] border border-[#2A6E43]/25 p-3.5 rounded-[10px] text-xs sm:text-sm text-[#2A6E43] font-medium flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t("ref_resend_email_success")}</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendEmail}
                      disabled={resendingEmail}
                      className={`min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#E5EEF6] hover:bg-[#D4E4F2] text-[#12406A] text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${focusRing}`}
                    >
                      <Mail className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
                      <span>
                        {resendingEmail ? t("ref_resending_email") : t("ref_resend_email_btn")}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* Reset / Create Another button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPartnerResult(null);
                    setReferralStats(null);
                    setAgencyName("");
                    setContactName("");
                    setEmail("");
                    setPhone("");
                    setWebsite("");
                    setAgencySize("");
                  }}
                  className={`min-h-[38px] inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#575551] hover:text-[#1A1A1A] hover:bg-[#F1EFEA] transition-colors cursor-pointer ${focusRing}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t("ref_reset_btn")}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="py-10 border-t border-[#E5E3DF] bg-white w-full mt-auto print:hidden">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 opacity-75 mb-5">
            <img src="/assets/logo.png" alt="Stanomer Logo" className="w-6 h-6 object-contain" />
            <span className="font-bold text-sm tracking-tight text-[#1A1A1A]">Stanomer</span>
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-5 text-xs font-medium text-[#4A4A4A]">
            <Link href="/agencies" className={`hover:text-[#1B5888] transition-colors font-semibold text-[#1B5888] rounded ${focusRing}`}>
              {t("nav_for_agencies")}
            </Link>
            <Link href="/agency-stats" className={`hover:text-[#1B5888] transition-colors font-medium rounded ${focusRing}`}>
              {t("footer_already_partner")}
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
