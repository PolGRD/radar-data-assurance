import { Badge, PilierBadge } from "@/components/Badge";
import { Feuillet } from "@/components/Feuillet";
import { NoteBlocks } from "@/components/NoteBlocks";
import { dateArticle } from "@/lib/articles";
import { sommaire, tempsDeLecture } from "@/lib/lecture";
import type { ArticleBlog, NoteBlock } from "@/lib/types";
import { ProgressionLecture, SommaireLateral, SommaireReplie } from "./SommaireArticle";

// En dessous de trois intertitres, un sommaire n'aide pas à s'orienter.
const SEUIL_SOMMAIRE = 3;

// Article tel que le lit le public ; la page de relecture privée l'affiche à l'identique.
export function CorpsArticle({ article, contenu, messageVide }: { article: ArticleBlog; contenu: NoteBlock[]; messageVide?: string }) {
  const plan = sommaire(contenu);
  const avecSommaire = plan.entrees.length >= SEUIL_SOMMAIRE;
  const minutes = tempsDeLecture(contenu);

  return (
    <>
      {contenu.length > 0 && <ProgressionLecture cible="corps-article" />}

      <header className="space-y-6">
        <div className="flex items-center gap-4">
          <Feuillet date={dateArticle(article)} taille="md" ton="calme" />
          <div className="space-y-1.5">
            {article.piliers.length > 0 && <div className="flex flex-wrap gap-1">{article.piliers.map((p) => <PilierBadge key={p} pilier={p} />)}</div>}
            {contenu.length > 0 && <p className="text-sm text-ink-3">{minutes} min de lecture</p>}
          </div>
        </div>
        <h1 className="text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.025em] text-titre text-balance sm:text-[2.875rem]">{article.titre}</h1>
        {article.resume && (
          <p className="max-w-[60ch] border-b border-rule pb-8 text-[1.1875rem] leading-relaxed text-ink-2 text-pretty sm:text-[1.3125rem]">{article.resume}</p>
        )}
      </header>

      {article.couverture && (
        // Image externe (les fichiers Notion expirent) : pas d'optimisation Next pour ne dépendre d'aucun domaine.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.couverture} alt="" className="max-h-[26rem] w-full rounded-xl object-cover ring-1 ring-rule" />
      )}

      {contenu.length > 0 && (
        <div className={avecSommaire ? "xl:-mr-[17.5rem] xl:grid xl:grid-cols-[minmax(0,1fr)_14rem] xl:gap-14" : undefined}>
          <div id="corps-article" className="min-w-0 space-y-8">
            {avecSommaire && <div className="xl:hidden"><SommaireReplie entrees={plan.entrees} /></div>}
            <NoteBlocks blocks={contenu} variante="lecture" sommaire={plan} />
          </div>
          {avecSommaire && <aside className="hidden xl:block"><SommaireLateral entrees={plan.entrees} /></aside>}
        </div>
      )}
      {!contenu.length && messageVide && <p className="text-ink-2">{messageVide}</p>}

      {article.tags.length > 0 && (
        <footer className="flex flex-wrap items-center gap-1.5 border-t border-rule pt-5 text-sm text-ink-3">
          <span className="mr-1">Thèmes</span>
          {article.tags.map((t) => <Badge key={t}>{t}</Badge>)}
        </footer>
      )}
    </>
  );
}
