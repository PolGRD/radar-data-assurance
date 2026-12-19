// Filet de sécurité de la vitrine (ADR 0006) : remplace les noms sensibles (clients, employeur…) avant
// publication. La liste vit dans la variable d'environnement TERMES_SENSIBLES, jamais dans le code,
// sinon elle exposerait elle-même ces noms. Il ne dispense pas de relire : il n'attrape que les noms listés.

export type Remplacement = { terme: string; remplacant: string };

const REMPLACANT_PAR_DEFAUT = "un client";

// Champs techniques laissés intacts : identifiants, adresses de pages et liens.
const CHAMPS_TECHNIQUES = new Set(["id", "slug", "adresse", "href", "url", "sourceOfficielle", "couverture", "notionUrl", "type"]);

export function lireTermesSensibles(valeur: string | undefined): Remplacement[] {
  return (valeur ?? "")
    .split(/[;\n]/)
    .map((entree) => {
      const [terme, ...reste] = entree.split("=");
      return { terme: terme.trim(), remplacant: reste.join("=").trim() || REMPLACANT_PAR_DEFAUT };
    })
    .filter((r) => r.terme)
    .sort((a, b) => b.terme.length - a.terme.length);
}

function motif({ terme }: Remplacement): string {
  return terme.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function anonymiserTexte(texte: string, termes: Remplacement[]): string {
  if (!termes.length) return texte;
  // Une seule expression : le terme le plus long gagne, et un remplaçant n'est jamais remplacé à son tour.
  const expression = new RegExp(`(?<![\\p{L}\\p{N}])(?:${termes.map(motif).join("|")})(?![\\p{L}\\p{N}])`, "giu");
  return texte.replace(expression, (trouve) => termes.find((r) => r.terme.toLocaleLowerCase("fr") === trouve.toLocaleLowerCase("fr"))!.remplacant);
}

export function anonymiser<T>(donnees: T, termes: Remplacement[]): T {
  if (!termes.length) return donnees;
  const parcourir = (valeur: unknown, cle?: string): unknown => {
    if (typeof valeur === "string") return cle && CHAMPS_TECHNIQUES.has(cle) ? valeur : anonymiserTexte(valeur, termes);
    if (Array.isArray(valeur)) return valeur.map((v) => parcourir(v));
    if (valeur && typeof valeur === "object") return Object.fromEntries(Object.entries(valeur).map(([k, v]) => [k, parcourir(v, k)]));
    return valeur;
  };
  return parcourir(donnees) as T;
}

export function termesSensibles(): Remplacement[] {
  return lireTermesSensibles(process.env.TERMES_SENSIBLES);
}
