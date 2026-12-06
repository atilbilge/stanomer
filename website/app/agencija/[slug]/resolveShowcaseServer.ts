import { cache } from "react";
import type { Language } from "../../../components/LanguageProvider";
import { supabase, prodPublicClient } from "../../../lib/supabaseClient";
import type {
  AgencyInfo,
  ContactChannels,
  ShowcaseListing,
  ShowcasePalette,
  ShowcaseRadius,
  ShowcaseTemplate,
} from "./showcaseData";

export interface ResolvedShowcaseData {
  found: boolean;
  isDemo: boolean;
  notConfiguredRedirect?: boolean;
  agency: AgencyInfo;
  listings: ShowcaseListing[];
  template?: ShowcaseTemplate;
  palette?: ShowcasePalette;
  radius?: ShowcaseRadius;
  contactChannels?: ContactChannels;
  languages?: Language[];
  currencies?: Array<"EUR" | "RSD" | "USD">;
  defaultCurrency?: "EUR" | "RSD" | "USD";
}

const VALID_TEMPLATES: ShowcaseTemplate[] = [
  "stanomer_modern",
  "quiet_luxury",
  "minimal_light",
  "kolm_dark",
  "lumira",
  "aldervik",
  "sage",
  "onyx_dark",
];

const VALID_PALETTES: ShowcasePalette[] = [
  "royal_blue",
  "champagne_gold",
  "emerald_prestige",
  "burgundy_classic",
  "kolm_mint",
  "lumira_coral",
  "aldervik_amber",
  "sage_terracotta",
  "onyx_brass",
];

const VALID_LANGUAGES: Language[] = ["SR_LAT", "SR_CYR", "EN", "RU", "TR"];
const VALID_CURRENCIES: Array<"EUR" | "RSD" | "USD"> = ["EUR", "RSD", "USD"];

export function isDemoShowcaseSlug(rawSlug: string): boolean {
  const s = (rawSlug || "").toLowerCase();
  return s === "demo" || s.endsWith("-demo") || s.startsWith("demo-") || s.includes("-demo-");
}

async function resolveProfileWithClient(
  client: typeof supabase,
  rawSlug: string
): Promise<{
  profile: any | null;
  listings: ShowcaseListing[];
  directoryAgency: AgencyInfo | null;
}> {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawSlug);
  const isNumeric = /^\d+$/.test(rawSlug);

  let profileId: string | null = isUuid ? rawSlug : null;
  let directoryAgency: AgencyInfo | null = null;

  if (!isUuid && !isNumeric && rawSlug.toLowerCase() !== "demo") {
    const { data: profBySlug } = await client
      .from("profiles")
      .select("id")
      .filter("color_scheme->>slug", "eq", rawSlug.toLowerCase())
      .maybeSingle();

    if (profBySlug?.id) {
      profileId = profBySlug.id;
    } else {
      const cleanSearch = rawSlug.replace(/-/g, " ").trim();
      const { data: profsByName } = await client
        .from("profiles")
        .select("id, company_name, full_name")
        .or(`company_name.ilike.%${cleanSearch}%,full_name.ilike.%${cleanSearch}%`)
        .limit(10);

      if (profsByName && profsByName.length > 0) {
        const matched =
          profsByName.find((p) => {
            const s = (p.company_name || p.full_name || "")
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");
            return s === rawSlug.toLowerCase();
          }) || profsByName[0];
        profileId = matched.id;
      }
    }
  }

  if (isNumeric) {
    const { data: cleanRow } = await client
      .from("view_clean_agencies")
      .select("id, acente_adi, sehir, adres, telefonlar, eposta_adresleri, logo_url, notes")
      .eq("id", Number(rawSlug))
      .maybeSingle();

    const { data: baseRow } = await client
      .from("agencies")
      .select("profile_id, logo_url")
      .eq("id", Number(rawSlug))
      .maybeSingle();

    if (baseRow?.profile_id) {
      profileId = baseRow.profile_id;
    }

    if (cleanRow) {
      directoryAgency = {
        id: String(cleanRow.id),
        name: cleanRow.acente_adi || "Partner Agencija",
        phone: (cleanRow.telefonlar || "").split(",")[0]?.trim() || "",
        email: (cleanRow.eposta_adresleri || "").split(",")[0]?.trim() || "",
        logoUrl: baseRow?.logo_url || cleanRow.logo_url || "",
        city: cleanRow.sehir || "Beograd",
        address: cleanRow.adres || "",
        description: cleanRow.notes || undefined,
      };
    }
  }

  if (!profileId) {
    return { profile: null, listings: [], directoryAgency };
  }

  const { data: prof } = await client
    .from("profiles")
    .select("id, company_name, full_name, phone_number, email, logo_url, color_scheme, active_modules")
    .eq("id", profileId)
    .maybeSingle();

  if (!prof) {
    return { profile: null, listings: [], directoryAgency };
  }

  const { data: rows } = await client
    .from("listings")
    .select(
      `
      id,
      external_ref,
      title,
      description,
      transaction_type,
      property_type,
      price,
      currency,
      area_sqm,
      room_count,
      floor,
      total_floors,
      heating_type,
      condition,
      furnishing,
      city,
      municipality,
      neighborhood,
      address,
      amenities,
      listing_status,
      created_at,
      listing_images (
        id,
        url,
        order_index,
        is_cover
      )
    `
    )
    .eq("agency_id", profileId)
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  const activeRows = (rows || []).filter(
    (r: any) =>
      r.listing_status !== "rented" &&
      r.listing_status !== "sold" &&
      r.listing_status !== "archived"
  );

  return {
    profile: prof,
    listings: (activeRows as unknown as ShowcaseListing[]) || [],
    directoryAgency,
  };
}

export const resolveShowcaseServer = cache(
  async (rawSlug: string): Promise<ResolvedShowcaseData> => {
    const cleanSlug = decodeURIComponent(rawSlug || "demo").trim();

    if (isDemoShowcaseSlug(cleanSlug)) {
      return {
        found: false,
        isDemo: true,
        agency: {
          id: cleanSlug,
          name: "Stanomer Partner Agencija",
          phone: "",
          email: "",
          logoUrl: "",
          city: "Beograd",
          address: "",
        },
        listings: [],
      };
    }

    try {
      let result = await resolveProfileWithClient(supabase, cleanSlug);
      if (!result.profile && !result.directoryAgency) {
        result = await resolveProfileWithClient(prodPublicClient, cleanSlug);
      }

      const { profile, listings, directoryAgency } = result;

      if (profile) {
        if (
          profile.active_modules &&
          Array.isArray(profile.active_modules) &&
          !profile.active_modules.includes("portfolio_distribution")
        ) {
          return {
            found: false,
            isDemo: false,
            notConfiguredRedirect: true,
            agency: {
              id: profile.id,
              name: profile.company_name || profile.full_name || "Stanomer Partner Agencija",
              phone: profile.phone_number || "",
              email: profile.email || "",
              logoUrl: profile.logo_url || "",
              city: "Beograd",
              address: "",
            },
            listings: [],
          };
        }

        const scheme = (profile.color_scheme as Record<string, any> | null) || {};

        const agency: AgencyInfo = {
          id: profile.id,
          name: profile.company_name || profile.full_name || directoryAgency?.name || "Stanomer Partner Agencija",
          phone: profile.phone_number || directoryAgency?.phone || "",
          email: profile.email || directoryAgency?.email || "",
          logoUrl: profile.logo_url || directoryAgency?.logoUrl || "",
          city: scheme.city || directoryAgency?.city || "Beograd",
          address: scheme.address || directoryAgency?.address || "",
          heroTitle:
            typeof scheme.heroTitle === "string" && scheme.heroTitle.trim()
              ? scheme.heroTitle.trim()
              : undefined,
          description:
            (typeof scheme.heroDescription === "string" && scheme.heroDescription.trim()) ||
            (typeof scheme.description === "string" && scheme.description.trim()) ||
            directoryAgency?.description,
        };

        const template = VALID_TEMPLATES.includes(scheme.template)
          ? (scheme.template as ShowcaseTemplate)
          : undefined;
        const palette = VALID_PALETTES.includes(scheme.palette)
          ? (scheme.palette as ShowcasePalette)
          : undefined;
        const radius =
          scheme.radius === "sharp" ||
          scheme.radius === "subtle" ||
          scheme.radius === "rounded" ||
          scheme.radius === "pill"
            ? (scheme.radius as ShowcaseRadius)
            : undefined;
        const contactChannels =
          scheme.contactChannels === "both" ||
          scheme.contactChannels === "whatsapp" ||
          scheme.contactChannels === "viber" ||
          scheme.contactChannels === "none"
            ? (scheme.contactChannels as ContactChannels)
            : undefined;
        const languages = Array.isArray(scheme.languages)
          ? scheme.languages.filter((l: any): l is Language => VALID_LANGUAGES.includes(l))
          : undefined;
        const currencies = Array.isArray(scheme.currencies)
          ? scheme.currencies.filter((c: any): c is "EUR" | "RSD" | "USD" =>
              VALID_CURRENCIES.includes(c)
            )
          : undefined;
        const defaultCurrency = VALID_CURRENCIES.includes(scheme.default_currency)
          ? (scheme.default_currency as "EUR" | "RSD" | "USD")
          : undefined;

        return {
          found: true,
          isDemo: false,
          agency,
          listings,
          template,
          palette,
          radius,
          contactChannels,
          languages: languages && languages.length > 0 ? languages : undefined,
          currencies: currencies && currencies.length > 0 ? currencies : undefined,
          defaultCurrency,
        };
      }

      if (directoryAgency) {
        return {
          found: true,
          isDemo: false,
          agency: directoryAgency,
          listings: [],
        };
      }
    } catch (err) {
      console.error("[ShowcaseServer] Failed resolving slug:", cleanSlug, err);
    }

    return {
      found: false,
      isDemo: false,
      agency: {
        id: cleanSlug,
        name: "Stanomer Partner Agencija",
        phone: "",
        email: "",
        logoUrl: "",
        city: "Beograd",
        address: "",
      },
      listings: [],
    };
  }
);
