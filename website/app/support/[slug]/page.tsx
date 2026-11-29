import React from "react";
import { HELP_ARTICLES } from "../../../lib/helpCenterData";
import { HelpArticleView } from "./HelpArticleView";

export function generateStaticParams() {
  return HELP_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export default async function HelpArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <HelpArticleView slug={slug} />;
}
