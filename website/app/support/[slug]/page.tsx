import type { Metadata } from "next";
import React from "react";
import { HELP_ARTICLES, getHelpArticleBySlug } from "../../../lib/helpCenterData";
import localesSrLat from "../../../lib/locales/sr_lat.json";
import { HelpArticleView } from "./HelpArticleView";

const SITE_URL = "https://www.stanomer.online";
const srDict = localesSrLat as Record<string, string>;

export function generateStaticParams() {
  return HELP_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getHelpArticleBySlug(slug);
  if (!article) {
    return {
      title: "Uputstvo nije pronađeno | Stanomer",
      robots: { index: false, follow: true },
    };
  }
  const title = srDict[article.titleKey] || "Stanomer Podrška";
  const description = srDict[article.summaryKey] || "";
  return {
    title: `${title} | Stanomer`,
    description,
    alternates: {
      canonical: `/support/${slug}`,
    },
    openGraph: {
      type: "article",
      url: `${SITE_URL}/support/${slug}`,
      siteName: "Stanomer",
      locale: "sr_RS",
      title,
      description,
    },
  };
}

export default async function HelpArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <HelpArticleView slug={slug} />;
}
