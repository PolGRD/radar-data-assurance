import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { anonymiser, anonymiserTexte, lireTermesSensibles } from "./anonymisation";

describe("lireTermesSensibles (variable d'environnement TERMES_SENSIBLES)", () => {
  it("lit des paires « terme=remplaçant » séparées par des points-virgules ou des retours à la ligne", () => {
    expect(lireTermesSensibles(" Alpha Assurances = un assureur ;Bêta=une mutuelle\nGamma = un groupe ")).toEqual([
      { terme: "Alpha Assurances", remplacant: "un assureur" },
      { terme: "Gamma", remplacant: "un groupe" },
      { terme: "Bêta", remplacant: "une mutuelle" },
    ]);
  });

  it("remplace un terme sans remplaçant par « un client »", () => {
    expect(lireTermesSensibles("Delta")).toEqual([{ terme: "Delta", remplacant: "un client" }]);
  });

  it("ignore une variable absente ou vide et les entrées vides", () => {
    expect(lireTermesSensibles(undefined)).toEqual([]);
    expect(lireTermesSensibles(" ; ;\n")).toEqual([]);
  });

  it("traite les termes les plus longs en premier", () => {
    expect(lireTermesSensibles("Alpha=x;Alpha Vie=y").map((r) => r.terme)).toEqual(["Alpha Vie", "Alpha"]);
  });
});

describe("anonymiserTexte", () => {
  const termes = lireTermesSensibles("Alpha Assurances=un assureur;Alpha=un client;Bêta=une mutuelle");

  it("remplace un terme quelle que soit sa casse", () => {
    expect(anonymiserTexte("Géré par ALPHA ASSURANCES et Bêta.", termes)).toBe("Géré par un assureur et une mutuelle.");
  });

  it("ne remplace pas un terme pris dans un autre mot", () => {
    expect(anonymiserTexte("Alphabet et Bêtatron", termes)).toBe("Alphabet et Bêtatron");
  });

  it("préfère le terme le plus long quand deux termes se chevauchent", () => {
    expect(anonymiserTexte("Alpha Assurances, filiale d'Alpha", termes)).toBe("un assureur, filiale d'un client");
  });

  it("traite les caractères spéciaux d'un terme comme du texte", () => {
    expect(anonymiserTexte("Le groupe A.B (Vie) signe.", lireTermesSensibles("A.B (Vie)=un assureur"))).toBe("Le groupe un assureur signe.");
  });
});

describe("anonymiser (données publiques complètes)", () => {
  const termes = lireTermesSensibles("Alpha=un assureur");

  it("remplace dans tous les textes, à toute profondeur", () => {
    const donnees = { titre: "Alpha", blocs: [{ text: [{ text: "chez Alpha" }], children: [{ text: [{ text: "Alpha" }] }] }], tags: ["Alpha"] };
    expect(anonymiser(donnees, termes)).toEqual({ titre: "un assureur", blocs: [{ text: [{ text: "chez un assureur" }], children: [{ text: [{ text: "un assureur" }] }] }], tags: ["un assureur"] });
  });

  it("laisse intacts les identifiants, adresses et liens, qui servent au fonctionnement du site", () => {
    const donnees = { id: "alpha", slug: "alpha", adresse: "alpha", href: "https://alpha.fr", url: "https://alpha.fr", sourceOfficielle: "https://alpha.fr", couverture: "https://alpha.fr/a.png", notionUrl: "https://notion.so/alpha", type: "alpha" };
    expect(anonymiser(donnees, termes)).toEqual(donnees);
  });

  it("garde les nombres, booléens et valeurs nulles, et ne modifie pas l'objet d'origine", () => {
    const donnees = { n: 1, b: true, v: null, t: "Alpha" };
    expect(anonymiser(donnees, termes)).toEqual({ n: 1, b: true, v: null, t: "un assureur" });
    expect(donnees.t).toBe("Alpha");
  });

  it("renvoie les données telles quelles sans terme sensible", () => {
    const donnees = { t: "Alpha" };
    expect(anonymiser(donnees, [])).toBe(donnees);
  });
});

describe("frontière de la vitrine", () => {
  function fichiers(dossier: string): string[] {
    return readdirSync(dossier).flatMap((nom) => {
      const chemin = join(dossier, nom);
      return statSync(chemin).isDirectory() ? fichiers(chemin) : [chemin];
    });
  }

  it("les pages publiques lisent Notion uniquement par lib/vitrine, qui applique le filet", () => {
    const publics = [...fichiers("app/(public)"), "app/sitemap.ts"].filter((f) => /\.tsx?$/.test(f));
    const fautifs = publics.filter((f) => readFileSync(f, "utf8").includes("@/lib/notion"));
    expect(fautifs).toEqual([]);
  });
});
