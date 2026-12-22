import Image from "next/image";
import Link from "next/link";
import { DonneesStructurees } from "@/components/blog/DonneesStructurees";
import { Feuillet } from "@/components/Feuillet";
import { IconeExterne, IconeSuite } from "@/components/Icones";
import { ConstellationMini } from "@/components/vitrine/ConstellationMini";
import { INTERTITRE, TitrePage } from "@/components/vitrine/TitrePage";
import { articlesPublies, dateArticle } from "@/lib/articles";
import { prochaineEcheance, type JalonFrise } from "@/lib/calendrier";
import { enumerer, resumeCarte } from "@/lib/carteParcours";
import { PROFIL_LINKEDIN } from "@/lib/config";
import { compteARebours, formatDate } from "@/lib/format";
import type { Carte } from "@/lib/parcours";
import { ACCROCHE, PRESENTATION } from "@/lib/positionnement";
import { personneJsonLd } from "@/lib/referencement";
import type { ArticleBlog } from "@/lib/types";
import photo from "@/public/paul-girardeau.webp";

// Présentation courte, sans angle commercial (textes dans lib/positionnement.ts), puis les portes d'entrée : les deux questionnaires, la carte du Parcours, la prochaine
// échéance du calendrier réglementaire et les derniers articles. Les données arrivent déjà filtrées (lib/vitrine.ts).
export function Accueil({ today, articles, carte, jalons, diagnostic }: {
  today: string; articles: ArticleBlog[]; carte: Carte | null; jalons: JalonFrise[]; diagnostic: boolean;
}) {
  const derniers = articlesPublies(articles, today).slice(0, 3);
  const echeance = prochaineEcheance(jalons, today);
  const experts = carte?.competences.filter((c) => c.niveau === 4).map((c) => c.nom) ?? [];

  return (
    <>
      <DonneesStructurees donnees={personneJsonLd(PROFIL_LINKEDIN)} />
      <section className="mb-14 grid items-center gap-x-8 gap-y-5 sm:grid-cols-[auto_minmax(0,1fr)]">
        <Image src={photo} alt="Paul Girardeau" width={144} height={144} priority className="h-28 w-28 rounded-2xl object-cover sm:h-36 sm:w-36" />
        <div>
          <TitrePage>Paul Girardeau</TitrePage>
          <p className="mt-2 text-xl font-medium text-ink">{ACCROCHE}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="max-w-[62ch] text-lg leading-relaxed text-ink-2">{PRESENTATION}</p>
          {PROFIL_LINKEDIN && (
            <a href={PROFIL_LINKEDIN} rel="me" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md border border-rule-2 px-4 font-semibold text-prusse transition-colors hover:border-prusse hover:bg-prusse-soft">
              Mon profil LinkedIn <IconeExterne className="h-4 w-4" />
            </a>
          )}
        </div>
      </section>

      <section aria-labelledby="outils" className="mb-14 rounded-xl bg-prusse-soft p-5 sm:p-7">
        <h2 id="outils" className={INTERTITRE}>Par où commencer ?</h2>
        <p className="mt-2 max-w-[58ch] leading-relaxed text-ink-2">
          {diagnostic ? "Deux questionnaires" : "Un questionnaire"} pour les dirigeants : quelques questions, vos premières actions, et le message à envoyer.
        </p>
        <div className={`mt-5 grid gap-x-8 gap-y-6 ${diagnostic ? "sm:grid-cols-2" : ""}`}>
          {diagnostic && <Outil titre="Ce que la loi vous demande" texte="Réglementation data et IA, pour les PME et les ETI." href="/diagnostic" action="Faire le diagnostic" />}
          <Outil titre="Ce que votre IA fait de vos données" texte="Les outils de vos équipes, les données qui sortent, vos fournisseurs." href="/ia-et-donnees" action="Faire le point sur l'IA" />
        </div>
      </section>

      {carte && carte.competences.length > 0 && (
        <section aria-labelledby="apercu-parcours" className="mb-14 grid items-center gap-6 border-t border-rule pt-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 id="apercu-parcours" className={INTERTITRE}>Parcours</h2>
            <p className="mt-2 leading-relaxed text-ink-2">{resumeCarte(carte)}</p>
            {experts.length > 0 && <p className="mt-2 leading-relaxed text-ink-2">Niveau expert : {enumerer(experts)}.</p>}
            <Link href="/parcours" className="mt-3 inline-flex items-center gap-1.5 py-1 font-semibold text-marque hover:underline dark:text-ink">
              Explorer la carte <IconeSuite className="h-4 w-4" />
            </Link>
          </div>
          <Link href="/parcours" tabIndex={-1} aria-hidden="true" className="block">
            <ConstellationMini carte={carte} />
          </Link>
        </section>
      )}

      {echeance?.date && (
        <section aria-labelledby="prochaine-echeance" className="mb-14 border-t border-rule pt-8">
          <h2 id="prochaine-echeance" className={INTERTITRE}>Prochaine échéance réglementaire</h2>
          <div className="mt-4 flex gap-5">
            <Feuillet date={echeance.date} taille="md" ton="avenir" />
            <div className="min-w-0">
              <p className="font-semibold text-vermillon">{compteARebours(today, echeance.date)}</p>
              <p className="mt-1 text-lg font-semibold leading-snug text-pretty">
                <Link href={`/calendrier-reglementaire#${echeance.slug}`} className="hover:underline">{echeance.intitule}</Link>
              </p>
              {echeance.reglementation && <p className="mt-1 text-ink-2">{echeance.reglementation}</p>}
              <Link href="/calendrier-reglementaire" className="mt-2 inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-marque hover:underline dark:text-ink">
                Tout le calendrier <IconeSuite className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="derniers-articles">
        <div className="mb-2 flex items-baseline justify-between gap-4 border-b border-rule pb-2">
          <h2 id="derniers-articles" className={INTERTITRE}>Derniers articles</h2>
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

function Outil({ titre, texte, href, action }: { titre: string; texte: string; href: string; action: string }) {
  return (
    <div className="flex flex-col items-start">
      <h3 className="text-lg font-semibold leading-snug">{titre}</h3>
      <p className="mt-1 mb-4 leading-relaxed text-ink-2">{texte}</p>
      <Link href={href} className="mt-auto inline-flex min-h-11 items-center gap-2 rounded-md bg-prusse px-5 font-semibold text-prusse-ink transition-colors hover:bg-prusse-2">
        {action} <IconeSuite className="h-4 w-4" />
      </Link>
    </div>
  );
}
