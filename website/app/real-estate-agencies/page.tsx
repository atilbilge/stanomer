import type { Metadata } from "next";
import { Navbar } from "../../components/Navbar";
import { DirectoryClient } from "./DirectoryClient";
import { buildAgencySlug, loadDirectoryAgencies } from "./directoryUtils";

export const revalidate = 300;

const SITE_URL = "https://www.stanomer.online";

export const metadata: Metadata = {
  title: "Registar agencija za nekretnine — Balkan | Stanomer",
  description:
    "Pretražite verifikovane agencije za nekretnine u Srbiji, Crnoj Gori, Bosni i Hercegovini i Hrvatskoj. Direktni kontakti: telefon, WhatsApp, Viber, email i zvanični veb sajtovi.",
  alternates: {
    canonical: "/real-estate-agencies",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/real-estate-agencies`,
    siteName: "Stanomer",
    locale: "sr_RS",
    title: "Registar agencija za nekretnine — Balkan | Stanomer",
    description:
      "Verifikovane agencije za nekretnine u Srbiji, Crnoj Gori, Bosni i Hercegovini i Hrvatskoj na jednom mestu.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Registar agencija za nekretnine — Balkan | Stanomer",
    description:
      "Verifikovane agencije za nekretnine u Srbiji, Crnoj Gori, Bosni i Hercegovini i Hrvatskoj.",
  },
};

export default async function RealEstateAgenciesPage() {
  const initialAgencies = await loadDirectoryAgencies();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Stanomer Regionalni Registar Agencija za Nekretnine",
    url: `${SITE_URL}/real-estate-agencies`,
    numberOfItems: initialAgencies.length,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: initialAgencies.length,
      itemListElement: initialAgencies.slice(0, 20).map((agency, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "RealEstateAgent",
          name: agency.acente_adi,
          url: `${SITE_URL}/real-estate-agencies/${buildAgencySlug(agency)}`,
          address: agency.sehir || undefined,
        },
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
      <DirectoryClient initialAgencies={initialAgencies} />
    </>
  );
}
