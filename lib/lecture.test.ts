import { describe, expect, it } from "vitest";
import type { NoteBlock, RichText } from "./types";
import { sommaire, tempsDeLecture } from "./lecture";

const texte = (t: string): RichText[] => [{ text: t, href: null, bold: false, italic: false, code: false, strikethrough: false }];
const bloc = (id: string, type: string, t = "", children: NoteBlock[] = []): NoteBlock => ({ id, type, text: texte(t), children });

describe("sommaire", () => {
  it("liste les titres dans l'ordre, avec une ancre lisible pour chacun", () => {
    const s = sommaire([bloc("a", "heading_2", "Qui achète, qui revend"), bloc("p", "paragraph", "x"), bloc("b", "heading_2", "Et demain, l'Europe ?")]);
    expect(s.entrees).toEqual([
      { id: "a", titre: "Qui achète, qui revend", ancre: "qui-achete-qui-revend", niveau: 1 },
      { id: "b", titre: "Et demain, l'Europe ?", ancre: "et-demain-l-europe", niveau: 1 },
    ]);
  });

  it("prend le niveau de titre le plus haut utilisé comme premier niveau, le suivant comme second", () => {
    const s = sommaire([bloc("a", "heading_2", "Section"), bloc("b", "heading_3", "Sous-section"), bloc("c", "heading_2", "Autre")]);
    expect(s.entrees.map((e) => e.niveau)).toEqual([1, 2, 1]);
    expect(s.niveaux).toEqual({ heading_2: 1, heading_3: 2 });
  });

  it("rend les ancres uniques quand deux titres se ressemblent", () => {
    const s = sommaire([bloc("a", "heading_2", "Sources"), bloc("b", "heading_2", "Sources")]);
    expect(s.entrees.map((e) => e.ancre)).toEqual(["sources", "sources-2"]);
  });

  it("ignore les titres vides et ne descend pas dans les blocs imbriqués", () => {
    const s = sommaire([bloc("a", "heading_2", "  "), bloc("t", "toggle", "Plus", [bloc("c", "heading_2", "Caché")])]);
    expect(s.entrees).toEqual([]);
  });
});

describe("tempsDeLecture", () => {
  it("compte les mots de tous les blocs, imbriqués compris, à 230 mots par minute, arrondi au-dessus", () => {
    const mots = (n: number) => Array.from({ length: n }, () => "mot").join(" ");
    expect(tempsDeLecture([bloc("a", "paragraph", mots(300)), bloc("b", "toggle", "", [bloc("c", "paragraph", mots(200))])])).toBe(3);
  });

  it("compte aussi le texte des tableaux et vaut au moins une minute", () => {
    const tableau: NoteBlock = { ...bloc("t", "table"), children: [{ ...bloc("r", "table_row"), cells: [texte("un deux"), texte("trois")] }] };
    expect(tempsDeLecture([tableau])).toBe(1);
    expect(tempsDeLecture([])).toBe(1);
  });
});
