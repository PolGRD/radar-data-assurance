// Géométrie et textes de la carte du parcours (page publique /parcours). Logique pure, testée à part de l'affichage :
// le composant components/vitrine/CarteParcours.tsx ne fait que dessiner ce qui est calculé ici.
import type { ArticleCarte, Carte, MissionCarte, Preuve } from "./parcours";

export const CENTRE = "centre";
export type Ancre = "start" | "end" | "middle";
export type Noeud = {
  id: string;
  type: "centre" | "domaine" | "competence";
  nom: string;
  x: number;
  y: number;
  ancre: Ancre;
  niveau?: number;
  domaine?: string; // pour une compétence : l'id du nœud de son domaine
  rang: number; // ordre d'apparition dans son groupe, de haut en bas
};
export type Lien = { de: string; vers: string };
export type Disposition = { noeuds: Map<string, Noeud>; liens: Lien[]; cadre: { largeur: number; hauteur: number } };
export type Cadrage = { x: number; y: number; echelle: number };

const R_DOMAINE = 125;
const R_MIN = 275;
const DEMI_ARC = 66; // degrés de part et d'autre de l'horizontale : le haut et le bas restent vides
const ECART_MIN = 24; // écart vertical minimal entre deux étiquettes d'un même côté
const ECHELLE_MAX = 2;
export const NIVEAUX = ["", "notions", "opérationnel", "confirmé", "expert"];

const rad = (a: number) => (a * Math.PI) / 180;
// Arrondi au dixième : le serveur et le navigateur ne calculent pas les sinus au dernier chiffre près.
const arrondi = (v: number) => Math.round(v * 10) / 10;
// Sur la carte, la précision entre parenthèses est omise ; le nom complet reste dans le panneau et la liste.
export const court = (nom: string) => nom.replace(/\s*\(.*\)\s*$/, "") || nom;
// Largeur estimée d'une étiquette de compétence (corps 14, IBM Plex Sans).
export const largeurEtiquette = (nom: string) => court(nom).length * 7.4;

// Coupe la liste des domaines en deux groupes de tailles voisines, dans l'ordre : à droite, puis à gauche.
function couper(tailles: number[]): number {
  if (tailles.length < 2) return tailles.length;
  const total = tailles.reduce((a, b) => a + b, 0);
  let meilleur = 1;
  let somme = 0;
  let ecart = Infinity;
  for (let k = 1; k < tailles.length; k++) {
    somme += tailles[k - 1];
    if (Math.abs(somme - total / 2) < ecart) [ecart, meilleur] = [Math.abs(somme - total / 2), k];
  }
  return meilleur;
}

function rayonPour(n: number): number {
  if (n < 2) return R_MIN;
  const pas = (2 * DEMI_ARC) / n;
  return Math.max(R_MIN, ECART_MIN / (Math.sin(rad(DEMI_ARC - pas / 2)) - Math.sin(rad(DEMI_ARC - (3 * pas) / 2))));
}

export function disposer(carte: Carte): Disposition {
  const noeuds = new Map<string, Noeud>([[CENTRE, { id: CENTRE, type: "centre", nom: "Paul Girardeau", x: 0, y: 0, ancre: "middle", rang: 0 }]]);
  const liens: Lien[] = [];
  const k = couper(carte.domaines.map((d) => d.competenceIds.length));
  const cotes = [carte.domaines.slice(0, k), carte.domaines.slice(k)];
  const r = Math.max(...cotes.map((ds) => rayonPour(ds.reduce((a, d) => a + d.competenceIds.length, 0))));
  let rangDomaine = 0;

  cotes.forEach((domaines, c) => {
    const droite = c === 0;
    const n = domaines.reduce((a, d) => a + d.competenceIds.length, 0);
    let i = 0;
    for (const d of domaines) {
      const idDomaine = `domaine:${d.nom}`;
      const angles: number[] = [];
      // Le domaine prend sa place avant ses compétences : c'est l'ordre de lecture et de tabulation.
      noeuds.set(idDomaine, { id: idDomaine, type: "domaine", nom: d.nom, x: 0, y: 0, ancre: "middle", rang: rangDomaine });
      for (const cid of d.competenceIds) {
        const comp = carte.competences.find((x) => x.id === cid);
        if (!comp) continue;
        // Haut vers bas : à droite de -DEMI_ARC à +DEMI_ARC, à gauche de 180 + DEMI_ARC à 180 - DEMI_ARC.
        const t = n < 2 ? 0 : -DEMI_ARC + (2 * DEMI_ARC * (i + 0.5)) / n;
        const a = droite ? t : 180 - t;
        angles.push(a);
        noeuds.set(cid, { id: cid, type: "competence", nom: comp.nom, niveau: comp.niveau, domaine: idDomaine, x: arrondi(r * Math.cos(rad(a))), y: arrondi(r * Math.sin(rad(a))), ancre: droite ? "start" : "end", rang: i });
        liens.push({ de: idDomaine, vers: cid });
        i++;
      }
      const moyen = angles.reduce((s, a) => s + a, 0) / Math.max(1, angles.length);
      noeuds.set(idDomaine, { id: idDomaine, type: "domaine", nom: d.nom, x: arrondi(R_DOMAINE * Math.cos(rad(moyen))), y: arrondi(R_DOMAINE * Math.sin(rad(moyen))), ancre: "middle", rang: rangDomaine++ });
      liens.unshift({ de: CENTRE, vers: idDomaine });
    }
  });
  // Cadre au plus juste des étiquettes, pour que la carte occupe toute la largeur disponible.
  let demiLargeur = 300;
  let demiHauteur = 260;
  for (const n of noeuds.values()) {
    if (n.type === "competence") demiLargeur = Math.max(demiLargeur, Math.abs(n.x) + 14 + largeurEtiquette(n.nom) + 16);
    demiHauteur = Math.max(demiHauteur, Math.abs(n.y) + 36);
  }
  return { noeuds, liens, cadre: { largeur: Math.ceil(2 * demiLargeur), hauteur: Math.ceil(2 * demiHauteur) } };
}

// Domaine à mettre au premier plan pour un choix : le domaine lui-même, ou celui d'une compétence.
// Délais d'entrée à pas décroissants : la vague accélère au lieu d'avancer au métronome.
export const delai = (i: number, n: number, debut: number, duree: number) => Math.round(debut + duree * (1 - (1 - (n < 2 ? 0 : i / (n - 1))) ** 2));

// Délais d'entrée de chaque nœud (ms) : domaines de 100 à 380, compétences de 380 à 640, chacun partant de son parent.
export function delaisEntree(carte: Carte, disposition: Disposition): Map<string, number> {
  const d = new Map<string, number>();
  const domaines = [...disposition.noeuds.values()].filter((n) => n.type === "domaine").sort((a, b) => a.rang - b.rang);
  domaines.forEach((n, i) => d.set(n.id, delai(i, domaines.length, 100, 280)));
  const comps = carte.domaines.flatMap((x) => x.competenceIds).filter((id) => disposition.noeuds.has(id));
  comps.forEach((id, i) => d.set(id, delai(i, comps.length, 380, 260)));
  return d;
}

export function domaineDuChoix(disposition: Disposition, choix: string): string | null {
  const n = disposition.noeuds.get(choix);
  if (n?.type === "domaine") return n.id;
  if (n?.type === "competence") return n.domaine ?? null;
  return null;
}

export function cadrage(carte: Carte, disposition: Disposition, choix: string): Cadrage {
  const idDomaine = domaineDuChoix(disposition, choix);
  if (!idDomaine) return { x: 0, y: 0, echelle: 1 };
  const dom = disposition.noeuds.get(idDomaine)!;
  const ids = carte.domaines.find((d) => `domaine:${d.nom}` === idDomaine)?.competenceIds ?? [];
  const xs = [dom.x - 70, dom.x + 70];
  const ys = [dom.y - 30, dom.y + 14];
  for (const id of ids) {
    const c = disposition.noeuds.get(id);
    if (!c) continue;
    xs.push(c.x, c.x + (c.ancre === "start" ? 1 : -1) * (14 + largeurEtiquette(c.nom)));
    ys.push(c.y - 12, c.y + 12);
  }
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const { largeur, hauteur } = disposition.cadre;
  const echelle = Math.min(ECHELLE_MAX, largeur / (x1 - x0 + 80), hauteur / (y1 - y0 + 80));
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, echelle: Math.max(1, echelle) };
}

// --- Textes du panneau ---------------------------------------------------------------------------------------------

const TYPES_CLIENT: Record<string, [string, string]> = {
  "Grand groupe": ["un grand groupe", "des grands groupes"],
  "Grand groupe international": ["un grand groupe international", "des grands groupes internationaux"],
  ETI: ["une ETI", "des ETI"],
  "Organisme public": ["un organisme public", "des organismes publics"],
};

// « Assurance » devient « assurance », mais « MDM » ou « BI & dataviz » gardent leurs capitales.
const minuscule = (s: string) => (/^\p{Lu}\p{Ll}/u.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
export function enumerer(mots: string[]): string {
  return mots.length < 2 ? (mots[0] ?? "") : `${mots.slice(0, -1).join(", ")} et ${mots[mots.length - 1]}`;
}
const pluriel = (n: number, mot: string, motPluriel = `${mot}s`) => `${n} ${n > 1 ? motPluriel : mot}`;
const accord = (n: number, mot: string) => (n > 1 ? `${mot}s` : mot);

export type Recit = {
  titre: string;
  texte: string;
  liens: string[];
  description: string | null; // texte validé par Paul, pour une compétence
  missions: MissionCarte[];
  articles: ArticleCarte[];
  preuves: Preuve[]; // certifications et formations, pour une compétence
};

// « Assurance · grand groupe · 15 mois » ; le client nommable remplace son type.
export function enteteMission(m: MissionCarte): string {
  const qui = m.client ?? (m.typeClient ? TYPES_CLIENT[m.typeClient]?.[0].replace(/^une? /, "") ?? m.typeClient : null);
  const parties = m.client ? [m.client, m.secteur] : [m.secteur, qui];
  return [...parties, m.duree ? `${m.duree} mois` : null].filter(Boolean).join(" · ");
}

export function recit(carte: Carte, choix: string): Recit {
  const comp = (id: string) => carte.competences.find((c) => c.id === id);
  const terrainsDe = (ids: string[]) => carte.terrains.filter((t) => t.competenceIds.some((id) => ids.includes(id)));
  const surTerrains = (ts: typeof carte.terrains, accordFeminin: number) =>
    ts.length ? ` ${accordFeminin > 1 ? "Exercées" : "Exercée"} sur ${pluriel(ts.length, "terrain")} : ${enumerer(ts.map((t) => minuscule(t.nom)))}.` : "";

  const rien = { description: null, missions: [], articles: [], preuves: [] };
  const terrain = carte.terrains.find((t) => t.id === choix);
  if (terrain) {
    const types = terrain.typesClient.map((t) => TYPES_CLIENT[t]?.[terrain.missions > 1 ? 1 : 0] ?? minuscule(t));
    const domaines = new Set(terrain.competenceIds.map((id) => comp(id)?.domaine));
    const qui = types.length ? ` pour ${enumerer(types)}` : "";
    const quoi = terrain.expertises.length ? `, en ${enumerer(terrain.expertises.map(minuscule))}` : "";
    const n = terrain.competenceIds.length;
    return {
      titre: terrain.nom,
      texte: `${pluriel(terrain.missions, "mission")}${qui}${quoi}. ${pluriel(n, "compétence")} ${accord(n, "mobilisée")} dans ${pluriel(domaines.size, "domaine")}.`,
      liens: terrain.competenceIds,
      ...rien,
      missions: carte.missions.filter((m) => m.secteur === terrain.nom),
    };
  }

  const domaine = carte.domaines.find((d) => `domaine:${d.nom}` === choix);
  if (domaine) {
    const n = domaine.competenceIds.length;
    const experts = domaine.competenceIds.filter((id) => comp(id)?.niveau === 4).length;
    return {
      titre: domaine.nom,
      texte: `${pluriel(n, "compétence")}${experts ? `, dont ${experts} au niveau expert` : ""}.${surTerrains(terrainsDe(domaine.competenceIds), n)}`,
      liens: domaine.competenceIds,
      ...rien,
    };
  }

  const c = comp(choix);
  if (c) {
    const ts = terrainsDe([c.id]);
    return {
      titre: c.nom,
      texte: `${c.domaine}, niveau ${NIVEAUX[c.niveau]}.${surTerrains(ts, 1)}`,
      liens: ts.map((t) => t.id),
      description: c.description,
      missions: carte.missions.filter((m) => m.competenceIds.includes(c.id)),
      articles: carte.articles.filter((a) => a.competenceIds.includes(c.id)),
      preuves: c.preuves,
    };
  }

  const experts = carte.competences.filter((x) => x.niveau === 4).map((x) => x.nom);
  const n = carte.competences.length;
  return {
    titre: "Vue d'ensemble",
    texte:
      `${pluriel(n, "compétence")}, ${accord(n, "répartie")} en ${pluriel(carte.domaines.length, "domaine")}.` +
      (experts.length ? ` Niveau expert : ${enumerer(experts)}.` : "") +
      surTerrains(carte.terrains, n),
    liens: carte.domaines.map((d) => `domaine:${d.nom}`),
    ...rien,
  };
}

// Une phrase pour l'aperçu de la carte sur l'accueil.
export function resumeCarte(carte: Carte): string {
  const n = carte.competences.length;
  const t = carte.terrains.length;
  return `${pluriel(n, "compétence")} en ${pluriel(carte.domaines.length, "domaine")}${t ? `, ${accord(n, "exercée")} sur ${pluriel(t, "terrain")}` : ""}.`;
}
