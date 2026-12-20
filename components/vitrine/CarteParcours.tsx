"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CENTRE, cadrage, court, delai, delaisEntree, disposer, domaineDuChoix, enteteMission, enumerer, recit, type Noeud } from "@/lib/carteParcours";
import type { Carte } from "@/lib/parcours";

// Constellation du parcours. La géométrie et les textes viennent de lib/carteParcours.ts (testés) ; ce composant
// dessine, anime et gère le choix. Entrée : le centre, puis les domaines qui en partent, puis les compétences qui
// partent de leur domaine, en vague. Choisir un domaine ou une compétence zoome sur le domaine ; choisir un terrain
// trace le chemin du centre vers chaque compétence exercée. Sans animation si le visiteur les a réduites.

const RAYON_COMPETENCE = [0, 3.5, 5, 6.5, 8.5];


type Style = CSSProperties & Record<`--${string}`, string>;

export function CarteParcours({ carte }: { carte: Carte }) {
  const [choisi, setChoisi] = useState(CENTRE);
  const disposition = useMemo(() => disposer(carte), [carte]);
  const { noeuds, liens, cadre } = disposition;
  const terrain = carte.terrains.find((t) => t.id === choisi);
  const domaineZoome = domaineDuChoix(disposition, choisi);
  const vue = cadrage(carte, disposition, choisi);
  const texte = recit(carte, choisi);
  const actif = choisi !== CENTRE;

  useEffect(() => {
    const echap = (e: KeyboardEvent) => { if (e.key === "Escape") setChoisi(CENTRE); };
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, []);

  const delais = useMemo(() => delaisEntree(carte, disposition), [carte, disposition]);

  // Quand le panneau est sous la carte (écrans moyens), un choix le ramène dans l'écran : on fait défiler
  // juste assez pour lire le titre et le début du texte, sans perdre la carte de vue.
  const panneau = useRef<HTMLDivElement>(null);
  const premierRendu = useRef(true);
  useEffect(() => {
    if (premierRendu.current) { premierRendu.current = false; return; }
    const el = panneau.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const manque = r.top + Math.min(r.height, 200) - window.innerHeight + 16;
    if (manque <= 0) return;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: manque, behavior: reduit ? "auto" : "smooth" });
  }, [choisi]);

  // Ce qui reste allumé : le choix et ses voisins ; pour un terrain, ses compétences et leurs domaines.
  const allumes = new Set<string>([choisi]);
  const liensAllumes = new Set<string>();
  if (terrain) {
    for (const cid of terrain.competenceIds) {
      const dom = noeuds.get(cid)?.domaine;
      if (dom) allumes.add(cid).add(dom).add(CENTRE);
    }
  } else if (actif) {
    const dom = domaineZoome!;
    allumes.add(dom).add(CENTRE);
    liensAllumes.add(`${CENTRE}>${dom}`);
    for (const l of liens) {
      if (l.de === dom && (choisi === dom || l.vers === choisi)) {
        allumes.add(l.vers);
        liensAllumes.add(`${l.de}>${l.vers}`);
      }
    }
  }

  const basculer = (id: string) => setChoisi(id === choisi ? CENTRE : id);
  const nom = (id: string) => noeuds.get(id)?.nom ?? carte.terrains.find((t) => t.id === id)?.nom ?? "";
  const clavier = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); basculer(id); }
  };

  // Tracés d'un terrain : centre, domaine, compétence. La clé inclut le terrain pour rejouer le tracé à chaque choix.
  const traces = terrain
    ? terrain.competenceIds.flatMap((cid, i) => {
        const c = noeuds.get(cid);
        const dom = c?.domaine ? noeuds.get(c.domaine) : undefined;
        if (!c || !dom) return [];
        return [{ id: `${terrain.id}>${cid}`, d: `M0 0L${dom.x} ${dom.y}L${c.x} ${c.y}`, delai: delai(i, terrain.competenceIds.length, 0, 240) }];
      })
    : [];

  const vb = `${-cadre.largeur / 2} ${-cadre.hauteur / 2} ${cadre.largeur} ${cadre.hauteur}`;
  const zoom: CSSProperties = { transform: `translate(${-vue.x * vue.echelle}px, ${-vue.y * vue.echelle}px) scale(${vue.echelle})` };

  const dessinerNoeud = (n: Noeud) => {
    const parent = n.type === "competence" && n.domaine ? noeuds.get(n.domaine)! : noeuds.get(CENTRE)!;
    const d = delais.get(n.id) ?? 0;
    const entree: Style = { "--dx": `${(parent.x - n.x).toFixed(1)}px`, "--dy": `${(parent.y - n.y).toFixed(1)}px`, "--d": `${d}ms` };
    const tabulable = n.type !== "competence" || n.domaine === domaineZoome;
    return (
      <g
        key={n.id}
        transform={`translate(${n.x} ${n.y})`}
        role="button"
        tabIndex={tabulable ? 0 : -1}
        aria-label={n.type === "centre" ? "Vue d'ensemble" : n.nom}
        aria-pressed={n.id === choisi}
        onClick={() => basculer(n.id)}
        onKeyDown={clavier(n.id)}
        className={`carte-noeud carte-${n.type} ${actif && !allumes.has(n.id) ? "carte-eteint" : ""}`}
      >
        <g className="carte-apparait" style={entree}>
          {n.type === "centre" && (
            <>
              <circle r={44} className="carte-anneau" />
              <circle r={34} className="carte-centre-fond" />
              <text y={6} textAnchor="middle" fontSize={17} fontWeight={600} className="carte-monogramme">PG</text>
            </>
          )}
          {n.type === "domaine" && (
            <>
              <circle r={22} className="carte-anneau" />
              <circle r={12} className="carte-plein" />
            </>
          )}
          {n.type === "competence" && (
            <>
              <circle r={14} className="carte-anneau" />
              <circle r={RAYON_COMPETENCE[n.niveau ?? 1]} className={n.niveau === 4 ? "carte-plein" : "carte-point"} />
            </>
          )}
        </g>
        {n.type === "domaine" && (
          <text
            x={n.id === domaineZoome ? 0 : n.x > 0 ? 20 : -20}
            y={n.id === domaineZoome ? -24 : 5}
            textAnchor={n.id === domaineZoome ? "middle" : n.x > 0 ? "start" : "end"}
            fontSize={15}
            fontWeight={600}
            className="carte-texte carte-etiquette"
            style={{ "--d": "620ms" } as Style}
          >
            {n.nom}
          </text>
        )}
        {n.type === "competence" && (
          <text
            x={n.ancre === "start" ? 14 : -14}
            y={4.5}
            textAnchor={n.ancre}
            fontSize={14}
            className="carte-texte carte-etiquette carte-etiquette-competence"
            style={{ "--d": "720ms" } as Style}
          >
            {court(n.nom)}
          </text>
        )}
      </g>
    );
  };

  return (
    // Grand écran : le panneau se place à droite de la carte, pour lire le texte sans quitter la pastille des yeux.
    <div className="relative left-1/2 w-[min(68rem,calc(100vw-2rem))] -translate-x-1/2 min-[90rem]:grid min-[90rem]:w-[min(96rem,calc(100vw-4rem))] min-[90rem]:grid-cols-[minmax(0,1fr)_22rem] min-[90rem]:items-start min-[90rem]:gap-10">
      <div>
      {carte.terrains.length > 0 && (
        <div className="mx-auto flex max-w-[46rem] flex-wrap items-center gap-2 min-[90rem]:mx-0">
          <span className="mr-1 text-sm text-ink-3">Terrains</span>
          {carte.terrains.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === choisi}
              onClick={() => basculer(t.id)}
              className={`min-h-10 rounded-md border border-prusse px-3 py-1.5 text-sm font-medium transition-colors ${
                t.id === choisi ? "bg-prusse text-prusse-ink" : "bg-prusse-soft text-ink hover:bg-sheet"
              }`}
            >
              {t.nom}
            </button>
          ))}
        </div>
      )}

      <svg
        viewBox={vb}
        role="group"
        aria-label="Carte du parcours : domaines et compétences"
        className={`carte mt-4 h-auto w-full ${domaineZoome ? "carte-zoomee" : ""}`}
      >
        <g className="carte-zoom" style={zoom}>
          {liens.map((l) => {
            const a = noeuds.get(l.de)!;
            const b = noeuds.get(l.vers)!;
            const cle = `${l.de}>${l.vers}`;
            const d = Math.max(0, (delais.get(l.vers) ?? 0) - 40);
            return (
              <path
                key={cle}
                d={`M${a.x} ${a.y}L${b.x} ${b.y}`}
                pathLength={1}
                style={{ "--d": `${d}ms` } as Style}
                className={`carte-lien ${liensAllumes.has(cle) ? "carte-allume" : actif ? "carte-eteint" : ""}`}
              />
            );
          })}
          {traces.map((t) => (
            <path key={t.id} d={t.d} pathLength={1} style={{ "--d": `${t.delai}ms` } as Style} className="carte-trace" />
          ))}
          {[...noeuds.values()].map(dessinerNoeud)}
        </g>
      </svg>
      </div>

      <div className="mx-auto mt-4 grid max-w-[46rem] gap-x-8 gap-y-4 border-t border-rule pt-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] min-[90rem]:sticky min-[90rem]:top-6 min-[90rem]:mx-0 min-[90rem]:mt-14 min-[90rem]:grid-cols-1 min-[90rem]:border-t-0 min-[90rem]:border-l min-[90rem]:pt-0 min-[90rem]:pl-8">
        <div aria-live="polite" ref={panneau}>
          <h2 className="text-xl font-semibold text-prusse dark:text-ink">{texte.titre}</h2>
          {texte.description && <p className="mt-2 leading-relaxed text-ink">{texte.description}</p>}
          <p className={texte.description ? "mt-2 text-sm text-ink-3" : "mt-2 text-ink-2"}>{texte.texte}</p>
          {actif ? (
            <button type="button" onClick={() => setChoisi(CENTRE)} className="mt-3 py-2 text-sm font-medium text-prusse underline underline-offset-4 dark:text-ink">
              Revenir à la vue d&apos;ensemble
            </button>
          ) : (
            <p className="mt-2 text-sm text-ink-3">Touchez un domaine, une compétence ou un terrain. Plus le point est gros, plus le niveau est élevé.</p>
          )}
        </div>
        {texte.liens.length > 0 && (
          <div className="flex flex-wrap content-start gap-1.5">
            {texte.liens.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setChoisi(id)}
                className="min-h-10 rounded-full border border-rule px-3 py-1.5 text-left text-sm hover:border-prusse"
              >
                {nom(id)}
              </button>
            ))}
          </div>
        )}

        {texte.missions.length > 0 && (
          <section aria-label={`Missions : ${texte.titre}`} className="md:col-span-2 min-[90rem]:col-span-1">
            <h3 className="text-sm font-semibold text-ink-3">{texte.missions.length > 1 ? `${texte.missions.length} missions` : "Une mission"}</h3>
            <ul className="mt-1 divide-y divide-rule">
              {texte.missions.map((m) => (
                <li key={m.id} className="py-3">
                  <p className="text-sm font-medium text-prusse dark:text-ink">{enteteMission(m)}</p>
                  <p className="mt-1 max-w-[70ch] leading-relaxed text-ink-2">{m.resume}</p>
                  {m.competenceIds.length > 0 && (
                    <p className="mt-1 text-sm text-ink-3">Compétences : {enumerer(m.competenceIds.map(nom))}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {texte.preuves.length > 0 && (
          <section aria-label={`Certifications et formations : ${texte.titre}`} className="md:col-span-2 min-[90rem]:col-span-1">
            <h3 className="text-sm font-semibold text-ink-3">Certifications et formations</h3>
            <ul className="mt-1 space-y-1.5">
              {texte.preuves.map((p) => (
                <li key={p.libelle} className="text-ink-2">
                  {p.libelle}
                  {p.lien && (
                    <>
                      {" · "}
                      <a href={p.lien} rel="noopener noreferrer" className="inline-block py-1 font-medium text-prusse underline underline-offset-4 dark:text-ink">
                        Voir le badge
                      </a>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {texte.articles.length > 0 && (
          <section aria-label={`Articles : ${texte.titre}`} className="md:col-span-2 min-[90rem]:col-span-1">
            <h3 className="text-sm font-semibold text-ink-3">À lire sur le blog</h3>
            <ul className="mt-1 space-y-1">
              {texte.articles.map((a) => (
                <li key={a.adresse}>
                  <Link href={`/blog/${a.adresse}`} className="inline-block py-1.5 font-medium text-prusse underline underline-offset-4 dark:text-ink">
                    {a.titre}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
