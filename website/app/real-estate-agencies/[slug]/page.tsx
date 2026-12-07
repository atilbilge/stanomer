import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Navbar } from "../../../components/Navbar";
import {
  buildAgencySlug,
  parseAgencyIdFromSlug,
  isIndexableAgency,
  loadAgencyById,
  loadDirectoryAgencies,
  normalizeCountryCode,
  getMapsCountryName,
  getAgencyPhoneItems,
  getAgencyAllCities,
  getAgencyLanguages,
  parseCsvList,
  parseWebsites,
} from "../directoryUtils";
import { AgencyProfilePageClient } from "./AgencyProfilePageClient";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const agencies = await loadDirectoryAgencies();
  return agencies.map((agency) => ({
    slug: buildAgencySlug(agency),
  }));
}

const SITE_URL = "https://www.stanomer.online";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const id = parseAgencyIdFromSlug(slug);
  if (!id) return { title: "Stanomer", robots: { index: false, follow: false } };

  const agency = await loadAgencyById(id);
  if (!agency) return { title: "Stanomer", robots: { index: false, follow: false } };

  const canonicalSlug = buildAgencySlug(agency);
  const countryName = getMapsCountryName(normalizeCountryCode(agency.country));
  const city = (agency.sehir || "").trim();
  const locationPart = city ? `${city}, ${countryName}` : countryName;
  const title = `${agency.acente_adi} — ${locationPart} | Stanomer`;
  const description = agency.notes?.trim()
    ? agency.notes.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 155)
    : `${agency.acente_adi} (${locationPart}) — kontakt telefon, email, adresa i zvanični veb sajt u Stanomer registru agencija za nekretnine.`;
  const indexable = isIndexableAgency(agency);

  return {
    title,
    description,
    robots: {
      index: indexable,
      follow: true,
    },
    alternates: {
      canonical: `/real-estate-agencies/${canonicalSlug}`,
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/real-estate-agencies/${canonicalSlug}`,
      siteName: "Stanomer",
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function AgencyProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const id = parseAgencyIdFromSlug(slug);
  if (!id) notFound();

  const agency = await loadAgencyById(id);
  if (!agency) notFound();

  const canonicalSlug = buildAgencySlug(agency);
  if (decodeURIComponent(slug) !== canonicalSlug) {
    permanentRedirect(`/real-estate-agencies/${canonicalSlug}`);
  }

  const phones = getAgencyPhoneItems(agency).map((p) => p.phone);
  const emails = parseCsvList(agency.eposta_adresleri);
  const websites = parseWebsites(agency.web_sitesi);
  const allCities = getAgencyAllCities(agency);
  const knownLanguages = getAgencyLanguages(agency).map((c) => c.toLowerCase());
  const countryCode = normalizeCountryCode(agency.country);
  const canonicalUrl = `${SITE_URL}/real-estate-agencies/${canonicalSlug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateAgent",
        name: agency.acente_adi,
        legalName: agency.resmi_tam_unvan || undefined,
        url: canonicalUrl,
        sameAs: websites.length > 0 ? websites.map((w) => (/^https?:\/\//i.test(w) ? w : `https://${w}`)) : undefined,
        telephone: phones[0] || undefined,
        email: emails[0] || undefined,
        image: agency.logo_url || undefined,
        areaServed: allCities.length > 1 ? allCities : undefined,
        knowsLanguage: knownLanguages.length > 0 ? knownLanguages : undefined,
        address: {
          "@type": "PostalAddress",
          streetAddress: agency.adres || undefined,
          addressLocality: agency.sehir || undefined,
          addressCountry: countryCode,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Stanomer", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Real Estate Agencies", item: `${SITE_URL}/real-estate-agencies` },
          { "@type": "ListItem", position: 3, name: agency.acente_adi, item: canonicalUrl },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <AgencyProfilePageClient agency={agency} />
    </>
  );
}
