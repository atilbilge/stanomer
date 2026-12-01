"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X, ArrowUpRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function FloatingContactWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  const isSuppressedRoute =
    pathname?.startsWith("/agencija") || pathname?.startsWith("/agency-panel");

  const phoneNumber = "+381 61 6036556";
  const rawNumber = "381616036556";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (widgetRef.current && !widgetRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleViberClick = () => {
    const viberUri = `viber://chat?number=%2B${rawNumber}`;
    window.location.href = viberUri;
    setIsOpen(false);
  };

  if (isSuppressedRoute) {
    return null;
  }

  return (
    <div ref={widgetRef} className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end">
      {/* Architectural Brand Kit v4 Ledger Dialog */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={t("floating_contact_title")}
          className="mb-3 w-72 sm:w-80 rounded-[10px] bg-white border border-[#E5E3DF] shadow-[0_8px_28px_rgba(18,64,106,0.10)] overflow-hidden"
        >
          {/* Editorial Warm Paper Header */}
          <div className="px-4 py-3.5 bg-[#F8F7F5] border-b border-[#E5E3DF] flex items-start justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 rounded-full bg-[#2A6E43] shrink-0" />
                <span className="font-[family-name:var(--font-outfit)] text-sm font-bold text-[#1A1A1A] tracking-tight">
                  {t("floating_contact_title")}
                </span>
              </div>
              <p className="text-xs text-[#4A4A4A] leading-relaxed">
                {t("floating_contact_status")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close"
              className="w-7 h-7 rounded-[6px] text-[#666666] hover:text-[#1A1A1A] hover:bg-[#E5E3DF]/60 inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Hairline Ledger Rows (100% Brand Kit v4 — zero neon colors) */}
          <div className="divide-y divide-[#E5E3DF] bg-white">
            {/* WhatsApp */}
            <a
              href={`https://wa.me/${rawNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-[#F8F7F5] transition-colors group"
            >
              <div className="w-9 h-9 rounded-[8px] bg-[#E5EEF6] border border-[#1B5888]/20 flex items-center justify-center text-[#1B5888] group-hover:bg-[#1B5888] group-hover:text-white transition-colors shrink-0">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.969.586 1.761.859 2.796.859 3.179 0 5.766-2.587 5.768-5.766.002-3.181-2.585-5.766-5.768-5.766zm3.364 8.243c-.14.394-.712.723-1.002.766-.279.041-.632.062-1.921-.472-1.649-.684-2.698-2.383-2.78-2.493-.082-.11-.663-.883-.663-1.682 0-.799.418-1.192.567-1.353.149-.161.326-.201.435-.201.109 0 .218.001.314.006.101.005.236-.038.369.281.137.329.467 1.139.508 1.222.041.083.069.179.014.288-.055.11-.082.179-.164.275-.082.096-.173.215-.247.288-.082.082-.168.172-.072.337.096.165.426.703.914 1.138.629.56 1.159.734 1.324.816.165.082.262.069.359-.042.096-.11.413-.481.523-.646.11-.165.22-.138.371-.083.151.055.956.451 1.121.533.165.082.275.124.316.193.041.069.041.401-.099.795z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-[#1A1A1A] group-hover:text-[#1B5888] transition-colors">
                  WhatsApp
                </div>
                <div className="font-mono text-xs text-[#666666]">{phoneNumber}</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#666666] group-hover:text-[#1B5888] transition-colors shrink-0" />
            </a>

            {/* Viber */}
            <a
              href={`viber://chat?number=%2B${rawNumber}`}
              onClick={handleViberClick}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-[#F8F7F5] transition-colors group"
            >
              <div className="w-9 h-9 rounded-[8px] bg-[#E5EEF6] border border-[#1B5888]/20 flex items-center justify-center text-[#1B5888] group-hover:bg-[#1B5888] group-hover:text-white transition-colors shrink-0">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M11.398.002C9.473.028 5.331.344 3.014 2.467 1.294 4.177.696 6.678.633 9.776c-.066 3.099-.145 8.912 5.468 10.486h.005l-.005 2.404s-.037.973.605 1.17c.773.24 1.227-.497 1.966-1.294.405-.437.963-1.078 1.384-1.57 3.816.32 6.748-.414 7.081-.522.77-.249 5.128-.808 5.837-6.594.731-5.961-.355-9.726-2.318-11.417l-.003-.003c-.605-.557-3.047-2.353-8.485-2.433 0 0-.318-.01-.77-.001zm.074 1.703c.38-.004.651.015.651.015 4.65.034 6.865 1.417 7.382 1.886 1.678 1.437 2.536 4.864 1.964 9.947-.606 4.946-4.184 5.265-4.843 5.479-.284.092-2.912.742-6.215.529 0 0-2.46 2.965-3.226 3.738-.122.123-.264.171-.358.149-.133-.033-.17-.191-.169-.417.003-.331.021-4.113.021-4.113C2.104 17.648 2.38 12.88 2.435 10.23c.055-2.648.554-4.819 2.035-6.277 1.981-1.815 5.424-2.226 7.002-2.248zm.19 2.745a.442.442 0 0 0-.013.884c2.884.022 5.224 2.28 5.257 5.225a.442.442 0 0 0 .884-.01c-.038-3.428-2.762-6.074-6.128-6.099zm.168 1.988a.442.442 0 0 0-.015.884c1.825.032 3.268 1.484 3.307 3.314a.442.442 0 0 0 .884-.018c-.046-2.31-1.874-4.14-4.176-4.18zm-4.104.045c-.368.006-.746.166-1.057.44-.568.5-.863 1.242-.721 1.978.329 1.71 1.183 3.412 2.48 4.777 1.298 1.365 2.95 2.326 4.636 2.757.728.187 1.485-.063 2.017-.6.382-.386.578-.928.431-1.425-.11-.373-.405-.655-.74-.863-.525-.326-1.073-.619-1.615-.92-.437-.243-.968-.263-1.367.06-.202.163-.35.394-.545.565-.225.198-.522.255-.8.133-.95-.418-1.766-1.158-2.244-2.078-.14-.27-.103-.57.082-.808.158-.204.377-.367.526-.578.299-.423.249-.953-.02-1.377-.33-.52-.65-1.05-.999-1.552-.23-.331-.576-.488-.964-.41zm4.274 1.91a.442.442 0 0 0-.027.884c.786.046 1.368.636 1.41 1.425a.442.442 0 0 0 .883-.047c-.065-1.244-1.022-2.19-2.266-2.262z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-[#1A1A1A] group-hover:text-[#1B5888] transition-colors">
                  Viber
                </div>
                <div className="font-mono text-xs text-[#666666]">{phoneNumber}</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#666666] group-hover:text-[#1B5888] transition-colors shrink-0" />
            </a>
          </div>
        </div>
      )}

      {/* Floating Trigger Button (Brand Kit v4) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t("floating_contact_aria")}
        aria-expanded={isOpen}
        className={`relative w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888] ${
          isOpen
            ? "bg-[#12406A] text-white"
            : "bg-[#1B5888] hover:bg-[#12406A] text-white hover:scale-105"
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <>
            <MessageCircle className="w-6 h-6" />
            <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34D399] opacity-70" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#10B981] ring-2 ring-white" />
            </span>
          </>
        )}
      </button>
    </div>
  );
}
