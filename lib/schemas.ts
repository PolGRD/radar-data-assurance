// Schémas dessinés par le site (ADR 0013). Dans Notion, une image pointe vers /schemas/<nom>.png :
// l'article affiche alors le schéma lui-même, lisible sur téléphone, à la place de l'image.
import { SITE_URL } from "./config";

export const SCHEMAS = ["trois-chemins"] as const;
export type NomSchema = (typeof SCHEMAS)[number];

export const imageSchema = (nom: NomSchema) => `/schemas/${nom}.png`;

// null pour toute autre image : elle s'affiche normalement.
export function schemaDepuisUrl(url: string | undefined): NomSchema | null {
  return SCHEMAS.find((nom) => url === `${SITE_URL}${imageSchema(nom)}`) ?? null;
}
