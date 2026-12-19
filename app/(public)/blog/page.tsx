import type { Metadata } from "next";
import { ListeArticles } from "@/components/blog/ListeArticles";
import { articlesPublies } from "@/lib/articles";
import { getArticlesVitrine } from "@/lib/vitrine";

export const revalidate = 3600;

const DESCRIPTION = "Data gouvernance, IA et assurance de personnes : ce que je retiens de ma veille, et ce que cela change pour les données d'un assureur.";

export const metadata: Metadata = {
  title: "Articles",
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", title: "Articles", description: DESCRIPTION, url: "/blog" },
};

export default async function BlogPage() {
  const today = new Date().toISOString().slice(0, 10);
  const publies = articlesPublies(await getArticlesVitrine(), today);

  return (
    <>
      <div className="mb-10">
        <h1 className="text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.025em] text-titre sm:text-[2.875rem]">Articles</h1>
        <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-ink-2">{DESCRIPTION}</p>
      </div>
      <ListeArticles publies={publies} />
    </>
  );
}
