// Carte du parcours (page publique /parcours), tirée du second cerveau Notion : bases Compétences et Références de mission.
// Liste blanche (ADR 0002) : seuls les champs lus ici peuvent sortir. Titres de mission, périodes, cadre, rôle,
// pitch, résultats, livrables, commentaires, preuves et mots-clés ne sont jamais lus, car ils peuvent nommer
// un employeur ou un client.
import type { PageObjectResponse } from "@notionhq/client";

export type CompetencePublique = { id: string; nom: string; domaine: string; niveau: number };
export type MissionPublique = { id: string; secteur: string; typeClient: string | null; expertises: string[]; competenceIds: string[] };
export type Domaine = { nom: string; competenceIds: string[] };
export type Terrain = { id: string; nom: string; missions: number; typesClient: string[]; expertises: string[]; competenceIds: string[] };
export type Carte = { domaines: Domaine[]; competences: CompetencePublique[]; terrains: Terrain[] };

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
  };
}

export function missionPublique(page: PageObjectResponse): MissionPublique | null {
  const p = page.properties;
  const secteur = choix(p, "Secteur");
  if (!secteur || choix(p, "Citabilité") === "Interne uniquement") return null;
  return {
    id: page.id,
    secteur,
    typeClient: choix(p, "Type de client"),
    expertises: choixMultiple(p, "Expertises"),
    competenceIds: relation(p, "Compétences"),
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

  return { domaines, competences, terrains };
}
