import { imageSchema, SCHEMAS } from "./schemas";

// Pages visibles sans mot de passe : la vitrine (accueil, blog, parcours, calendrier réglementaire, diagnostic, questionnaire IA, À propos, mentions légales, llms.txt, images des schémas). Tout le reste est privé (ADR 0001, 0002).
const PAGES_PUBLIQUES = ["/", "/connexion", "/api/login", "/a-propos", "/mentions-legales", "/sitemap.xml", "/monogramme-pg.svg", "/parcours", "/calendrier-reglementaire", "/diagnostic", "/ia-et-donnees", "/llms.txt", ...SCHEMAS.map(imageSchema)];

// Tableau de bord de la veille, où mène la connexion.
export const ACCUEIL_PRIVE = "/radar";

export function estPublic(chemin: string): boolean {
  return PAGES_PUBLIQUES.includes(chemin) || chemin === "/blog" || chemin.startsWith("/blog/");
}

// Pages publiques que les moteurs de recherche peuvent indexer : la vitrine, sans la connexion.
export function estIndexable(chemin: string): boolean {
  return estPublic(chemin) && chemin !== "/connexion" && !chemin.startsWith("/api/");
}
