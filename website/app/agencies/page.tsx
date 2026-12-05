import type { Metadata } from "next";
import { Navbar } from "../../components/Navbar";
import { AgenciesClient } from "./AgenciesClient";

const SITE_URL = "https://www.stanomer.online";

export const metadata: Metadata = {
  title: "Stanomer za agencije za nekretnine — CRM, XML portali, ugovori i EOP/AML",
  description:
    "Jedinstveni operativni sistem za agencije za nekretnine u Srbiji i regionu: sopstveni web sajt, XML integracija sa 4zida i Halo Oglasi, upravljanje zakupima, finansije, EOP i AML usklađenost.",
  alternates: {
    canonical: "/agencies",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/agencies`,
    siteName: "Stanomer",
    locale: "sr_RS",
    title: "Stanomer za agencije za nekretnine — CRM, XML portali i upravljanje portfoliom",
    description:
      "Operativni sistem za moderne agencije za nekretnine: portali, CRM, ugovori, mesečni obračuni, EOP i ZSPNFT/AML evidencija na jednom mestu.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stanomer za agencije za nekretnine",
    description:
      "CRM, XML sinhronizacija portala, upravljanje zakupima, finansije i EOP/AML usklađenost.",
  },
};

export default function AgenciesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Stanomer Agency Suite",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, iOS, Android",
    url: `${SITE_URL}/agencies`,
    description:
      "Operativni sistem za agencije za nekretnine: portfolio, XML distribucija na portale, CRM, upravljanje nekretninama i zakupima, EOP i AML usklađenost.",
    provider: {
      "@type": "Organization",
      name: "Stanomer",
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <AgenciesClient />
    </>
  );
}
