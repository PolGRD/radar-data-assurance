import Link from "next/link";
import { PilierBadge } from "@/components/Badge";
import { Feuillet } from "@/components/Feuillet";
import { IconeSuite } from "@/components/Icones";
import { dateArticle, parMois } from "@/lib/articles";
import type { ArticleBlog } from "@/lib/types";

// Liste publique des articles : le plus récent en tête et en grand, les autres rangés par mois.
export function ListeArticles({ publies }: { publies: ArticleBlog[] }) {
  const [une, ...suite] = publies;
  const mois = parMois(suite);
  return une ? (
    <div className="space-y-14">
      {/* Le dernier article, en tête et en grand : c'est la porte d'entrée de la page. */}
      <Link
        href={`/blog/${une.adresse}`}
        className="group block rounded-2xl border border-transparent bg-encadre p-6 transition-colors duration-200 hover:border-rule-2 sm:p-8"
      >
        <Feuillet date={dateArticle(une)} taille="md" ton="calme" />
        <h2 className="mt-5 text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-titre text-balance group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 sm:text-[2.125rem]">
          {une.titre}
        </h2>
        {une.resume && <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-ink-2 text-pretty">{une.resume}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {une.piliers.map((p) => <PilierBadge key={p} pilier={p} />)}
          <span className="ml-auto inline-flex items-center gap-1.5 font-semibold text-marque dark:text-ink">
            Lire l&apos;article
            <IconeSuite className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" />
          </span>
        </div>
      </Link>

      {mois.map(({ cle, libelle, articles }) => (
        <section key={cle} aria-labelledby={`mois-${cle}`}>
          <h2 id={`mois-${cle}`} className="mb-2 flex items-center gap-3 text-xl font-semibold text-titre">
            {libelle.charAt(0).toUpperCase() + libelle.slice(1)}
            <span aria-hidden="true" className="h-px flex-1 bg-rule-2" />
          </h2>
          <ul className="divide-y divide-rule">
            {articles.map((a) => (
              <li key={a.id} className="group relative flex gap-5 py-5">
                <Feuillet date={dateArticle(a)} taille="md" ton="calme" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <h3 className="text-xl font-semibold leading-snug tracking-[-0.01em] text-titre text-pretty">
                    <Link href={`/blog/${a.adresse}`} className="after:absolute after:inset-0 group-hover:underline focus:outline-none">{a.titre}</Link>
                  </h3>
                  {a.resume && <p className="line-clamp-3 leading-relaxed text-ink-2">{a.resume}</p>}
                  {a.piliers.length > 0 && <div className="flex flex-wrap gap-1 pt-1">{a.piliers.map((p) => <PilierBadge key={p} pilier={p} />)}</div>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  ) : (
    <p className="rounded-xl border border-dashed border-rule-2 p-8 text-center text-ink-2">Premier article bientôt.</p>
  );
}
