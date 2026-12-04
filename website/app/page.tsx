import type { Metadata } from "next";
import { Navbar } from "../components/Navbar";
import { HomeContent } from "./HomeContent";
import srLat from "../lib/locales/sr_lat.json";

const SITE_URL = "https://www.stanomer.online";

export const metadata: Metadata = {
  title: "Stanomer | Operativni sistem za agencije za nekretnine i upravljanje zakupom",
  description:
    "Objavljujte oglase na 4zida.rs i Halo Oglasi putem živog XML-a, upravljajte CRM upitima, digitalnim ugovorima, EUR/RSD kirijama i računima, održavanjem, EOP i ZSPNFT AML evidencijom.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Stanomer",
    locale: "sr_RS",
    title: "Stanomer | Operativni sistem za agencije za nekretnine i upravljanje zakupom",
    description:
      "4zida.rs i Halo Oglasi XML sinhronizacija, CRM, EUR/RSD kirije i računi, održavanje, EOP i ZSPNFT AML na jednom mestu.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stanomer | Operativni sistem za agencije za nekretnine i upravljanje zakupom",
    description:
      "4zida.rs i Halo Oglasi XML sinhronizacija, CRM, EUR/RSD kirije i računi, održavanje, EOP i ZSPNFT AML na jednom mestu.",
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.ico",
    apple: "/favicon.png",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Stanomer",
      url: SITE_URL,
      logo: `${SITE_URL}/assets/logo.png`,
    },
    {
      "@type": "SoftwareApplication",
      name: "Stanomer",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, iOS, Android",
      url: SITE_URL,
      description:
        "Operativni sistem za agencije za nekretnine, vlasnike i zakupce: 4zida.rs i Halo Oglasi XML, CRM, EUR/RSD kirije i računi, EOP i ZSPNFT AML.",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: ["sr", "en", "ru", "tr"],
    },
    {
      "@type": "FAQPage",
      mainEntity: [1, 2, 3, 4].map((i) => ({
        "@type": "Question",
        name: (srLat as Record<string, string>)[`lp_faq_q${i}`],
        acceptedAnswer: {
          "@type": "Answer",
          text: (srLat as Record<string, string>)[`lp_faq_a${i}`],
        },
      })),
    },
  ],
};

export default function RootPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <div className="h-[80px]" />
      <HomeContent />
    </>
  );
}
