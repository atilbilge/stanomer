import type { Metadata } from "next";
import { Suspense } from "react";
import { UnsubscribeClient } from "./UnsubscribeClient";

export const metadata: Metadata = {
  title: "Email Unsubscribe | Stanomer",
  robots: {
    index: false,
    follow: false,
  },
};

export default function UnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F5] flex items-center justify-center">
          <div className="w-8 h-8 border-[3px] border-[#E5EEF6] border-t-[#1B5888] rounded-full animate-spin" />
        </div>
      }
    >
      <UnsubscribeClient />
    </Suspense>
  );
}
