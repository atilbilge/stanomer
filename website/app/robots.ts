import { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/app", "/dev-app", "/api", "/agency-panel", "/agency-stats", "/unsubscribe"],
    },
    sitemap: "https://www.stanomer.online/sitemap.xml",
  };
}
