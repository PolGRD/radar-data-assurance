"use client";

import { useState } from "react";
import type { Carte } from "@/lib/parcours";

// Constellation du parcours : le centre, les domaines, puis les compétences en rayons (plus proches et plus grosses
// si mieux maîtrisées). Chaque domaine occupe un secteur proportionnel à son nombre de compétences. Les terrains sont
// des boutons au-dessus de la carte : en choisir un allume les compétences qui y ont été exercées.
type Noeud = { id: string; type: "centre" | "domaine" | "competence"; nom: string; x: number; y: number; angle: number; niveau?: number };
type Lien = { de: string; vers: string };

const R_DOMAINE = 110;
const R_COMPETENCE: Record<number, number> = { 4: 185, 3: 210, 2: 235, 1: 260 };
const NIVEAUX = ["", "Notions", "Opérationnel", "Confirmé", "Expert"];
const CENTRE = "centre";

const rad = (a: number) => (a * Math.PI) / 180;
const point = (r: number, a: number) => ({ x: r * Math.cos(rad(a)), y: r * Math.sin(rad(a)), angle: a });
// Sur la carte, la précision entre parenthèses est omise ; le nom complet reste dans le panneau et la liste.
const court = (nom: string) => nom.replace(/\s*\(.*\)\s*$/, "") || nom;

function disposer(carte: Carte): { noeuds: Map<string, Noeud>; liens: Lien[] } {
  const noeuds = new Map<string, Noeud>([[CENTRE, { id: CENTRE, type: "centre", nom: "Paul Girardeau", x: 0, y: 0, angle: 0 }]]);
  const liens: Lien[] = [];
  const total = Math.max(1, carte.competences.length);
  let debut = -90;
  for (const d of carte.domaines) {
    const secteur = (360 * d.competenceIds.length) / total;
    const id = `domaine:${d.nom}`;
    noeuds.set(id, { id, type: "domaine", nom: d.nom, ...point(R_DOMAINE, debut + secteur / 2) });
    liens.push({ de: CENTRE, vers: id });
    d.competenceIds.forEach((cid, j) => {
      const c = carte.competences.find((x) => x.id === cid)!;
      const a = debut + (secteur * (j + 0.5)) / d.competenceIds.length;
      noeuds.set(cid, { id: cid, type: "competence", nom: c.nom, niveau: c.niveau, ...point(R_COMPETENCE[c.niveau] ?? 260, a) });
      liens.push({ de: id, vers: cid });
    });
    debut += secteur;
  }
  return { noeuds, liens };
}

// Étiquette d'une compétence, dans l'axe de son rayon et toujours lisible de gauche à droite.
function EtiquetteRadiale({ n }: { n: Noeud }) {
  const aGauche = Math.cos(rad(n.angle)) < 0;
  const ecart = 8 + (n.niveau ?? 1) * 2;
  return (
    <text
      transform={`rotate(${aGauche ? n.angle + 180 : n.angle})`}
      x={aGauche ? -ecart : ecart}
      y={4.5}
      textAnchor={aGauche ? "end" : "start"}
      fontSize={14}
      className="carte-texte"
    >
      {court(n.nom)}
    </text>
  );
}

// Étiquette d'un domaine, posée du côté extérieur du nœud pour ne pas chevaucher ses voisins.
function EtiquetteDomaine({ n }: { n: Noeud }) {
  const c = Math.cos(rad(n.angle));
  const ancre = c > 0.4 ? "start" : c < -0.4 ? "end" : "middle";
  const x = ancre === "start" ? 19 : ancre === "end" ? -19 : 0;
  const y = ancre !== "middle" ? 5 : n.y < 0 ? -21 : 32;
  return <text x={x} y={y} textAnchor={ancre} fontSize={15} fontWeight={600} className="carte-texte">{n.nom}</text>;
}

function PucesLiens({ ids, nom, choisir }: { ids: string[]; nom: (id: string) => string; choisir: (id: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id) => (
        <button key={id} type="button" onClick={() => choisir(id)} className="min-h-9 rounded-full border border-rule px-3 py-1 text-sm hover:border-prusse">
          {nom(id)}
        </button>
      ))}
    </div>
  );
}

function Libelle({ children }: { children: React.ReactNode }) {
  return <p className="mb-1 text-sm text-ink-3">{children}</p>;
}

export function CarteParcours({ carte }: { carte: Carte }) {
  const [choisi, setChoisi] = useState(CENTRE);
  const { noeuds, liens } = disposer(carte);
  const terrain = carte.terrains.find((t) => t.id === choisi);
  const domaineDe = (cid: string) => `domaine:${carte.competences.find((c) => c.id === cid)?.domaine}`;

  // Ce qui reste allumé : le choix et ses voisins directs ; pour un terrain, ses compétences et leurs domaines.
  const allumes = new Set<string>([choisi]);
  const liensAllumes = new Set<string>();
  if (terrain) {
    for (const cid of terrain.competenceIds) {
      allumes.add(cid).add(domaineDe(cid));
      liensAllumes.add(`${domaineDe(cid)}>${cid}`);
    }
  } else {
    for (const l of liens) {
      if (l.de === choisi || l.vers === choisi) {
        allumes.add(l.de).add(l.vers);
        liensAllumes.add(`${l.de}>${l.vers}`);
      }
    }
  }
  const actif = choisi !== CENTRE;
  const nom = (id: string) => noeuds.get(id)?.nom ?? carte.terrains.find((t) => t.id === id)?.nom ?? "";
  const puces = (ids: string[]) => <PucesLiens ids={ids} nom={nom} choisir={setChoisi} />;
  const basculer = (id: string) => setChoisi(id === choisi ? CENTRE : id);

  let detail: React.ReactNode;
  const n = noeuds.get(choisi);
  if (terrain) {
    detail = (
      <>
        <Libelle>Terrain</Libelle>
        <h2 className="mb-2 text-xl font-semibold">{terrain.nom}</h2>
        <p className="mb-3 text-ink-2">
          {terrain.missions} mission{terrain.missions > 1 ? "s" : ""}
          {terrain.typesClient.length > 0 && <> ({terrain.typesClient.join(", ").toLowerCase()})</>}
          {terrain.expertises.length > 0 && <> : {terrain.expertises.join(", ").toLowerCase()}</>}.
        </p>
        <Libelle>Compétences mobilisées</Libelle>
        {puces(terrain.competenceIds)}
      </>
    );
  } else if (n?.type === "domaine") {
    const d = carte.domaines.find((x) => `domaine:${x.nom}` === n.id)!;
    detail = (<><Libelle>Domaine</Libelle><h2 className="mb-3 text-xl font-semibold">{d.nom}</h2>{puces(d.competenceIds)}</>);
  } else if (n?.type === "competence") {
    const c = carte.competences.find((x) => x.id === n.id)!;
    const terrains = carte.terrains.filter((t) => t.competenceIds.includes(c.id));
    detail = (
      <>
        <Libelle>Compétence · {c.domaine}</Libelle>
        <h2 className="mb-2 text-xl font-semibold">{c.nom}</h2>
        <p className="mb-3 text-sm text-ink-2">Niveau : {NIVEAUX[c.niveau]}</p>
        {terrains.length > 0 && (<><Libelle>Exercée en</Libelle>{puces(terrains.map((t) => t.id))}</>)}
      </>
    );
  } else {
    detail = (
      <>
        <Libelle>Point de départ</Libelle>
        <h2 className="mb-2 text-xl font-semibold">Mes domaines</h2>
        <p className="mb-3">Touchez un domaine, une compétence ou un terrain pour voir ce qui s&apos;y rattache.</p>
        {puces(carte.domaines.map((d) => `domaine:${d.nom}`))}
      </>
    );
  }

  return (
    <div className="grid gap-8 xl:-mx-40 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
      <div>
        {carte.terrains.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-3">Terrains</span>
            {carte.terrains.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={t.id === choisi}
                onClick={() => basculer(t.id)}
                className={`min-h-9 rounded-md border px-3 py-1 text-sm font-medium transition-colors ${
                  t.id === choisi ? "border-prusse bg-prusse text-prusse-ink" : "border-prusse bg-prusse-soft text-ink hover:bg-sheet"
                }`}
              >
                {t.nom}
              </button>
            ))}
          </div>
        )}
        <svg viewBox="-470 -420 940 840" role="group" aria-label="Carte du parcours : domaines et compétences" className={`carte mx-auto h-auto max-h-[85vh] w-full ${actif ? "carte-active" : ""}`}>
          {liens.map((l) => (
            <line
              key={`${l.de}>${l.vers}`}
              x1={noeuds.get(l.de)!.x} y1={noeuds.get(l.de)!.y} x2={noeuds.get(l.vers)!.x} y2={noeuds.get(l.vers)!.y}
              className={`carte-lien ${actif && liensAllumes.has(`${l.de}>${l.vers}`) ? "carte-allume" : ""}`}
            />
          ))}
          {[...noeuds.values()].map((x) => (
            <g
              key={x.id}
              transform={`translate(${x.x} ${x.y})`}
              role="button"
              tabIndex={0}
              aria-label={x.nom}
              aria-pressed={x.id === choisi}
              onClick={() => basculer(x.id)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); basculer(x.id); } }}
              className={`carte-noeud ${allumes.has(x.id) ? "carte-allume" : ""}`}
            >
              {x.type === "centre" && (<><circle r={34} className="fill-prusse" /><circle r={40} className="carte-anneau" /><text y={6} textAnchor="middle" fontSize={17} fontWeight={600} className="fill-white">PG</text></>)}
              {x.type === "domaine" && (
                <>
                  <circle r={13} className="fill-prusse" />
                  <circle r={19} className="carte-anneau" />
                  <EtiquetteDomaine n={x} />
                </>
              )}
              {x.type === "competence" && (
                <>
                  <circle r={3 + (x.niveau ?? 1) * 2} className="carte-competence" />
                  <circle r={8 + (x.niveau ?? 1) * 2} className="carte-anneau" />
                  <EtiquetteRadiale n={x} />
                </>
              )}
            </g>
          ))}
        </svg>
      </div>
      <aside aria-live="polite" className="border-t-[3px] border-prusse pt-4 xl:sticky xl:top-4">
        {detail}
        {actif && (
          <button type="button" onClick={() => setChoisi(CENTRE)} className="mt-4 py-2 text-sm font-medium text-prusse underline dark:text-ink">
            Revenir au centre
          </button>
        )}
      </aside>
    </div>
  );
}
