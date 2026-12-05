import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "../../../components/Navbar";
import { VerifyDemoClient } from "./VerifyDemoClient";

export const metadata: Metadata = {
  title: "Demo Verification | Stanomer",
  robots: {
    index: false,
    follow: false,
  },
};

export default function VerifyPage() {
  return (
    <>
      <Navbar />
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#F8F7F5] flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-[3px] border-[#E5EEF6] border-t-[#1B5888] animate-spin" />
          </div>
        }
      >
        <VerifyDemoClient />
      </Suspense>
    </>
  );
}
