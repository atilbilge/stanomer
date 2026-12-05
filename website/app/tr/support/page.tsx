import type { Metadata } from "next";
import { TrSupportClient } from "./TrSupportClient";

export const metadata: Metadata = {
  title: "Destek Merkezi ve Yardım | Stanomer",
  description:
    "Emlak ofisleri, ev sahipleri ve kiracılar için adım adım Stanomer kullanım rehberleri, SSS ve destek formu.",
  alternates: {
    canonical: "/tr/support",
  },
};

export default function TrSupportPage() {
  return <TrSupportClient />;
}
