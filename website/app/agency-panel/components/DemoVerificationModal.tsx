"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  Loader2,
  Mail,
  Phone,
  Building2,
  Lock,
  RotateCcw,
} from "lucide-react";
import { useLanguage } from "../../../components/LanguageProvider";

interface DemoVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAgencyName?: string;
  initialEmail?: string;
  initialPhone?: string;
  onSuccess?: (email: string) => void;
}

function getInboxShortcut(emailAddr: string): { name: string; url: string } | null {
  const domain = (emailAddr.split("@")[1] || "").trim().toLowerCase();
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return { name: "Gmail", url: "https://mail.google.com" };
  }
  if (["outlook.com", "hotmail.com", "live.com", "msn.com"].includes(domain)) {
    return { name: "Outlook", url: "https://outlook.live.com" };
  }
  if (domain === "yahoo.com" || domain === "ymail.com") {
    return { name: "Yahoo Mail", url: "https://mail.yahoo.com" };
  }
  if (domain === "icloud.com" || domain === "me.com") {
    return { name: "iCloud Mail", url: "https://www.icloud.com/mail" };
  }
  return null;
}

export default function DemoVerificationModal({
  isOpen,
  onClose,
  initialAgencyName = "",
  initialEmail = "",
  initialPhone = "",
  onSuccess,
}: DemoVerificationModalProps) {
  const { lang, t } = useLanguage();

  const [agencyName, setAgencyName] = useState(initialAgencyName);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setErrorMessage(null);
      setResendCooldown(0);
      if (initialAgencyName && !agencyName) setAgencyName(initialAgencyName);
      if (initialEmail && !email) setEmail(initialEmail);
      if (initialPhone && !phone) setPhone(initialPhone);
    }
  }, [isOpen, initialAgencyName, initialEmail, initialPhone]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  if (!isOpen) return null;

  const dispatchVerificationEmail = async () => {
    setErrorMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanName = agencyName.trim() || "Agency";

    if (!cleanEmail) {
      setErrorMessage(t("fieldRequired"));
      return;
    }
    if (!cleanPhone) {
      setErrorMessage(t("fieldRequired"));
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/send-demo-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          agencyName: cleanName,
          phone: cleanPhone,
          lang: lang || "TR",
        }),
      });

      const rawText = await res.text();
      let data: { success?: boolean; message?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(t("agency_demo_error_msg"));
      }
      if (!res.ok || !data.success) {
        throw new Error(data.message || t("agency_demo_error_msg"));
      }

      setSubmitted(true);
      setResendCooldown(30);
      if (typeof window !== "undefined") {
        try {
          const cur = localStorage.getItem("stanomer_agency_demo");
          const parsed = cur ? JSON.parse(cur) : {};
          localStorage.setItem(
            "stanomer_agency_demo",
            JSON.stringify({
              ...parsed,
              email: cleanEmail,
              phone: cleanPhone,
              agencyName: cleanName,
            })
          );
        } catch { }
      }

      onSuccess?.(cleanEmail);
    } catch (err: any) {
      console.error("Demo verification request error:", err);
      setErrorMessage(err.message || t("agency_demo_error_msg"));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatchVerificationEmail();
  };

  const inboxShortcut = getInboxShortcut(email);
  const openProviderLabel = inboxShortcut
    ? t("demo_gatekeeper_open_provider").replace("{provider}", inboxShortcut.name)
    : "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-[0_24px_64px_rgba(15,41,66,0.28)] border border-[#1B5888]/25 overflow-hidden text-left">
        {/* Branded Gatekeeper Header */}
        <div className="relative bg-gradient-to-br from-[#0F2942] via-[#153B61] to-[#1B5888] px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-white/75 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
            aria-label={t("close")}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-blue-100 text-[11px] font-medium mb-3">
            {submitted ? <Mail className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
            <span>{submitted ? email.trim().toLowerCase() : t("demo_preview_banner_badge")}</span>
          </div>

          <div className="flex items-start gap-3 pr-6">
            <div className="w-10 h-10 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0 border border-white/20">
              {submitted ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-300" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white leading-snug">
                {submitted ? t("demo_gatekeeper_success_title") : t("demo_gatekeeper_title")}
              </h3>
              {!submitted && (
                <p className="text-xs text-blue-100/90 leading-relaxed">
                  {t("demo_gatekeeper_desc")}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="space-y-5">
              {errorMessage && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {errorMessage}
                </div>
              )}

              {/* Visual 3-Step Flow */}
              <div className="space-y-3">
                {/* Step 1 */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl border border-[#1B5888]/25 bg-[#F4F8FB]">
                  <div className="w-6 h-6 rounded-full bg-[#1B5888] text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    1
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div>
                      <p className="text-xs font-semibold text-[#1A1A1A]">
                        {t("demo_gatekeeper_step1_title")}
                      </p>
                      <p className="text-[11px] text-[#575551] mt-0.5 leading-relaxed">
                        {t("demo_gatekeeper_step1_desc")}
                      </p>
                    </div>
                    {inboxShortcut && (
                      <a
                        href={inboxShortcut.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#1B5888] hover:bg-[#12406A] text-white text-xs font-medium transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{openProviderLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E5E3DF] bg-white">
                  <div className="w-6 h-6 rounded-full bg-[#F8F7F5] border border-[#E5E3DF] text-[#1A1A1A] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    2
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1A1A1A]">
                      {t("demo_gatekeeper_step2_title")}
                    </p>
                    <p className="text-[11px] text-[#666666] mt-0.5 leading-relaxed">
                      {t("demo_gatekeeper_step2_desc")}
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E5E3DF] bg-white">
                  <div className="w-6 h-6 rounded-full bg-[#E6F3EA] text-[#2A6E43] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    3
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1A1A1A]">
                      {t("demo_gatekeeper_step3_title")}
                    </p>
                    <p className="text-[11px] text-[#666666] mt-0.5 leading-relaxed">
                      {t("demo_gatekeeper_step3_desc")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quiet Waiting Status */}
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#F8F7F5] border border-[#E5E3DF] text-xs text-[#4A4A4A]">
                <Loader2 className="w-3.5 h-3.5 text-[#1B5888] animate-spin shrink-0" />
                <span>{t("demo_gatekeeper_waiting_status")}</span>
              </div>

              {/* Footer Actions: Edit email, Resend, Close */}
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E3DF]">
                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setErrorMessage(null);
                    }}
                    className="text-xs font-medium text-[#1B5888] hover:underline cursor-pointer"
                  >
                    {t("demo_gatekeeper_change_email")}
                  </button>
                  <span className="text-[#E5E3DF]">|</span>
                  <button
                    type="button"
                    disabled={loading || resendCooldown > 0}
                    onClick={dispatchVerificationEmail}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#4A4A4A] hover:text-[#1A1A1A] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>
                      {resendCooldown > 0
                        ? `${t("demo_gatekeeper_resend_btn")} (${resendCooldown}s)`
                        : t("demo_gatekeeper_resend_btn")}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-3 h-8 px-3.5 rounded-lg border border-[#E5E3DF] bg-white hover:bg-[#F8F7F5] text-xs font-medium text-[#4A4A4A] transition-colors cursor-pointer"
                >
                  {t("close")}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {errorMessage}
                </div>
              )}

              <div className="space-y-3 pt-1">
                <div>
                  <label className="text-xs font-medium text-[#4A4A4A] block mb-1">
                    {t("demo_gatekeeper_field_name")}
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-[#8A8A8A] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      placeholder="Stanomer Nekretnine"
                      className="w-full h-10 pl-9 pr-3 text-xs font-medium rounded-lg border border-[#E5E3DF] text-[#1A1A1A] focus:outline-hidden focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#4A4A4A] block mb-1">
                    {t("demo_gatekeeper_field_email")} *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8A8A8A] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="partner@stanomer.online"
                      className="w-full h-10 pl-9 pr-3 text-xs font-medium rounded-lg border border-[#E5E3DF] text-[#1A1A1A] focus:outline-hidden focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#4A4A4A] block mb-1">
                    {t("demo_gatekeeper_field_phone")} *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#8A8A8A] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+381 60 123 4567"
                      className="w-full h-10 pl-9 pr-3 text-xs font-medium rounded-lg border border-[#E5E3DF] text-[#1A1A1A] focus:outline-hidden focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/15"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-4 rounded-lg border border-[#E5E3DF] text-xs font-medium text-[#4A4A4A] hover:bg-[#F8F7F5] transition-colors cursor-pointer"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-10 px-5 rounded-lg bg-[#1B5888] hover:bg-[#12406A] active:bg-[#12406A] text-white text-xs font-medium transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t("demo_gatekeeper_sending")}</span>
                    </>
                  ) : (
                    <>
                      <span>{t("demo_gatekeeper_btn_send")}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
