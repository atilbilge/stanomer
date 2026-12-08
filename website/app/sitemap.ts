import { MetadataRoute } from "next";
import { HELP_ARTICLES } from "../lib/helpCenterData";
import {
  buildAgencySlug,
  isIndexableAgency,
  loadDirectoryAgencies,
} from "./real-estate-agencies/directoryUtils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.stanomer.online";
  const lastModified = new Date();

  const routes: { path: string; priority: number; changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never" }[] = [
    // 1. Core & Main Pages
    { path: "", priority: 1.0, changeFrequency: "daily" },
    { path: "/individuals", priority: 0.9, changeFrequency: "weekly" },
    { path: "/guide", priority: 0.9, changeFrequency: "daily" },

    // 2. Agency Portal, Referral, Directory & B2B Guides
    { path: "/agencies", priority: 0.9, changeFrequency: "weekly" },
    { path: "/agency-referral", priority: 0.9, changeFrequency: "weekly" },
    { path: "/real-estate-agencies", priority: 0.8, changeFrequency: "weekly" },
    { path: "/find-agency", priority: 0.8, changeFrequency: "weekly" },
    { path: "/acente-bul", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/evidencija-o-posredovanju-eop-softver", priority: 0.85, changeFrequency: "weekly" },
    { path: "/guide/zspnft-aml-procena-rizika-agencije-za-nekretnine", priority: 0.85, changeFrequency: "weekly" },
    { path: "/guide/4zida-halo-oglasi-xml-integracija-agencije", priority: 0.85, changeFrequency: "weekly" },
    { path: "/guide/softver-crm-za-agencije-za-nekretnine-srbija", priority: 0.85, changeFrequency: "weekly" },

    // 3. Belgrade Guides
    { path: "/guide/belgrad-kiralik-daire-rehberi", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/belgrade-apartment-rental-guide", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/vodic-za-izdavanje-stanova-beograd", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/vodic-za-izdavanje-stanova-beograd-cirilica", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/belgrade-apartment-rental-guide-ru", priority: 0.8, changeFrequency: "weekly" },

    // 4. Novi Sad Guides
    { path: "/guide/novi-sad-mulk-yonetimi-rehberi", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/novi-sad-property-management-guide", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/upravljanje-nekretninama-novi-sad", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/upravljanje-nekretninama-novi-sad-cirilica", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/novi-sad-property-management-guide-ru", priority: 0.8, changeFrequency: "weekly" },

    // 5. Lease Agreement Guides
    { path: "/guide/sirbistan-kira-sozlesmesi-rehberi", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/serbia-lease-agreement-guide", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/ugovor-o-zakupu-stana-srbija", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/ugovor-o-zakupu-stana-srbija-cirilica", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/serbia-lease-agreement-guide-ru", priority: 0.8, changeFrequency: "weekly" },

    // 6. Digital Nomads & Beli Karton Guides
    { path: "/guide/dijital-gocmenlere-ev-kiralama-beli-karton", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/renting-to-foreigners-digital-nomads-beli-karton", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/izdavanje-stana-strancima-beli-karton", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/izdavanje-stana-strancima-beli-karton-cirilica", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guide/renting-to-foreigners-digital-nomads-beli-karton-ru", priority: 0.8, changeFrequency: "weekly" },

    // 7. Legal, Support / Help Center, Updates
    { path: "/changelog", priority: 0.6, changeFrequency: "weekly" },
    { path: "/support", priority: 0.8, changeFrequency: "weekly" },
    { path: "/tr/support", priority: 0.8, changeFrequency: "weekly" },
    ...HELP_ARTICLES.map((article) => ({
      path: `/support/${article.slug}`,
      priority: 0.7,
      changeFrequency: "weekly" as const,
    })),
    { path: "/privacy", priority: 0.5, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.5, changeFrequency: "monthly" }
  ];

  const staticEntries: MetadataRoute.Sitemap = routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const agencies = await loadDirectoryAgencies();
  const agencyEntries: MetadataRoute.Sitemap = agencies
    .filter(isIndexableAgency)
    .map((agency) => ({
      url: `${baseUrl}/real-estate-agencies/${buildAgencySlug(agency)}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: agency.uses_stanomer || agency.is_partner ? 0.75 : 0.65,
    }));

  return [...staticEntries, ...agencyEntries];
}
