"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "../../components/LanguageProvider";
import { Send, CheckCircle2, AlertCircle, Shield } from "lucide-react";
import { cn } from "../../lib/utils";

export function SupportForm() {
  const { t } = useLanguage();
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const [captcha, setCaptcha] = useState<{ num1: number; num2: number } | null>(null);

  useEffect(() => {
    setCaptcha({ 
      num1: Math.floor(Math.random() * 10), 
      num2: Math.floor(Math.random() * 10) 
    });
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    // Honeypot check
    if (formData.get("website")) return;

    // Captcha check
    if (!captcha) return;
    const userAnswer = parseInt(formData.get("captcha_answer") as string);
    if (userAnswer !== captcha.num1 + captcha.num2) {
      setResult({ success: false, message: t("captcha_error") });
      return;
    }

    setIsPending(true);
    setResult(null);

    try {
      const response = await fetch("/api/notion/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject: formData.get("subject"),
          email: formData.get("email"),
          category: formData.get("category"),
          message: formData.get("message"),
        }),
      });

      const data = await response.json();

      setIsPending(false);
      if (data.success) {
        setResult({ success: true, message: t("success_msg") });
        (e.target as HTMLFormElement).reset();
      } else {
        setResult({ success: false, message: t("error_msg") });
      }
    } catch (error) {
      setIsPending(false);
      setResult({ success: false, message: t("error_msg") });
    }
  }

  if (result?.success) {
    return (
      <div className="bg-[#E6F3EA] border border-[#2A6E43]/25 rounded-[14px] p-8 text-center">
        <CheckCircle2 className="w-10 h-10 text-[#2A6E43] mx-auto mb-3" aria-hidden="true" />
        <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2">{t("success_msg")}</h3>
        <button
          type="button"
          onClick={() => {
            setResult(null);
            setCaptcha({ num1: Math.floor(Math.random() * 10), num2: Math.floor(Math.random() * 10) });
          }}
          className="text-sm text-[#1B5888] font-semibold hover:underline cursor-pointer"
        >
          {t("send")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot field (hidden from users) */}
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />

      {result?.success === false && (
        <div
          role="alert"
          className="bg-[#FBEAE6] border border-[#B5432E]/25 rounded-[10px] p-4 flex items-center gap-3 text-[#A33C29] text-sm font-medium"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <p>{result.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#1A1A1A]">{t("subject")}</label>
          <input
            required
            name="subject"
            type="text"
            placeholder={t("subject")}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-[10px] border border-[#E5E3DF] hover:border-[#CFCBC4] bg-[#F8F7F5] text-sm text-[#1A1A1A] placeholder:text-[#575551] focus:bg-white focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/20 transition-colors outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#1A1A1A]">{t("email")}</label>
          <input
            required
            name="email"
            type="email"
            placeholder="example@mail.com"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-[10px] border border-[#E5E3DF] hover:border-[#CFCBC4] bg-[#F8F7F5] text-sm text-[#1A1A1A] placeholder:text-[#575551] focus:bg-white focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/20 transition-colors outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#1A1A1A]">{t("category")}</label>
        <select
          name="category"
          className="w-full min-h-[44px] px-4 py-2.5 rounded-[10px] border border-[#E5E3DF] hover:border-[#CFCBC4] bg-[#F8F7F5] text-sm text-[#1A1A1A] focus:bg-white focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/20 transition-colors outline-none appearance-none cursor-pointer"
        >
          <option value="Support" className="bg-white text-[#1A1A1A]">{t("cat_support")}</option>
          <option value="Bug" className="bg-white text-[#1A1A1A]">{t("cat_bug")}</option>
          <option value="Other" className="bg-white text-[#1A1A1A]">{t("cat_other")}</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#1A1A1A]">{t("message")}</label>
        <textarea
          required
          name="message"
          rows={4}
          placeholder={t("message")}
          className="w-full px-4 py-3 rounded-[10px] border border-[#E5E3DF] hover:border-[#CFCBC4] bg-[#F8F7F5] text-sm text-[#1A1A1A] placeholder:text-[#575551] focus:bg-white focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/20 transition-colors outline-none resize-none"
        />
      </div>

      {/* Captcha Section */}
      <div className="p-4 bg-[#F8F7F5] border border-[#E5E3DF] rounded-[12px] flex flex-col sm:flex-row items-center gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-4 h-4 text-[#1B5888]" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#1A1A1A]">{t("captcha_label")}:</span>
          <span className="px-3 py-1 bg-white border border-[#E5E3DF] rounded-lg font-mono tabular-nums font-semibold text-[#12406A] min-w-[80px] text-center">
            {captcha ? `${captcha.num1} + ${captcha.num2} = ?` : "..."}
          </span>
        </div>
        <input
          required
          name="captcha_answer"
          type="number"
          placeholder={t("captcha_placeholder")}
          className="w-full sm:w-32 min-h-[40px] px-4 py-2 rounded-[10px] border border-[#E5E3DF] bg-white text-sm text-[#1A1A1A] placeholder:text-[#575551] focus:border-[#1B5888] focus:ring-2 focus:ring-[#1B5888]/20 transition-colors outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={cn(
          "w-full md:w-auto min-h-[46px] px-8 py-3 bg-[#1B5888] hover:bg-[#12406A] text-white rounded-[10px] font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
          isPending && ""
        )}
      >
        {isPending ? t("sending") : (
          <>
            <span>{t("send")}</span>
            <Send className="w-4 h-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
