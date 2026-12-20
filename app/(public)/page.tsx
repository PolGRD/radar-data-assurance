import type { Metadata } from "next";
import Link from "next/link";
import { articlesPublies, dateArticle } from "@/lib/articles";
import { DonneesStructurees } from "@/components/blog/DonneesStructurees";
import { PROFIL_LINKEDIN } from "@/lib/config";
import { formatDate } from "@/lib/format";
import { personneJsonLd } from "@/lib/referencement";
import { getArticlesVitrine } from "@/lib/vitrine";

export const revalidate = 3600;

// Présentation courte, sans angle commercial (ADR 0002). Le parcours est une carte tirée de Notion (/parcours).
const ACCROCHE = "Gouvernance des données, IA et assurance de personnes.";
const PRESENTATION =
  "Consultant en gouvernance des données, je travaille sur la qualité, les référentiels et les règles de gestion qui rendent la donnée fiable. J'écris ici sur ce que l'IA et la réglementation changent pour les données d'un assureur, en prévoyance et en santé.";

export const metadata: Metadata = {
  title: { absolute: "Paul Girardeau" },
  description: ACCROCHE,
  alternates: { canonical: "/" },
  openGraph: { type: "website", title: "Paul Girardeau", description: ACCROCHE, url: "/" },
};

export default async function AccueilPage() {
  const today = new Date().toISOString().slice(0, 10);
  const articles = await getArticlesVitrine();
  const derniers = articlesPublies(articles, today).slice(0, 3);

  return (
    <>
      <DonneesStructurees donnees={personneJsonLd(PROFIL_LINKEDIN)} />
      <section className="mb-14">
        <h1 className="text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.02em] text-prusse dark:text-ink">Paul Girardeau</h1>
        <p className="mt-3 text-xl font-medium text-ink">{ACCROCHE}</p>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-ink-2">{PRESENTATION}</p>
        <p className="mt-5">
          <Link href="/parcours" className="font-medium text-prusse underline underline-offset-4 hover:no-underline dark:text-ink">Mon parcours</Link>
        </p>
      </section>

      <section aria-labelledby="derniers-articles">
        <div className="mb-2 flex items-baseline justify-between gap-4 border-b border-rule pb-2">
          <h2 id="derniers-articles" className="text-xl font-semibold">Derniers articles</h2>
          {derniers.length > 0 && <Link href="/blog" className="text-sm font-medium text-prusse hover:underline dark:text-ink">Tous les articles</Link>}
        </div>
        {derniers.length ? (
          <ul className="divide-y divide-rule">
            {derniers.map((a) => (
              <li key={a.id} className="group relative py-5">
                <p className="text-sm text-ink-3">{formatDate(dateArticle(a))}</p>
                <h3 className="mt-1 text-lg font-semibold leading-snug text-pretty">
                  <Link href={`/blog/${a.adresse}`} className="after:absolute after:inset-0 group-hover:underline focus:outline-none">{a.titre}</Link>
                </h3>
                {a.resume && <p className="mt-1.5 line-clamp-2 leading-relaxed text-ink-2">{a.resume}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-ink-2">Premier article bientôt.</p>
        )}
      </section>
    </>
  );
}
