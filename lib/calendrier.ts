import type { Echeance, ImpactData, Regle, VeilleItem } from "./types";

// Modèle de la frise : chaque échéance embarque ses impacts, et chaque impact ses règles.
export type RegleLiee = Pick<Regle, "id" | "regle" | "controle" | "nature" | "criticite" | "domaine" | "referenceJuridique">;
export type ImpactLie = Omit<ImpactData, "regleIds"> & { regles: RegleLiee[] };
export type JalonFrise = Echeance & {
  impacts: ImpactLie[];
  veille: { id: string; titre: string }[];
};

// Les relations sont bidirectionnelles : on accepte un lien quel que soit le côté où il a été saisi,
// d'où la réunion des identifiants portés par l'objet et des impacts qui pointent vers lui.
export function lierImpacts(ids: Iterable<string>, impacts: ImpactData[], regles: Regle[]): ImpactLie[] {
  const reglesParId = new Map(regles.map((r) => [r.id, r]));
  const impactsParId = new Map(impacts.map((i) => [i.id, i]));
  return [...new Set(ids)]
    .map((id) => impactsParId.get(id))
    .filter((i): i is ImpactData => Boolean(i))
    .map(({ regleIds, ...i }) => ({
      ...i,
      regles: regleIds
        .map((id) => reglesParId.get(id))
        .filter((r): r is Regle => Boolean(r))
        .map(({ id, regle, controle, nature, criticite, domaine, referenceJuridique }) => ({
          id, regle, controle, nature, criticite, domaine, referenceJuridique,
        })),
    }));
}

export function impactsDeVeille(item: Pick<VeilleItem, "id" | "impactIds">, impacts: ImpactData[], regles: Regle[]): ImpactLie[] {
  const ids = [...item.impactIds, ...impacts.filter((i) => i.veilleIds.includes(item.id)).map((i) => i.id)];
  return lierImpacts(ids, impacts, regles);
}

export function construireFrise(
  echeances: Echeance[],
  impacts: ImpactData[],
  regles: Regle[],
  veille: VeilleItem[],
): JalonFrise[] {
  const veilleParId = new Map(veille.map((v) => [v.id, v]));

  return echeances
    .filter((e) => e.date)
    .map((e) => ({
      ...e,
      impacts: lierImpacts([...e.impactIds, ...impacts.filter((i) => i.echeanceIds.includes(e.id)).map((i) => i.id)], impacts, regles),
      // Seuls les éléments de veille visibles sur le site (Retenu ou Lu) sont affichés.
      veille: e.veilleIds.map((id) => veilleParId.get(id)).filter((v): v is VeilleItem => Boolean(v)).map((v) => ({ id: v.id, titre: v.titre })),
    }))
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
}

// Frise de la vitrine (ADR 0005) : liste blanche champ par champ, pour qu'un champ ajouté plus tard
// côté Notion ne devienne jamais public par accident. Ni règles de gestion, ni veille, ni impact non validé.
const LIBELLE_PUBLIC: Record<string, string> = { "À vérifier": "Date estimée" };

export function construireFrisePublique(echeances: Echeance[], impacts: ImpactData[]): JalonFrise[] {
  const valides = impacts.filter((i) => i.statut === "Validé");
  return construireFrise(echeances, valides, [], []).map((j) => ({
    id: j.id,
    slug: j.slug,
    intitule: j.intitule,
    date: j.date,
    dateInitiale: j.dateInitiale,
    reglementation: j.reglementation,
    statut: j.statut ? (LIBELLE_PUBLIC[j.statut] ?? j.statut) : null,
    piliers: j.piliers,
    sourceOfficielle: j.sourceOfficielle,
    impactAssurance: j.impactAssurance,
    acteurs: j.acteurs,
    // Texte rédigé dans Notion, publié seulement une fois coché « Impact entreprises validé ».
    impactEntreprises: j.impactEntreprisesValide ? j.impactEntreprises : "",
    impactEntreprisesValide: j.impactEntreprisesValide,
    impactIds: [],
    veilleIds: [],
    veille: [],
    impacts: j.impacts.map((i) => ({
      id: i.id,
      intitule: i.intitule,
      description: i.description,
      domaines: i.domaines,
      fonctions: i.fonctions,
      branches: i.branches,
      types: i.types,
      effort: i.effort,
      acteurs: i.acteurs,
      outils: i.outils,
      quiEstConcerne: i.quiEstConcerne,
      aFaire: i.aFaire,
      aDemander: i.aDemander,
      risque: i.risque,
      declencheurs: i.declencheurs,
      nature: i.nature,
      ordre: i.ordre,
      statut: null,
      echeanceIds: [],
      veilleIds: [],
      regles: [],
    })),
  }));
}

// Échéance mise en avant sur l'accueil de la vitrine : la plus proche à venir, le jour même compris.
export function prochaineEcheance<T extends Pick<Echeance, "date">>(jalons: T[], today: string): T | null {
  return jalons.filter((j) => j.date && j.date.slice(0, 10) >= today).sort((a, b) => a.date!.localeCompare(b.date!))[0] ?? null;
}

// Acteurs concernés, du plus grand au plus petit : l'ordre du filtre « Vous êtes ».
const ORDRE_ACTEURS = ["Assureurs", "Banques", "Grandes entreprises", "ETI", "PME", "TPE"];

export function acteursPresents(jalons: Pick<Echeance, "acteurs">[]): string[] {
  const presents = new Set(jalons.flatMap((j) => j.acteurs));
  const rang = (a: string) => (ORDRE_ACTEURS.includes(a) ? ORDRE_ACTEURS.indexOf(a) : ORDRE_ACTEURS.length);
  return [...presents].sort((a, b) => rang(a) - rang(b) || a.localeCompare(b));
}

export type FiltresFrise = { reglementations: string[]; piliers: string[]; acteurs: string[] };

// Chaque famille de filtres retient une échéance qui porte l'une des valeurs choisies ; les familles se cumulent.
export function filtrerFrise<J extends Pick<Echeance, "reglementation" | "piliers" | "acteurs">>(jalons: J[], f: FiltresFrise): J[] {
  return jalons.filter(
    (j) =>
      (!f.reglementations.length || f.reglementations.includes(j.reglementation ?? "")) &&
      (!f.piliers.length || j.piliers.some((p) => f.piliers.includes(p))) &&
      (!f.acteurs.length || j.acteurs.some((a) => f.acteurs.includes(a))),
  );
}

// Une action par ligne dans Notion : on retire puces, numéros et lignes vides.
export function lireLignes(texte: string): string[] {
  return texte
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);
}

export const ENTREPRISES = ["Grandes entreprises", "ETI", "PME", "TPE"];

// Fiches pratiques pour les entreprises, filtrées par le profil « Vous êtes », et impacts chez l'assureur.
// Un impact sans acteur renseigné date d'avant l'ouverture aux entreprises : il reste côté assureur.
export function repartirImpacts<I extends Pick<ImpactData, "acteurs">>(impacts: I[], profil: string[]) {
  return {
    entreprises: impacts.filter(
      (i) => i.acteurs.some((a) => ENTREPRISES.includes(a)) && (!profil.length || i.acteurs.some((a) => profil.includes(a))),
    ),
    assureurs: impacts.filter((i) => !i.acteurs.length || i.acteurs.includes("Assureurs")),
  };
}

// Choix « Vous êtes » de la vitrine : un seul profil à la fois, les tailles d'entreprise d'abord.
// Tailles indicatives, selon les catégories d'entreprises de l'Insee (effectif salarié).
export const PROFILS: Record<string, { libelle: string; taille?: string }> = {
  "Grandes entreprises": { libelle: "Une grande entreprise", taille: "5 000 salariés et plus" },
  ETI: { libelle: "Une ETI", taille: "250 à 4 999 salariés" },
  PME: { libelle: "Une PME", taille: "10 à 249 salariés" },
  TPE: { libelle: "Une TPE", taille: "Moins de 10 salariés" },
  Assureurs: { libelle: "Un assureur" },
  Banques: { libelle: "Une banque" },
};

export function choisirProfil(actuel: string[], valeur: string): string[] {
  return actuel.includes(valeur) ? [] : [valeur];
}

export function phraseProfil(profil: string, nombre: number): string {
  const qui = PROFILS[profil]?.libelle ?? profil;
  const cible = qui.charAt(0).toLowerCase() + qui.slice(1);
  if (nombre === 0) return `Aucune échéance ne concerne ${cible} pour ces filtres.`;
  return nombre === 1 ? `1 échéance concerne ${cible}.` : `${nombre} échéances concernent ${cible}.`;
}
