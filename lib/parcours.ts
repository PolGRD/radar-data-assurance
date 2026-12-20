// Carte du parcours (page publique /parcours), tirée du second cerveau Notion : bases Compétences et Références de mission.
// Liste blanche (ADR 0004) : seuls les champs lus ici peuvent sortir. Titres de mission, périodes, cadre, rôle,
// pitch, résultats, livrables, commentaires et mots-clés ne sont jamais lus, car ils peuvent nommer
// un employeur ou un client. Les textes rédigés pour le public (résumé de mission, description de compétence)
// ne sortent que cochés « validé » ; un client n'est nommé que sous double verrou (ADR 0008).
import type { PageObjectResponse } from "@notionhq/client";

export type Preuve = { libelle: string; lien: string | null };
export type CompetencePublique = { id: string; nom: string; domaine: string; niveau: number; description: string | null; preuves: Preuve[] };
export type MissionPublique = {
  id: string;
  secteur: string;
  typeClient: string | null;
  duree: number | null;
  expertises: string[];
  competenceIds: string[];
  resume: string | null;
  client: string | null;
};
// Mission affichée dans le panneau de la carte : seulement celles dont le résumé est validé.
export type MissionCarte = Omit<MissionPublique, "expertises"> & { resume: string };
export type ArticleCarte = { titre: string; adresse: string; competenceIds: string[] };
export type Domaine = { nom: string; competenceIds: string[] };
export type Terrain = { id: string; nom: string; missions: number; typesClient: string[]; expertises: string[]; competenceIds: string[] };
export type Carte = {
  domaines: Domaine[];
  competences: CompetencePublique[];
  terrains: Terrain[];
  missions: MissionCarte[];
  articles: ArticleCarte[];
};

const MISES_EN_AVANT = ["Cœur d'offre", "Complémentaire"];
const NIVEAUX = ["Notions", "Opérationnel", "Confirmé", "Expert"];
// Ordre d'affichage des domaines autour du centre ; une catégorie inconnue se range à la fin.
const ORDRE_DOMAINES = ["Expertise data", "Réglementation", "Secteur & métier", "Méthode", "Outil", "Langage", "Soft skill", "Gestion & finance", "Langue"];

type Props = PageObjectResponse["properties"];

function titre(props: Props, nom: string): string {
  const p = props[nom];
  return p?.type === "title" ? p.title.map((r) => r.plain_text).join("").trim() : "";
}

function choix(props: Props, nom: string): string | null {
  const p = props[nom];
  return p?.type === "select" ? (p.select?.name ?? null) : null;
}

function choixMultiple(props: Props, nom: string): string[] {
  const p = props[nom];
  return p?.type === "multi_select" ? p.multi_select.map((o) => o.name) : [];
}

function texte(props: Props, nom: string): string {
  const p = props[nom];
  return p?.type === "rich_text" ? p.rich_text.map((r) => r.plain_text).join("").trim() : "";
}

function nombre(props: Props, nom: string): number | null {
  const p = props[nom];
  return p?.type === "number" ? p.number : null;
}

function coche(props: Props, nom: string): boolean {
  const p = props[nom];
  return p?.type === "checkbox" && p.checkbox;
}

// Texte rédigé pour le public : il ne sort que si la case de validation est cochée.
function texteValide(props: Props, champ: string, validation: string): string | null {
  return (coche(props, validation) && texte(props, champ)) || null;
}

// Une preuve par ligne : « Intitulé (Organisme, date) », suivie si besoin de « : https://… ».
// Seul un lien https en fin de ligne devient cliquable ; tout autre texte reste dans l'intitulé.
export function lirePreuves(texte: string): Preuve[] {
  return texte
    .split("\n")
    .map((ligne) => ligne.trim())
    .filter(Boolean)
    .map((ligne) => {
      const lien = ligne.match(/^(.*?)\s*:\s*(https:\/\/\S+)$/);
      return lien ? { libelle: lien[1], lien: lien[2] } : { libelle: ligne, lien: null };
    });
}

function relation(props: Props, nom: string): string[] {
  const p = props[nom];
  return p?.type === "relation" ? p.relation.map((r) => r.id) : [];
}

export function competencePublique(page: PageObjectResponse): CompetencePublique | null {
  const p = page.properties;
  const nom = titre(p, "Compétence");
  if (!nom || !MISES_EN_AVANT.includes(choix(p, "Mise en avant AO") ?? "")) return null;
  return {
    id: page.id,
    nom,
    domaine: choix(p, "Catégorie") ?? "Autre",
    niveau: Math.max(1, NIVEAUX.indexOf(choix(p, "Niveau") ?? "") + 1),
    description: texteValide(p, "Description publique", "Description validée"),
    preuves: lirePreuves(texteValide(p, "Preuves", "Preuves validées") ?? ""),
  };
}

export function missionPublique(page: PageObjectResponse): MissionPublique | null {
  const p = page.properties;
  const secteur = choix(p, "Secteur");
  const citabilite = choix(p, "Citabilité");
  if (!secteur || citabilite === "Interne uniquement") return null;
  return {
    id: page.id,
    secteur,
    typeClient: choix(p, "Type de client"),
    duree: nombre(p, "Durée (mois)"),
    expertises: choixMultiple(p, "Expertises"),
    competenceIds: relation(p, "Compétences"),
    resume: texteValide(p, "Résumé public", "Résumé validé"),
    // Double verrou : la mission doit être « Nommable » et le nom à afficher saisi à part (ADR 0008).
    client: (citabilite === "Nommable" && texte(p, "Client public")) || null,
  };
}

const unique = <T,>(valeurs: T[]) => [...new Set(valeurs)];
const rangDomaine = (nom: string) => (ORDRE_DOMAINES.indexOf(nom) + ORDRE_DOMAINES.length + 1) % (ORDRE_DOMAINES.length + 1);

export function construireCarte(pagesCompetences: PageObjectResponse[], pagesMissions: PageObjectResponse[]): Carte {
  const competences = pagesCompetences
    .map(competencePublique)
    .filter((c): c is CompetencePublique => c !== null)
    .sort((a, b) => rangDomaine(a.domaine) - rangDomaine(b.domaine) || b.niveau - a.niveau || a.nom.localeCompare(b.nom, "fr"));

  const domaines = unique(competences.map((c) => c.domaine)).map((nom) => ({
    nom,
    competenceIds: competences.filter((c) => c.domaine === nom).map((c) => c.id),
  }));

  const missions = pagesMissions.map(missionPublique).filter((m): m is MissionPublique => m !== null);
  const terrains = unique(missions.map((m) => m.secteur))
    .map((nom) => {
      const duSecteur = missions.filter((m) => m.secteur === nom);
      const liees = new Set(duSecteur.flatMap((m) => m.competenceIds));
      return {
        id: `terrain-${nom.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
        nom,
        missions: duSecteur.length,
        typesClient: unique(duSecteur.map((m) => m.typeClient).filter((t): t is string => t !== null)).sort(),
        expertises: unique(duSecteur.flatMap((m) => m.expertises)),
        competenceIds: competences.filter((c) => liees.has(c.id)).map((c) => c.id),
      };
    })
    .filter((t) => t.competenceIds.length > 0)
    .sort((a, b) => b.missions - a.missions || a.nom.localeCompare(b.nom, "fr"));

  const affichees = new Set(competences.map((c) => c.id));
  const missionsCarte = missions
    .filter((m): m is MissionPublique & { resume: string } => m.resume !== null)
    .map(({ id, secteur, typeClient, duree, client, resume, competenceIds }) => ({
      id, secteur, typeClient, duree, client, resume,
      competenceIds: competenceIds.filter((cid) => affichees.has(cid)),
    }))
    .sort((a, b) => (b.duree ?? -1) - (a.duree ?? -1));

  return { domaines, competences, terrains, missions: missionsCarte, articles: [] };
}

// Articles déjà publiés sur le blog, rattachés aux compétences affichées. Les articles sont lus à part
// (ils changent de statut plus souvent que la carte) puis reliés ici.
export function relierArticles<A extends ArticleCarte>(carte: Carte, articles: A[]): Carte {
  const affichees = new Set(carte.competences.map((c) => c.id));
  return {
    ...carte,
    articles: articles
      .map(({ titre, adresse, competenceIds }) => ({ titre, adresse, competenceIds: competenceIds.filter((id) => affichees.has(id)) }))
      .filter((a) => a.competenceIds.length > 0),
  };
}
