"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Mail, Check, AlertTriangle } from "lucide-react";
import { useLanguage } from "../../components/LanguageProvider";
import { supabase } from "../../lib/supabaseClient";

type Status = "idle" | "loading" | "success" | "error";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888]";

export function UnsubscribeClient() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const { t } = useLanguage();

  const handleUnsubscribe = async () => {
    if (!email || !email.includes("@")) return;
    setStatus("loading");
    try {
      try {
        const { error: dbError } = await supabase
          .from("email_unsubscribes")
          .insert({
            email: email.toLowerCase(),
            source: "unsubscribe_page",
          });

        if (dbError && dbError.code !== "23505") {
          console.error("Supabase unsubscribe insert error:", dbError);
        }
      } catch (dbErr) {
        console.error("Supabase exception:", dbErr);
      }

      const brevoApiKey =
        process.env.NEXT_PUBLIC_BREVO_API_KEY || process.env.BREVO_API_KEY;

      if (brevoApiKey) {
        try {
          await fetch(
            `https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`,
            {
              method: "PUT",
              headers: {
                accept: "application/json",
                "content-type": "application/json",
                "api-key": brevoApiKey,
              },
              body: JSON.stringify({ emailBlacklisted: true }),
            }
          );
        } catch (brevoErr) {
          console.error("Brevo API error:", brevoErr);
        }
      }

      setStatus("success");
    } catch (err) {
      console.error("Unsubscribe error:", err);
      setStatus("error");
      setMessage(t("error_msg"));
    }
  };

  return (
    <main id="main-content" className="min-h-screen bg-[#F8F7F5] text-[#1A1A1A] flex items-center justify-center p-4 font-sans selection:bg-[#1B5888] selection:text-white">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-[16px] border border-[#E5E3DF] overflow-hidden">
          {/* Header */}
          <div className="bg-[#12406A] border-b border-[#0E3152] px-8 py-6 text-center">
            <span className="text-white text-xl font-bold tracking-tight">Stanomer</span>
          </div>

          {/* Content */}
          <div className="px-7 py-9 text-center">
            {status === "idle" && (
              <>
                <div className="w-14 h-14 bg-[#E5EEF6] text-[#1B5888] rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Mail className="w-6 h-6" aria-hidden="true" />
                </div>

                <h1 className="text-xl font-semibold text-[#1A1A1A] mb-2">
                  {t("unsub_title")}
                </h1>
                <p className="text-[#4A4A4A] text-sm mb-6 leading-relaxed">
                  {t("unsub_desc")}
                </p>

                {email ? (
                  <div className="bg-[#F8F7F5] border border-[#E5E3DF] rounded-[10px] px-4 py-3 mb-6 break-all">
                    <span className="font-mono text-[#12406A] font-semibold text-sm">
                      {email}
                    </span>
                  </div>
                ) : (
                  <div className="bg-[#FBEAE6] border border-[#B5432E]/25 rounded-[10px] px-4 py-3 mb-6">
                    <span className="text-[#A33C29] text-sm font-medium">
                      {t("unsub_no_email")}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleUnsubscribe}
                  disabled={!email}
                  className={`w-full min-h-[46px] bg-[#1B5888] hover:bg-[#12406A] disabled:bg-[#CFCBC4] disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-[10px] transition-colors text-sm cursor-pointer ${focusRing}`}
                >
                  {t("unsub_btn")}
                </button>

                <p className="text-xs text-[#575551] mt-4">{t("unsub_note")}</p>
              </>
            )}

            {status === "loading" && (
              <div className="py-4 space-y-4">
                <div
                  className="w-10 h-10 border-[3px] border-[#E5EEF6] border-t-[#1B5888] rounded-full animate-spin mx-auto"
                  aria-hidden="true"
                />
                <p className="text-[#4A4A4A] text-sm font-medium">{t("unsub_loading")}</p>
              </div>
            )}

            {status === "success" && (
              <>
                <div className="w-14 h-14 bg-[#E6F3EA] text-[#2A6E43] rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Check className="w-7 h-7" aria-hidden="true" />
                </div>
                <h1 className="text-lg font-semibold text-[#1A1A1A] mb-2">
                  {t("unsub_success_title")}
                </h1>
                <p className="text-[#4A4A4A] text-sm leading-relaxed">
                  <span className="font-semibold text-[#1A1A1A]">{email}</span>{" "}
                  {t("unsub_success_desc")}
                </p>
              </>
            )}

            {status === "error" && (
              <>
                <div className="w-14 h-14 bg-[#FBEAE6] text-[#A33C29] rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <AlertTriangle className="w-6 h-6" aria-hidden="true" />
                </div>
                <h1 className="text-lg font-semibold text-[#1A1A1A] mb-2">
                  {t("unsub_error_title")}
                </h1>
                <p className="text-[#4A4A4A] text-sm mb-6">{message}</p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className={`w-full min-h-[44px] border border-[#E5E3DF] hover:border-[#1B5888] text-[#1A1A1A] hover:text-[#1B5888] font-semibold py-2.5 px-6 rounded-[10px] transition-colors text-sm cursor-pointer ${focusRing}`}
                >
                  {t("unsub_retry_btn")}
                </button>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="bg-[#F8F7F5] border-t border-[#E5E3DF] px-8 py-4 text-center">
            <p className="text-xs text-[#575551]">© 2026 Stanomer. {t("footer_rights")}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
