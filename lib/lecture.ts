import { slugify } from "./format";
import type { NoteBlock, RichText } from "./types";

// Outils de lecture des articles : sommaire, ancres des intertitres, temps de lecture.

export type EntreeSommaire = { id: string; titre: string; ancre: string; niveau: 1 | 2 };
export type Sommaire = { entrees: EntreeSommaire[]; niveaux: Record<string, 1 | 2> };

const TITRES = ["heading_1", "heading_2", "heading_3"];
const MOTS_PAR_MINUTE = 230;

const brut = (parts: RichText[]) => parts.map((p) => p.text).join("").trim();

// Un article peut commencer ses intertitres au titre 2 ou 3 de Notion : le plus haut niveau employé devient
// le premier niveau du sommaire, le suivant le second. Seuls les titres de premier rang du corps comptent.
export function sommaire(blocs: NoteBlock[]): Sommaire {
  const titres = blocs.filter((b) => TITRES.includes(b.type) && brut(b.text));
  const employes = TITRES.filter((t) => titres.some((b) => b.type === t));
  const niveaux = Object.fromEntries(employes.map((t, i) => [t, i === 0 ? 1 : 2])) as Record<string, 1 | 2>;
  const vues = new Map<string, number>();
  const entrees = titres.map((b) => {
    const titre = brut(b.text);
    const base = slugify(titre) || b.id;
    const n = (vues.get(base) ?? 0) + 1;
    vues.set(base, n);
    return { id: b.id, titre, ancre: n === 1 ? base : `${base}-${n}`, niveau: niveaux[b.type] };
  });
  return { entrees, niveaux };
}

function mots(blocs: NoteBlock[]): number {
  return blocs.reduce((total, b) => {
    const textes = [b.text, ...(b.cells ?? [])].map(brut).join(" ");
    return total + (textes.match(/\S+/g)?.length ?? 0) + mots(b.children);
  }, 0);
}

export function tempsDeLecture(blocs: NoteBlock[]): number {
  return Math.max(1, Math.ceil(mots(blocs) / MOTS_PAR_MINUTE));
}
