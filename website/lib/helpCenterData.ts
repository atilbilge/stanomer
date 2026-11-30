import type { HelpMockupId } from "../app/support/[slug]/HelpScreenSimulations";

export type HelpAudience = "individuals" | "agencies";

export type HelpModuleRequirement =
  | "portfolio_distribution"
  | "property_lease_management"
  | "both_modules"
  | "core_agency";

export function getModuleBadgeKey(req: HelpModuleRequirement): string {
  switch (req) {
    case "portfolio_distribution":
      return "help_mod_portfolio";
    case "property_lease_management":
      return "help_mod_pm";
    case "both_modules":
      return "help_mod_both";
    case "core_agency":
    default:
      return "help_mod_core";
  }
}

export type HelpIconName =
  | "smartphone"
  | "home"
  | "receipt"
  | "wrench"
  | "building"
  | "shield"
  | "credit-card"
  | "file-text";

export interface HelpCategory {
  id: string;
  audience: HelpAudience;
  icon: HelpIconName;
  titleKey: string;
  descKey: string;
}

export interface HelpStepMockup {
  id: HelpMockupId;
  captionKey: string;
}

export interface HelpArticleStep {
  titleKey: string;
  bodyKey: string;
  uiPath?: string;
  mockup?: HelpStepMockup;
}

export interface HelpArticle {
  slug: string;
  categoryId: string;
  audience: HelpAudience;
  moduleRequirement?: HelpModuleRequirement;
  moduleNoteKey?: string;
  readTimeMinutes: number;
  titleKey: string;
  summaryKey: string;
  steps: HelpArticleStep[];
  tipKey?: string;
  relatedSlugs: string[];
}

export interface HelpFaqItem {
  id: string;
  audience: HelpAudience;
  questionKey: string;
  answerKey: string;
}

export const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "getting-started",
    audience: "individuals",
    icon: "smartphone",
    titleKey: "help_cat_getting_started_title",
    descKey: "help_cat_getting_started_desc",
  },
  {
    id: "properties-leases",
    audience: "individuals",
    icon: "home",
    titleKey: "help_cat_properties_leases_title",
    descKey: "help_cat_properties_leases_desc",
  },
  {
    id: "rent-maintenance",
    audience: "individuals",
    icon: "receipt",
    titleKey: "help_cat_rent_maintenance_title",
    descKey: "help_cat_rent_maintenance_desc",
  },
  {
    id: "agency-setup",
    audience: "agencies",
    icon: "building",
    titleKey: "help_cat_agency_setup_title",
    descKey: "help_cat_agency_setup_desc",
  },
  {
    id: "agency-operations",
    audience: "agencies",
    icon: "credit-card",
    titleKey: "help_cat_agency_operations_title",
    descKey: "help_cat_agency_operations_desc",
  },
  {
    id: "agency-compliance",
    audience: "agencies",
    icon: "shield",
    titleKey: "help_cat_agency_compliance_title",
    descKey: "help_cat_agency_compliance_desc",
  },
];

export const HELP_ARTICLES: HelpArticle[] = [
  // Individuals — Getting Started
  {
    slug: "getting-started-mobile",
    categoryId: "getting-started",
    audience: "individuals",
    readTimeMinutes: 3,
    titleKey: "help_art_getting_started_title",
    summaryKey: "help_art_getting_started_summary",
    steps: [
      {
        titleKey: "help_art_getting_started_s1_t",
        bodyKey: "help_art_getting_started_s1_b",
        mockup: {
          id: "mobile-onboarding-invite",
          captionKey: "help_cap_tenant_pending_invite",
        },
      },
      {
        titleKey: "help_art_getting_started_s2_t",
        bodyKey: "help_art_getting_started_s2_b",
        mockup: {
          id: "mobile-role-dashboards",
          captionKey: "help_cap_tenant_dashboard",
        },
      },
      {
        titleKey: "help_art_getting_started_s3_t",
        bodyKey: "help_art_getting_started_s3_b",
      },
    ],
    tipKey: "help_art_getting_started_tip",
    relatedSlugs: ["add-property-invite-tenant", "subscription-account-management"],
  },
  {
    slug: "subscription-account-management",
    categoryId: "getting-started",
    audience: "individuals",
    readTimeMinutes: 2,
    titleKey: "help_art_sub_account_title",
    summaryKey: "help_art_sub_account_summary",
    steps: [
      {
        titleKey: "help_art_sub_account_s1_t",
        bodyKey: "help_art_sub_account_s1_b",
      },
      {
        titleKey: "help_art_sub_account_s2_t",
        bodyKey: "help_art_sub_account_s2_b",
        uiPath: "Profile Settings > Subscription / Account",
        mockup: {
          id: "mobile-subscription-account",
          captionKey: "help_sim_cap_sub",
        },
      },
      {
        titleKey: "help_art_sub_account_s3_t",
        bodyKey: "help_art_sub_account_s3_b",
      },
    ],
    tipKey: "help_art_sub_account_tip",
    relatedSlugs: ["getting-started-mobile", "notifications-password-security"],
  },
  {
    slug: "notifications-password-security",
    categoryId: "getting-started",
    audience: "individuals",
    readTimeMinutes: 3,
    titleKey: "help_art_notif_sec_title",
    summaryKey: "help_art_notif_sec_summary",
    steps: [
      {
        titleKey: "help_art_notif_sec_s1_t",
        bodyKey: "help_art_notif_sec_s1_b",
        uiPath: "App Header > Bell Icon (Notifications)",
        mockup: {
          id: "notifications-security",
          captionKey: "help_sim_cap_notif",
        },
      },
      {
        titleKey: "help_art_notif_sec_s2_t",
        bodyKey: "help_art_notif_sec_s2_b",
      },
      {
        titleKey: "help_art_notif_sec_s3_t",
        bodyKey: "help_art_notif_sec_s3_b",
        uiPath: "Sign In > Forgot Password",
      },
    ],
    tipKey: "help_art_notif_sec_tip",
    relatedSlugs: ["getting-started-mobile", "subscription-account-management"],
  },

  // Individuals — Properties & Leases
  {
    slug: "add-property-invite-tenant",
    categoryId: "properties-leases",
    audience: "individuals",
    readTimeMinutes: 4,
    titleKey: "help_art_add_property_title",
    summaryKey: "help_art_add_property_summary",
    steps: [
      {
        titleKey: "help_art_add_property_s1_t",
        bodyKey: "help_art_add_property_s1_b",
        uiPath: "Home > + Add Property > Invite Tenant",
        mockup: {
          id: "invite-tenant-modal",
          captionKey: "help_cap_invite_tenant_modal",
        },
      },
      {
        titleKey: "help_art_add_property_s2_t",
        bodyKey: "help_art_add_property_s2_b",
        mockup: {
          id: "mobile-onboarding-invite",
          captionKey: "help_cap_tenant_pending_invite",
        },
      },
      {
        titleKey: "help_art_add_property_s3_t",
        bodyKey: "help_art_add_property_s3_b",
        mockup: {
          id: "tenant-proposal-accept",
          captionKey: "help_cap_tenant_rental_proposal",
        },
      },
    ],
    tipKey: "help_art_add_property_tip",
    relatedSlugs: ["beli-karton-lease-tracking", "rent-utility-receipts"],
  },
  {
    slug: "beli-karton-lease-tracking",
    categoryId: "properties-leases",
    audience: "individuals",
    readTimeMinutes: 3,
    titleKey: "help_art_lease_beli_title",
    summaryKey: "help_art_lease_beli_summary",
    steps: [
      {
        titleKey: "help_art_lease_beli_s1_t",
        bodyKey: "help_art_lease_beli_s1_b",
        uiPath: "My Properties > Select Property > Lease & Tenant / Audit Log",
        mockup: {
          id: "lease-contract-audit",
          captionKey: "help_cap_tenant_lease_tab",
        },
      },
      {
        titleKey: "help_art_lease_beli_s2_t",
        bodyKey: "help_art_lease_beli_s2_b",
      },
      {
        titleKey: "help_art_lease_beli_s3_t",
        bodyKey: "help_art_lease_beli_s3_b",
      },
    ],
    tipKey: "help_art_lease_beli_tip",
    relatedSlugs: ["lease-renewal-move-out", "add-property-invite-tenant"],
  },
  {
    slug: "lease-renewal-move-out",
    categoryId: "properties-leases",
    audience: "individuals",
    readTimeMinutes: 4,
    titleKey: "help_art_lease_renewal_title",
    summaryKey: "help_art_lease_renewal_summary",
    steps: [
      {
        titleKey: "help_art_lease_renewal_s1_t",
        bodyKey: "help_art_lease_renewal_s1_b",
        uiPath: "My Properties > Select Property > Lease & Tenant",
        mockup: {
          id: "lease-renewal-close",
          captionKey: "help_sim_cap_renewal",
        },
      },
      {
        titleKey: "help_art_lease_renewal_s2_t",
        bodyKey: "help_art_lease_renewal_s2_b",
      },
      {
        titleKey: "help_art_lease_renewal_s3_t",
        bodyKey: "help_art_lease_renewal_s3_b",
      },
    ],
    tipKey: "help_art_lease_renewal_tip",
    relatedSlugs: ["beli-karton-lease-tracking", "rent-utility-receipts"],
  },

  // Individuals — Rent & Maintenance
  {
    slug: "rent-utility-receipts",
    categoryId: "rent-maintenance",
    audience: "individuals",
    readTimeMinutes: 5,
    titleKey: "help_art_rent_receipts_title",
    summaryKey: "help_art_rent_receipts_summary",
    steps: [
      {
        titleKey: "help_art_rent_receipts_s1_t",
        bodyKey: "help_art_rent_receipts_s1_b",
        uiPath: "Finance & Payments > Unentered Bills",
        mockup: {
          id: "bill-upload-approval",
          captionKey: "help_sim_cap_bill_approval",
        },
      },
      {
        titleKey: "help_art_rent_receipts_s2_t",
        bodyKey: "help_art_rent_receipts_s2_b",
        uiPath: "My Properties > Select Property > Rent & Finance",
        mockup: {
          id: "rent-timeline-declare",
          captionKey: "help_cap_tenant_awaiting",
        },
      },
      {
        titleKey: "help_art_rent_receipts_s3_t",
        bodyKey: "help_art_rent_receipts_s3_b",
        mockup: {
          id: "agency-approve-receipt",
          captionKey: "help_cap_agency_approve_detail",
        },
      },
      {
        titleKey: "help_art_rent_receipts_s4_t",
        bodyKey: "help_art_rent_receipts_s4_b",
        uiPath: "Finance & Payments > Report",
        mockup: {
          id: "rent-confirmed-report",
          captionKey: "help_cap_landlord_finance_report",
        },
      },
    ],
    tipKey: "help_art_rent_receipts_tip",
    relatedSlugs: ["maintenance-requests-mobile", "add-property-invite-tenant"],
  },
  {
    slug: "maintenance-requests-mobile",
    categoryId: "rent-maintenance",
    audience: "individuals",
    readTimeMinutes: 5,
    titleKey: "help_art_maint_mobile_title",
    summaryKey: "help_art_maint_mobile_summary",
    steps: [
      {
        titleKey: "help_art_maint_mobile_s1_t",
        bodyKey: "help_art_maint_mobile_s1_b",
        uiPath: "Requests > Maintenance & Repairs",
        mockup: {
          id: "maintenance-report-sla",
          captionKey: "help_cap_landlord_maintenance",
        },
      },
      {
        titleKey: "help_art_maint_mobile_s2_t",
        bodyKey: "help_art_maint_mobile_s2_b",
      },
      {
        titleKey: "help_art_maint_mobile_s3_t",
        bodyKey: "help_art_maint_mobile_s3_b",
        uiPath: "Maintenance Ticket > Cost & Payment Declaration",
        mockup: {
          id: "maintenance-cost-offset",
          captionKey: "help_sim_cap_maint_offset",
        },
      },
      {
        titleKey: "help_art_maint_mobile_s4_t",
        bodyKey: "help_art_maint_mobile_s4_b",
      },
    ],
    tipKey: "help_art_maint_mobile_tip",
    relatedSlugs: ["rent-utility-receipts", "agency-maintenance-expenses"],
  },

  // Agencies — Setup & Team
  {
    slug: "agency-packages-modules",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "both_modules",
    moduleNoteKey: "help_mod_note_core_compliance",
    readTimeMinutes: 4,
    titleKey: "help_art_agency_modules_title",
    summaryKey: "help_art_agency_modules_summary",
    steps: [
      {
        titleKey: "help_art_agency_modules_s1_t",
        bodyKey: "help_art_agency_modules_s1_b",
        uiPath: "Agencies > Pricing & Modules > Portfolio & Distribution",
        mockup: {
          id: "agency-modules-selector",
          captionKey: "help_sim_cap_modules",
        },
      },
      {
        titleKey: "help_art_agency_modules_s2_t",
        bodyKey: "help_art_agency_modules_s2_b",
        uiPath: "Agencies > Pricing & Modules > Property & Lease Management",
      },
      {
        titleKey: "help_art_agency_modules_s3_t",
        bodyKey: "help_art_agency_modules_s3_b",
      },
      {
        titleKey: "help_art_agency_modules_s4_t",
        bodyKey: "help_art_agency_modules_s4_b",
      },
    ],
    tipKey: "help_art_agency_modules_tip",
    relatedSlugs: ["agency-dashboard-cockpit", "agency-listings-portfolio"],
  },
  {
    slug: "agency-dashboard-cockpit",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "core_agency",
    moduleNoteKey: "help_mod_note_dash_dynamic",
    readTimeMinutes: 4,
    titleKey: "help_art_agency_dash_title",
    summaryKey: "help_art_agency_dash_summary",
    steps: [
      {
        titleKey: "help_art_agency_dash_s1_t",
        bodyKey: "help_art_agency_dash_s1_b",
        uiPath: "Agency Panel > Home (Onboarding Progress)",
        mockup: {
          id: "agency-dashboard-cockpit",
          captionKey: "help_sim_cap_dash",
        },
      },
      {
        titleKey: "help_art_agency_dash_s2_t",
        bodyKey: "help_art_agency_dash_s2_b",
        uiPath: "Home > Portfolio & Distribution Cockpit",
      },
      {
        titleKey: "help_art_agency_dash_s3_t",
        bodyKey: "help_art_agency_dash_s3_b",
        uiPath: "Home > Property & Lease Management Cockpit",
      },
      {
        titleKey: "help_art_agency_dash_s4_t",
        bodyKey: "help_art_agency_dash_s4_b",
      },
    ],
    tipKey: "help_art_agency_dash_tip",
    relatedSlugs: ["agency-packages-modules", "agency-finance-reports-filters"],
  },
  {
    slug: "agency-onboarding-team",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "core_agency",
    moduleNoteKey: "help_mod_note_settings_dynamic",
    readTimeMinutes: 4,
    titleKey: "help_art_agency_onboarding_title",
    summaryKey: "help_art_agency_onboarding_summary",
    steps: [
      {
        titleKey: "help_art_agency_onboarding_s1_t",
        bodyKey: "help_art_agency_onboarding_s1_b",
      },
      {
        titleKey: "help_art_agency_onboarding_s2_t",
        bodyKey: "help_art_agency_onboarding_s2_b",
        uiPath: "Agency Panel > Settings > Team Management",
        mockup: {
          id: "agency-profile-team",
          captionKey: "help_sim_cap_team",
        },
      },
      {
        titleKey: "help_art_agency_onboarding_s3_t",
        bodyKey: "help_art_agency_onboarding_s3_b",
      },
    ],
    tipKey: "help_art_agency_onboarding_tip",
    relatedSlugs: ["agency-listings-portfolio", "managed-properties-owners"],
  },
  {
    slug: "agency-listings-portfolio",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "portfolio_distribution",
    moduleNoteKey: "help_mod_note_listings_handover",
    readTimeMinutes: 4,
    titleKey: "help_art_agency_listings_title",
    summaryKey: "help_art_agency_listings_summary",
    steps: [
      {
        titleKey: "help_art_agency_listings_s1_t",
        bodyKey: "help_art_agency_listings_s1_b",
        uiPath: "Agency Panel > Listings > New Listing",
      },
      {
        titleKey: "help_art_agency_listings_s2_t",
        bodyKey: "help_art_agency_listings_s2_b",
        uiPath: "Agency Panel > Listings",
        mockup: {
          id: "agency-listings-portfolio",
          captionKey: "help_sim_cap_listings_grid",
        },
      },
      {
        titleKey: "help_art_agency_listings_s3_t",
        bodyKey: "help_art_agency_listings_s3_b",
        uiPath: "Agency Panel > Listings > Close Listing & Handover",
        mockup: {
          id: "agency-listing-handover",
          captionKey: "help_sim_cap_listings_handover",
        },
      },
      {
        titleKey: "help_art_agency_listings_s4_t",
        bodyKey: "help_art_agency_listings_s4_b",
      },
    ],
    tipKey: "help_art_agency_listings_tip",
    relatedSlugs: ["agency-listings-xml-leads", "managed-properties-owners"],
  },
  {
    slug: "agency-leads-crm",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "portfolio_distribution",
    moduleNoteKey: "help_mod_note_portfolio_only",
    readTimeMinutes: 4,
    titleKey: "help_art_agency_leads_title",
    summaryKey: "help_art_agency_leads_summary",
    steps: [
      {
        titleKey: "help_art_agency_leads_s1_t",
        bodyKey: "help_art_agency_leads_s1_b",
        uiPath: "Agency Panel > Incoming Leads & CRM",
        mockup: {
          id: "agency-leads-crm",
          captionKey: "help_sim_cap_leads_crm",
        },
      },
      {
        titleKey: "help_art_agency_leads_s2_t",
        bodyKey: "help_art_agency_leads_s2_b",
      },
      {
        titleKey: "help_art_agency_leads_s3_t",
        bodyKey: "help_art_agency_leads_s3_b",
        uiPath: "Leads & CRM > Quick Assign Task",
      },
      {
        titleKey: "help_art_agency_leads_s4_t",
        bodyKey: "help_art_agency_leads_s4_b",
      },
    ],
    tipKey: "help_art_agency_leads_tip",
    relatedSlugs: ["agency-tasks-workflow", "agency-listings-portfolio"],
  },
  {
    slug: "agency-listings-xml-leads",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "portfolio_distribution",
    moduleNoteKey: "help_mod_note_portfolio_only",
    readTimeMinutes: 4,
    titleKey: "help_art_agency_xml_title",
    summaryKey: "help_art_agency_xml_summary",
    steps: [
      {
        titleKey: "help_art_agency_xml_s1_t",
        bodyKey: "help_art_agency_xml_s1_b",
      },
      {
        titleKey: "help_art_agency_xml_s2_t",
        bodyKey: "help_art_agency_xml_s2_b",
        uiPath: "Agency Panel > XML Distribution & Portals",
        mockup: {
          id: "agency-xml-leads",
          captionKey: "help_sim_cap_xml",
        },
      },
      {
        titleKey: "help_art_agency_xml_s3_t",
        bodyKey: "help_art_agency_xml_s3_b",
        uiPath: "XML Distribution & Portals > Portal Logs",
      },
      {
        titleKey: "help_art_agency_xml_s4_t",
        bodyKey: "help_art_agency_xml_s4_b",
      },
    ],
    tipKey: "help_art_agency_xml_tip",
    relatedSlugs: ["agency-listings-portfolio", "agency-storefront"],
  },
  {
    slug: "agency-storefront",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "portfolio_distribution",
    moduleNoteKey: "help_mod_note_portfolio_only",
    readTimeMinutes: 3,
    titleKey: "help_art_agency_storefront_title",
    summaryKey: "help_art_agency_storefront_summary",
    steps: [
      {
        titleKey: "help_art_agency_storefront_s1_t",
        bodyKey: "help_art_agency_storefront_s1_b",
        uiPath: "Agency Panel > Agency Storefront (/agencija/slug)",
        mockup: {
          id: "agency-storefront-preview",
          captionKey: "help_sim_cap_storefront",
        },
      },
      {
        titleKey: "help_art_agency_storefront_s2_t",
        bodyKey: "help_art_agency_storefront_s2_b",
      },
      {
        titleKey: "help_art_agency_storefront_s3_t",
        bodyKey: "help_art_agency_storefront_s3_b",
      },
      {
        titleKey: "help_art_agency_storefront_s4_t",
        bodyKey: "help_art_agency_storefront_s4_b",
      },
    ],
    tipKey: "help_art_agency_storefront_tip",
    relatedSlugs: ["agency-storefront-settings", "agency-leads-crm"],
  },
  {
    slug: "agency-storefront-settings",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "core_agency",
    moduleNoteKey: "help_mod_note_settings_dynamic",
    readTimeMinutes: 4,
    titleKey: "help_art_agency_settings_title",
    summaryKey: "help_art_agency_settings_summary",
    steps: [
      {
        titleKey: "help_art_agency_settings_s1_t",
        bodyKey: "help_art_agency_settings_s1_b",
        uiPath: "Agency Panel > Agency & Storefront Settings",
        mockup: {
          id: "agency-storefront-settings",
          captionKey: "help_sim_cap_settings",
        },
      },
      {
        titleKey: "help_art_agency_settings_s2_t",
        bodyKey: "help_art_agency_settings_s2_b",
      },
      {
        titleKey: "help_art_agency_settings_s3_t",
        bodyKey: "help_art_agency_settings_s3_b",
        uiPath: "Agency & Storefront Settings > Custom Domain",
      },
      {
        titleKey: "help_art_agency_settings_s4_t",
        bodyKey: "help_art_agency_settings_s4_b",
      },
    ],
    tipKey: "help_art_agency_settings_tip",
    relatedSlugs: ["agency-account-billing", "agency-storefront"],
  },
  {
    slug: "agency-account-billing",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "core_agency",
    moduleNoteKey: "help_mod_note_core_compliance",
    readTimeMinutes: 3,
    titleKey: "help_art_agency_billing_title",
    summaryKey: "help_art_agency_billing_summary",
    steps: [
      {
        titleKey: "help_art_agency_billing_s1_t",
        bodyKey: "help_art_agency_billing_s1_b",
        uiPath: "Agency Panel > Account Settings",
        mockup: {
          id: "agency-billing-invoices",
          captionKey: "help_sim_cap_billing",
        },
      },
      {
        titleKey: "help_art_agency_billing_s2_t",
        bodyKey: "help_art_agency_billing_s2_b",
        uiPath: "Account Settings > Billing & Invoices (PDF)",
      },
      {
        titleKey: "help_art_agency_billing_s3_t",
        bodyKey: "help_art_agency_billing_s3_b",
      },
      {
        titleKey: "help_art_agency_billing_s4_t",
        bodyKey: "help_art_agency_billing_s4_b",
      },
    ],
    tipKey: "help_art_agency_billing_tip",
    relatedSlugs: ["agency-packages-modules", "agency-storefront-settings"],
  },
  {
    slug: "agency-recommendation-qr-stats",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "core_agency",
    moduleNoteKey: "help_mod_note_core_compliance",
    readTimeMinutes: 3,
    titleKey: "help_art_agency_rec_title",
    summaryKey: "help_art_agency_rec_summary",
    steps: [
      {
        titleKey: "help_art_agency_rec_s1_t",
        bodyKey: "help_art_agency_rec_s1_b",
        uiPath: "stanomer.online/agency-referral",
        mockup: {
          id: "agency-recommendation-qr",
          captionKey: "help_sim_cap_rec",
        },
      },
      {
        titleKey: "help_art_agency_rec_s2_t",
        bodyKey: "help_art_agency_rec_s2_b",
      },
      {
        titleKey: "help_art_agency_rec_s3_t",
        bodyKey: "help_art_agency_rec_s3_b",
        uiPath: "stanomer.online/agency-stats (OTP)",
      },
    ],
    tipKey: "help_art_agency_rec_tip",
    relatedSlugs: ["agency-demo-directory", "agency-packages-modules"],
  },
  {
    slug: "agency-demo-directory",
    categoryId: "agency-setup",
    audience: "agencies",
    moduleRequirement: "both_modules",
    moduleNoteKey: "help_mod_note_core_compliance",
    readTimeMinutes: 3,
    titleKey: "help_art_agency_demo_title",
    summaryKey: "help_art_agency_demo_summary",
    steps: [
      {
        titleKey: "help_art_agency_demo_s1_t",
        bodyKey: "help_art_agency_demo_s1_b",
        uiPath: "stanomer.online/agency-demo",
        mockup: {
          id: "agency-modules-selector",
          captionKey: "help_sim_cap_modules",
        },
      },
      {
        titleKey: "help_art_agency_demo_s2_t",
        bodyKey: "help_art_agency_demo_s2_b",
        uiPath: "stanomer.online/agency-demo/verify",
      },
      {
        titleKey: "help_art_agency_demo_s3_t",
        bodyKey: "help_art_agency_demo_s3_b",
        uiPath: "stanomer.online/find-agency",
      },
    ],
    tipKey: "help_art_agency_demo_tip",
    relatedSlugs: ["agency-packages-modules", "agency-storefront"],
  },

  // Agencies — Operations & Payments
  {
    slug: "managed-properties-owners",
    categoryId: "agency-operations",
    audience: "agencies",
    moduleRequirement: "property_lease_management",
    moduleNoteKey: "help_mod_note_pm_only",
    readTimeMinutes: 5,
    titleKey: "help_art_managed_props_title",
    summaryKey: "help_art_managed_props_summary",
    steps: [
      {
        titleKey: "help_art_managed_props_s1_t",
        bodyKey: "help_art_managed_props_s1_b",
        uiPath: "Managed Properties > Overview Tab > Edit Owner",
        mockup: {
          id: "agency-edit-owners-menu",
          captionKey: "help_cap_edit_owners_modal",
        },
      },
      {
        titleKey: "help_art_managed_props_s2_t",
        bodyKey: "help_art_managed_props_s2_b",
        uiPath: "Managed Properties > Action Menu (...) > Landlord Ownership Invitation",
        mockup: {
          id: "agency-landlord-invite-preview",
          captionKey: "help_cap_landlord_invite_modal",
        },
      },
      {
        titleKey: "help_art_managed_props_s3_t",
        bodyKey: "help_art_managed_props_s3_b",
        mockup: {
          id: "mobile-role-dashboards",
          captionKey: "help_cap_landlord_dashboard",
        },
      },
    ],
    tipKey: "help_art_managed_props_tip",
    relatedSlugs: ["agency-payments-commissions", "agency-onboarding-team"],
  },
  {
    slug: "agency-payments-commissions",
    categoryId: "agency-operations",
    audience: "agencies",
    moduleRequirement: "property_lease_management",
    moduleNoteKey: "help_mod_note_pm_only",
    readTimeMinutes: 5,
    titleKey: "help_art_agency_payments_title",
    summaryKey: "help_art_agency_payments_summary",
    steps: [
      {
        titleKey: "help_art_agency_payments_s1_t",
        bodyKey: "help_art_agency_payments_s1_b",
        uiPath: "Agency Panel > Finance & Payments > Action Required",
        mockup: {
          id: "agency-pending-approvals",
          captionKey: "help_cap_agency_finance_list",
        },
      },
      {
        titleKey: "help_art_agency_payments_s2_t",
        bodyKey: "help_art_agency_payments_s2_b",
        uiPath: "Agency Panel > Finance & Payments > Unentered Bills",
        mockup: {
          id: "bill-upload-approval",
          captionKey: "help_sim_cap_bill_approval",
        },
      },
      {
        titleKey: "help_art_agency_payments_s3_t",
        bodyKey: "help_art_agency_payments_s3_b",
        uiPath: "Managed Properties > Select Property > Rent & Receipt History",
        mockup: {
          id: "agency-approve-receipt",
          captionKey: "help_cap_agency_approve_detail",
        },
      },
      {
        titleKey: "help_art_agency_payments_s4_t",
        bodyKey: "help_art_agency_payments_s4_b",
        uiPath: "Agency Panel > Finance & Payments > Tenant Offsets / Report",
        mockup: {
          id: "rent-confirmed-report",
          captionKey: "help_cap_landlord_finance_report",
        },
      },
    ],
    tipKey: "help_art_agency_payments_tip",
    relatedSlugs: ["agency-finance-reports-filters", "agency-maintenance-expenses"],
  },
  {
    slug: "agency-finance-reports-filters",
    categoryId: "agency-operations",
    audience: "agencies",
    moduleRequirement: "property_lease_management",
    moduleNoteKey: "help_mod_note_pm_only",
    readTimeMinutes: 4,
    titleKey: "help_art_agency_fin_rep_title",
    summaryKey: "help_art_agency_fin_rep_summary",
    steps: [
      {
        titleKey: "help_art_agency_fin_rep_s1_t",
        bodyKey: "help_art_agency_fin_rep_s1_b",
        uiPath: "Agency Panel > Finance & Payments > Action Required",
        mockup: {
          id: "agency-finance-action-report",
          captionKey: "help_sim_cap_fin_rep",
        },
      },
      {
        titleKey: "help_art_agency_fin_rep_s2_t",
        bodyKey: "help_art_agency_fin_rep_s2_b",
        uiPath: "Agency Panel > Finance & Payments > Report",
      },
      {
        titleKey: "help_art_agency_fin_rep_s3_t",
        bodyKey: "help_art_agency_fin_rep_s3_b",
        uiPath: "Finance & Payments > Search & Detailed Filters / Table-Grid",
      },
      {
        titleKey: "help_art_agency_fin_rep_s4_t",
        bodyKey: "help_art_agency_fin_rep_s4_b",
        uiPath: "Finance & Payments > Export / Share Report",
      },
    ],
    tipKey: "help_art_agency_fin_rep_tip",
    relatedSlugs: ["agency-payments-commissions", "property-detail-bulk-audit-relist"],
  },
  {
    slug: "property-detail-bulk-audit-relist",
    categoryId: "agency-operations",
    audience: "agencies",
    moduleRequirement: "property_lease_management",
    moduleNoteKey: "help_mod_note_prop_relist",
    readTimeMinutes: 5,
    titleKey: "help_art_prop_power_title",
    summaryKey: "help_art_prop_power_summary",
    steps: [
      {
        titleKey: "help_art_prop_power_s1_t",
        bodyKey: "help_art_prop_power_s1_b",
        uiPath: "Managed Properties > Property Drawer > Rent & Receipt History > Bulk Mark Paid",
        mockup: {
          id: "property-bulk-paid-audit",
          captionKey: "help_sim_cap_bulk_audit",
        },
      },
      {
        titleKey: "help_art_prop_power_s2_t",
        bodyKey: "help_art_prop_power_s2_b",
        uiPath: "Managed Properties > Property Drawer > Activity / Audit Log (All / System / Manual)",
      },
      {
        titleKey: "help_art_prop_power_s3_t",
        bodyKey: "help_art_prop_power_s3_b",
        uiPath: "Managed Properties > Terminate Contract / Re-List in Portfolio",
      },
      {
        titleKey: "help_art_prop_power_s4_t",
        bodyKey: "help_art_prop_power_s4_b",
        uiPath: "Managed Properties > Occupancy Filters & Secondary Contacts",
      },
    ],
    tipKey: "help_art_prop_power_tip",
    relatedSlugs: ["managed-properties-owners", "agency-listings-portfolio"],
  },
  {
    slug: "agency-maintenance-expenses",
    categoryId: "agency-operations",
    audience: "agencies",
    moduleRequirement: "property_lease_management",
    moduleNoteKey: "help_mod_note_pm_only",
    readTimeMinutes: 5,
    titleKey: "help_art_agency_maint_title",
    summaryKey: "help_art_agency_maint_summary",
    steps: [
      {
        titleKey: "help_art_agency_maint_s1_t",
        bodyKey: "help_art_agency_maint_s1_b",
        uiPath: "Agency Panel > Maintenance",
        mockup: {
          id: "maintenance-report-sla",
          captionKey: "help_cap_landlord_maintenance",
        },
      },
      {
        titleKey: "help_art_agency_maint_s2_t",
        bodyKey: "help_art_agency_maint_s2_b",
        uiPath: "Agency Panel > Maintenance > Expense Review",
        mockup: {
          id: "maintenance-cost-offset",
          captionKey: "help_sim_cap_maint_offset",
        },
      },
      {
        titleKey: "help_art_agency_maint_s3_t",
        bodyKey: "help_art_agency_maint_s3_b",
        uiPath: "Agency Panel > Maintenance > Agency Paid Upfront",
        mockup: {
          id: "agency-advance-charge",
          captionKey: "help_sim_cap_agency_advance",
        },
      },
      {
        titleKey: "help_art_agency_maint_s4_t",
        bodyKey: "help_art_agency_maint_s4_b",
        uiPath: "Agency Panel > Finance & Payments > Unpaid Maintenance",
        mockup: {
          id: "maintenance-reimbursement-close",
          captionKey: "help_sim_cap_maint_close",
        },
      },
    ],
    tipKey: "help_art_agency_maint_tip",
    relatedSlugs: ["agency-tasks-workflow", "agency-payments-commissions"],
  },
  {
    slug: "agency-tasks-workflow",
    categoryId: "agency-operations",
    audience: "agencies",
    moduleRequirement: "core_agency",
    moduleNoteKey: "help_mod_note_tasks_dynamic",
    readTimeMinutes: 4,
    titleKey: "help_art_agency_tasks_title",
    summaryKey: "help_art_agency_tasks_summary",
    steps: [
      {
        titleKey: "help_art_agency_tasks_s1_t",
        bodyKey: "help_art_agency_tasks_s1_b",
        uiPath: "Agency Panel > Tasks > New Task",
      },
      {
        titleKey: "help_art_agency_tasks_s2_t",
        bodyKey: "help_art_agency_tasks_s2_b",
        uiPath: "Tasks > Linked Source (CRM / Listing / Property / Maintenance)",
        mockup: {
          id: "agency-tasks-board",
          captionKey: "help_sim_cap_tasks",
        },
      },
      {
        titleKey: "help_art_agency_tasks_s3_t",
        bodyKey: "help_art_agency_tasks_s3_b",
        uiPath: "Leads & CRM / Maintenance / Property > Quick Assign Task",
      },
      {
        titleKey: "help_art_agency_tasks_s4_t",
        bodyKey: "help_art_agency_tasks_s4_b",
      },
    ],
    tipKey: "help_art_agency_tasks_tip",
    relatedSlugs: ["agency-leads-crm", "agency-maintenance-expenses"],
  },

  // Agencies — Serbian Compliance (EOP & AML/KYC)
  {
    slug: "eop-registry-compliance",
    categoryId: "agency-compliance",
    audience: "agencies",
    moduleRequirement: "core_agency",
    moduleNoteKey: "help_mod_note_core_compliance",
    readTimeMinutes: 5,
    titleKey: "help_art_eop_title",
    summaryKey: "help_art_eop_summary",
    steps: [
      {
        titleKey: "help_art_eop_s1_t",
        bodyKey: "help_art_eop_s1_b",
        uiPath: "Agency Panel > EOP",
        mockup: {
          id: "agency-eop-registry",
          captionKey: "help_sim_cap_eop",
        },
      },
      {
        titleKey: "help_art_eop_s2_t",
        bodyKey: "help_art_eop_s2_b",
      },
      {
        titleKey: "help_art_eop_s3_t",
        bodyKey: "help_art_eop_s3_b",
      },
    ],
    tipKey: "help_art_eop_tip",
    relatedSlugs: ["aml-kyc-risk-screening", "agency-payments-commissions"],
  },
  {
    slug: "aml-kyc-risk-screening",
    categoryId: "agency-compliance",
    audience: "agencies",
    moduleRequirement: "core_agency",
    moduleNoteKey: "help_mod_note_core_compliance",
    readTimeMinutes: 5,
    titleKey: "help_art_aml_title",
    summaryKey: "help_art_aml_summary",
    steps: [
      {
        titleKey: "help_art_aml_s1_t",
        bodyKey: "help_art_aml_s1_b",
      },
      {
        titleKey: "help_art_aml_s2_t",
        bodyKey: "help_art_aml_s2_b",
        uiPath: "Agency Panel > AML / KYC",
        mockup: {
          id: "agency-aml-scoring",
          captionKey: "help_sim_cap_aml",
        },
      },
      {
        titleKey: "help_art_aml_s3_t",
        bodyKey: "help_art_aml_s3_b",
      },
    ],
    tipKey: "help_art_aml_tip",
    relatedSlugs: ["eop-registry-compliance", "agency-onboarding-team"],
  },
];

export const HELP_FAQS: HelpFaqItem[] = [
  {
    id: "faq-free-tier",
    audience: "individuals",
    questionKey: "help_faq_1_q",
    answerKey: "help_faq_1_a",
  },
  {
    id: "faq-tenant-invite",
    audience: "individuals",
    questionKey: "help_faq_2_q",
    answerKey: "help_faq_2_a",
  },
  {
    id: "faq-languages",
    audience: "individuals",
    questionKey: "help_faq_3_q",
    answerKey: "help_faq_3_a",
  },
  {
    id: "faq-data-security",
    audience: "individuals",
    questionKey: "help_faq_4_q",
    answerKey: "help_faq_4_a",
  },
  {
    id: "faq-agency-demo",
    audience: "agencies",
    questionKey: "help_faq_5_q",
    answerKey: "help_faq_5_a",
  },
  {
    id: "faq-eop-legal",
    audience: "agencies",
    questionKey: "help_faq_6_q",
    answerKey: "help_faq_6_a",
  },
  {
    id: "faq-aml-scoring",
    audience: "agencies",
    questionKey: "help_faq_7_q",
    answerKey: "help_faq_7_a",
  },
  {
    id: "faq-team-roles",
    audience: "agencies",
    questionKey: "help_faq_8_q",
    answerKey: "help_faq_8_a",
  },
];

export function getHelpArticleBySlug(slug: string): HelpArticle | undefined {
  return HELP_ARTICLES.find((a) => a.slug === slug);
}

export function getHelpCategoryById(id: string): HelpCategory | undefined {
  return HELP_CATEGORIES.find((c) => c.id === id);
}
