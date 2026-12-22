import type { Metadata } from "next";
import { ListeArticles } from "@/components/blog/ListeArticles";
import { articlesPublies } from "@/lib/articles";
import { DESCRIPTION_ARTICLES } from "@/lib/positionnement";
import { getArticlesVitrine } from "@/lib/vitrine";
import { TitrePage } from "@/components/vitrine/TitrePage";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Articles",
  description: DESCRIPTION_ARTICLES,
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", title: "Articles", description: DESCRIPTION_ARTICLES, url: "/blog" },
};

export default async function BlogPage() {
  const today = new Date().toISOString().slice(0, 10);
  const publies = articlesPublies(await getArticlesVitrine(), today);

  return (
    <>
      <div className="mb-10">
        <TitrePage>Articles</TitrePage>
        <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-ink-2">{DESCRIPTION_ARTICLES}</p>
      </div>
      <ListeArticles publies={publies} />
    </>
  );
}
