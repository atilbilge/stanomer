import type { Metadata } from "next";
import { Navbar } from "../../components/Navbar";
import { GuideHubClient } from "./GuideHubClient";
import { allGuides } from "./guideData";

const SITE_URL = "https://www.stanomer.online";

export const metadata: Metadata = {
  title: "Vodiči za nekretnine i izdavanje u Srbiji | Stanomer",
  description:
    "Praktični vodiči za stanodavce i stanare u Beogradu i Novom Sadu: ugovor o zakupu stana, prijava boravišta (Beli karton), komunalni računi i upravljanje nekretninama.",
  alternates: {
    canonical: "/guide",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/guide`,
    siteName: "Stanomer",
    locale: "sr_RS",
    title: "Vodiči za nekretnine i izdavanje u Srbiji | Stanomer",
    description:
      "Vodiči za Beograd, Novi Sad, ugovor o zakupu i prijavu stranaca (Beli karton) na 5 jezika.",
  },
};

export default function GuideHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Stanomer Vodiči za Nekretnine u Srbiji",
    url: `${SITE_URL}/guide`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: allGuides.length,
      itemListElement: allGuides.map((g, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_URL}${g.path}`,
        name: g.title,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <GuideHubClient />
    </>
  );
}
