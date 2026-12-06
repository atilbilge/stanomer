import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AgencyShowcaseClient } from "./AgencyShowcaseClient";
import { isDemoShowcaseSlug, resolveShowcaseServer } from "./resolveShowcaseServer";

export const revalidate = 60;

const SITE_URL = "https://www.stanomer.online";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cleanSlug = decodeURIComponent(slug || "demo").trim();

  if (isDemoShowcaseSlug(cleanSlug)) {
    return {
      title: "Demo Showcase | Stanomer",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const resolved = await resolveShowcaseServer(cleanSlug);
  if (!resolved.found) {
    return {
      title: "Agencija za nekretnine | Stanomer",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const { agency, listings } = resolved;
  const cityLabel = agency.city || "Beograd";
  const countText =
    listings.length > 0 ? `${listings.length} aktivnih nekretnina. ` : "";
  const heroPrefix = agency.heroTitle?.trim() ? `${agency.heroTitle.trim()} — ` : "";
  const description =
    agency.description?.trim() ||
    `${heroPrefix}${countText}Ponuda stanova i kuća za izdavanje i prodaju — ${agency.name}, ${cityLabel}.`;

  return {
    title: `${agency.name} — Nekretnine (${cityLabel}) | Stanomer`,
    description,
    alternates: {
      canonical: `/agencija/${encodeURIComponent(cleanSlug)}`,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/agencija/${encodeURIComponent(cleanSlug)}`,
      siteName: agency.name,
      locale: "sr_RS",
      title: `${agency.name} — Nekretnine (${cityLabel})`,
      description,
      images: agency.logoUrl ? [{ url: agency.logoUrl, alt: agency.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${agency.name} — Nekretnine (${cityLabel})`,
      description,
      images: agency.logoUrl ? [agency.logoUrl] : undefined,
    },
  };
}

export default async function AgencyShowcasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resolved = await resolveShowcaseServer(slug);

  if (resolved.notConfiguredRedirect) {
    redirect("/agency-panel?tab=account_settings");
  }

  const pageUrl = `${SITE_URL}/agencija/${encodeURIComponent(decodeURIComponent(slug || ""))}`;
  const jsonLd = resolved.found
    ? {
        "@context": "https://schema.org",
        "@type": "RealEstateAgent",
        name: resolved.agency.name,
        url: pageUrl,
        telephone: resolved.agency.phone || undefined,
        email: resolved.agency.email || undefined,
        image: resolved.agency.logoUrl || undefined,
        address: {
          "@type": "PostalAddress",
          streetAddress: resolved.agency.address || undefined,
          addressLocality: resolved.agency.city || "Beograd",
          addressCountry: "RS",
        },
        ...(resolved.listings.length > 0
          ? {
              makesOffer: resolved.listings.slice(0, 12).map((item) => ({
                "@type": "Offer",
                price: item.price,
                priceCurrency: item.currency || "EUR",
                itemOffered: {
                  "@type": "Residence",
                  name: item.title,
                  address: [item.address, item.neighborhood, item.municipality, item.city]
                    .filter(Boolean)
                    .join(", "),
                },
              })),
            }
          : {}),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <AgencyShowcaseClient initialData={resolved} />
    </>
  );
}
