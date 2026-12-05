import type { Metadata } from "next";
import { SupportContent } from "./SupportContent";

const SITE_URL = "https://www.stanomer.online";

export const metadata: Metadata = {
  title: "Centar za pomoć i podršku | Stanomer",
  description:
    "Uputstva korak po korak za agencije za nekretnine, stanodavce i stanare: XML integracija, upravljanje zakupima, računi, održavanje i kontakt podrška.",
  alternates: {
    canonical: "/support",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/support`,
    siteName: "Stanomer",
    locale: "sr_RS",
    title: "Centar za pomoć i podršku | Stanomer",
    description:
      "Vodiči za korišćenje Stanomer platforme za agencije i vlasnike nekretnina.",
  },
};

export default function SupportPage() {
  return <SupportContent />;
}
