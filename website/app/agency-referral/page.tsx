import type { Metadata } from "next";
import { Navbar } from "../../components/Navbar";
import { AgencyReferralClient } from "./AgencyReferralClient";

const SITE_URL = "https://www.stanomer.online";

export const metadata: Metadata = {
  title: "Partnerski program za agencije — QR kod i praćenje preporuka | Stanomer",
  description:
    "Registrujte svoju agenciju za nekretnine u Stanomer partnerski program, preuzmite trajni QR kod za ofis i pratite preporučene stanodavce i stanare u realnom vremenu.",
  alternates: {
    canonical: "/agency-referral",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/agency-referral`,
    siteName: "Stanomer",
    locale: "sr_RS",
    title: "Stanomer Partnerski Program za Agencije — QR Kod",
    description:
      "Preuzmite trajni QR kod vaše agencije i pratite aktivacije klijenata u realnom vremenu.",
  },
};

export default function AgencyReferralPage() {
  return (
    <>
      <Navbar />
      <AgencyReferralClient />
    </>
  );
}
