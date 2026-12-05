const LEGACY_GUIDE_SLUGS = [
  "belgrad-kiralik-daire-rehberi",
  "belgrade-apartment-rental-guide",
  "belgrade-apartment-rental-guide-ru",
  "dijital-gocmenlere-ev-kiralama-beli-karton",
  "izdavanje-stana-strancima-beli-karton",
  "izdavanje-stana-strancima-beli-karton-cirilica",
  "novi-sad-mulk-yonetimi-rehberi",
  "novi-sad-property-management-guide",
  "novi-sad-property-management-guide-ru",
  "renting-to-foreigners-digital-nomads-beli-karton",
  "renting-to-foreigners-digital-nomads-beli-karton-ru",
  "serbia-lease-agreement-guide",
  "serbia-lease-agreement-guide-ru",
  "sirbistan-kira-sozlesmesi-rehberi",
  "ugovor-o-zakupu-stana-srbija",
  "ugovor-o-zakupu-stana-srbija-cirilica",
  "upravljanje-nekretninama-novi-sad",
  "upravljanje-nekretninama-novi-sad-cirilica",
  "vodic-za-izdavanje-stanova-beograd",
  "vodic-za-izdavanje-stanova-beograd-cirilica",
];

const nextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/agency-demo",
        destination: "/agency-panel?launch_demo=1",
        statusCode: 301,
      },
      {
        source: "/agency_demo",
        destination: "/agency-panel?launch_demo=1",
        statusCode: 301,
      },
      ...LEGACY_GUIDE_SLUGS.map((slug) => ({
        source: `/${slug}`,
        destination: `/guide/${slug}`,
        statusCode: 301,
      })),
    ];
  },
  async rewrites() {
    return [
      {
        source: "/track/open/:id",
        destination: "/api/track/open/:id",
      },
    ];
  },
};

export default nextConfig;
