import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contraste, jetonsCharte } from "./contraste";

const css = jetonsCharte(readFileSync(new URL("./jetons.css", import.meta.url), "utf8"));
const doc = jetonsCharte(readFileSync(new URL("../CHARTE.md", import.meta.url), "utf8"));

describe("contraste", () => {
  it("donne 21 pour le noir sur le blanc et 1 pour une couleur sur elle-même", () => {
    expect(contraste("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contraste("#163a7a", "#163a7a")).toBe(1);
  });

  it("refuse une couleur mal écrite", () => {
    expect(() => contraste("bleu", "#ffffff")).toThrow();
  });
});

describe("charte", () => {
  it("documente dans CHARTE.md exactement les couleurs de jetons.css", () => {
    expect(Object.keys(css).length).toBeGreaterThan(0);
    expect(doc).toEqual(css);
  });

  // Associations autorisées par CHARTE.md : texte courant au moins 4,5:1 (WCAG AA).
  it.each([
    ["encre", "blanc"],
    ["gris", "blanc"],
    ["prusse-700", "blanc"],
    ["blanc", "prusse-700"],
    ["prusse-900", "prusse-50"],
    ["encre", "prusse-50"],
    ["vermillon", "blanc"],
    ["prusse-400", "encre"],
  ])("%s sur %s est lisible en texte courant", (texte, fond) => {
    expect(contraste(css[texte], css[fond])).toBeGreaterThanOrEqual(4.5);
  });

  // Bleu moyen sur blanc : réservé aux graphiques et aux traits, qui demandent 3:1.
  it("prusse-400 sur blanc suffit pour un élément graphique", () => {
    expect(contraste(css["prusse-400"], css.blanc)).toBeGreaterThanOrEqual(3);
  });
});

describe("monogramme", () => {
  it("le site publie exactement le monogramme de la charte", () => {
    const lire = (chemin: string) => readFileSync(new URL(chemin, import.meta.url), "utf8");
    expect(lire("../public/monogramme-pg.svg")).toBe(lire("./monogramme-pg.svg"));
  });
});
