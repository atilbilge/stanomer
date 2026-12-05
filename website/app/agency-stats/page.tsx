import type { Metadata } from "next";
import { Navbar } from "../../components/Navbar";
import { AgencyStatsClient } from "./AgencyStatsClient";

const SITE_URL = "https://www.stanomer.online";

export const metadata: Metadata = {
  title: "Partnerski portal — Statistike preporuka | Stanomer",
  description:
    "Prijavite se putem jednokratnog koda i pratite aktivacije stanodavaca i stanara preko vašeg Stanomer partnerskog QR koda.",
  alternates: {
    canonical: "/agency-stats",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/agency-stats`,
    siteName: "Stanomer",
    locale: "sr_RS",
    title: "Partnerski portal — Statistike preporuka | Stanomer",
    description:
      "Pratite preporučene stanodavce i stanare u realnom vremenu.",
  },
};

export default function AgencyStatsPage() {
  return (
    <>
      <Navbar />
      <AgencyStatsClient />
    </>
  );
}
