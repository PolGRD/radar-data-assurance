import { describe, expect, it } from "vitest";
import { CENTRE, cadrage, disposer, enteteMission, largeurEtiquette, recit, resumeCarte } from "./carteParcours";
import type { Carte } from "./parcours";

// Carte au format de construireCarte, proche des vraies données (22 compétences, 7 domaines, 3 terrains).
function carteEssai(): Carte {
  const domaines: [string, [string, number][]][] = [
    ["Expertise data", [["Gouvernance des données", 4], ["Qualité des données", 4], ["Gestion des données de référence (MDM)", 3], ["Data catalog", 3], ["Architecture data et décisionnel", 3], ["Analyse de données", 3], ["Systèmes d'information", 3], ["Intelligence artificielle", 1]]],
    ["Secteur & métier", [["Prévoyance", 3], ["IARD", 2]]],
    ["Méthode", [["Modélisation de données (Merise, UML)", 3], ["Scrum et Product Ownership", 2], ["Gestion de projet", 2]]],
    ["Outil", [["KNIME", 4], ["Tableau", 4], ["Qlik Sense", 1], ["Semarchy xDM", 1]]],
    ["Langage", [["Oracle PL/SQL", 3], ["SQL", 3]]],
    ["Soft skill", [["Prise de parole en public", 3], ["Travail en équipe", 3]]],
    ["Langue", [["Anglais", 3]]],
  ];
  const competences = domaines.flatMap(([domaine, cs]) => cs.map(([nom, niveau]) => ({ id: `c-${nom}`, nom, domaine, niveau, description: null, preuves: [] })));
  return {
    domaines: domaines.map(([nom, cs]) => ({ nom, competenceIds: cs.map(([n]) => `c-${n}`) })),
    competences,
    terrains: [
      { id: "terrain-assurance", nom: "Assurance", missions: 3, typesClient: ["Grand groupe"], expertises: ["Gouvernance des données", "Qualité des données"], competenceIds: ["c-Gouvernance des données", "c-Qualité des données", "c-Prévoyance", "c-Tableau"] },
      { id: "terrain-transport", nom: "Transport & logistique", missions: 2, typesClient: ["Grand groupe international"], expertises: ["MDM"], competenceIds: ["c-Gestion des données de référence (MDM)", "c-KNIME"] },
      { id: "terrain-epargne", nom: "Épargne salariale", missions: 1, typesClient: [], expertises: [], competenceIds: ["c-Gouvernance des données"] },
    ],
    missions: [
      { id: "m-prevoyance", secteur: "Assurance", typeClient: "Grand groupe", duree: 15, client: null, resume: "Contrôles d'une reprise prévoyance.", competenceIds: ["c-Qualité des données", "c-Prévoyance", "c-Tableau"] },
      { id: "m-mdm", secteur: "Transport & logistique", typeClient: "Grand groupe international", duree: 9, client: null, resume: "Intégration de tiers.", competenceIds: ["c-Gestion des données de référence (MDM)", "c-Qualité des données"] },
    ],
    articles: [{ titre: "Le lineage du travail", adresse: "le-lineage-du-travail", competenceIds: ["c-Gouvernance des données"] }],
  };
}

describe("disposer (géométrie de la carte)", () => {
  const carte = carteEssai();
  const { noeuds } = disposer(carte);
  const competences = [...noeuds.values()].filter((n) => n.type === "competence");

  it("place le centre, chaque domaine et chaque compétence", () => {
    expect(noeuds.get(CENTRE)).toMatchObject({ x: 0, y: 0 });
    expect([...noeuds.values()].filter((n) => n.type === "domaine")).toHaveLength(7);
    expect(competences).toHaveLength(22);
  });

  it("range les compétences sur deux arcs, à droite et à gauche, pour que les étiquettes restent horizontales", () => {
    for (const c of competences) {
      expect(Math.abs(c.x)).toBeGreaterThan(80);
      expect(c.ancre).toBe(c.x > 0 ? "start" : "end");
    }
  });

  it("ne superpose jamais deux étiquettes de compétences d'un même côté", () => {
    for (const cote of [1, -1]) {
      const ys = competences.filter((c) => Math.sign(c.x) === cote).map((c) => c.y).sort((a, b) => a - b);
      for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(22);
    }
  });

  it("garde un domaine du même côté que ses compétences", () => {
    for (const d of carte.domaines) {
      const dom = noeuds.get(`domaine:${d.nom}`)!;
      for (const id of d.competenceIds) expect(Math.sign(noeuds.get(id)!.x)).toBe(Math.sign(dom.x));
    }
  });

  it("tient dans le cadre, étiquettes comprises", () => {
    const { cadre } = disposer(carte);
    for (const c of competences) {
      const bout = c.x + (c.ancre === "start" ? 1 : -1) * (14 + largeurEtiquette(c.nom));
      expect(Math.abs(bout)).toBeLessThanOrEqual(cadre.largeur / 2);
      expect(Math.abs(c.y)).toBeLessThanOrEqual(cadre.hauteur / 2 - 20);
    }
  });

  it("supporte une carte d'un seul domaine", () => {
    const seule: Carte = { domaines: [{ nom: "Outil", competenceIds: ["a"] }], competences: [{ id: "a", nom: "KNIME", domaine: "Outil", niveau: 4, description: null, preuves: [] }], terrains: [], missions: [], articles: [] };
    expect(disposer(seule).noeuds.size).toBe(3);
  });
});

describe("cadrage (zoom sur un domaine)", () => {
  const carte = carteEssai();
  const disposition = disposer(carte);

  it("ne zoome pas au centre ni sur un terrain", () => {
    expect(cadrage(carte, disposition, CENTRE)).toEqual({ x: 0, y: 0, echelle: 1 });
    expect(cadrage(carte, disposition, "terrain-assurance")).toEqual({ x: 0, y: 0, echelle: 1 });
  });

  it("agrandit un domaine sans dépasser deux fois, et cadre de la même façon depuis une de ses compétences", () => {
    const z = cadrage(carte, disposition, "domaine:Langage");
    expect(z.echelle).toBeGreaterThan(1);
    expect(z.echelle).toBeLessThanOrEqual(2);
    expect(cadrage(carte, disposition, "c-SQL")).toEqual(z);
  });
});

describe("recit (texte du panneau)", () => {
  const carte = carteEssai();

  it("au centre, résume la carte et nomme les compétences de niveau expert", () => {
    const r = recit(carte, CENTRE);
    expect(r.titre).toBe("Vue d'ensemble");
    expect(r.texte).toContain("22 compétences, réparties en 7 domaines");
    expect(r.texte).toContain("Niveau expert : Gouvernance des données, Qualité des données, KNIME et Tableau.");
    expect(r.texte).toContain("3 terrains");
  });

  it("pour un domaine, compte ses compétences, ses experts et ses terrains", () => {
    const r = recit(carte, "domaine:Expertise data");
    expect(r.titre).toBe("Expertise data");
    expect(r.texte).toContain("8 compétences");
    expect(r.texte).toContain("dont 2 au niveau expert");
    expect(r.texte).toContain("assurance, transport & logistique et épargne salariale");
    expect(r.liens).toHaveLength(8);
  });

  it("pour une compétence, donne son niveau et ses terrains", () => {
    const r = recit(carte, "c-Gouvernance des données");
    expect(r.texte).toBe("Expertise data, niveau expert. Exercée sur 2 terrains : assurance et épargne salariale.");
    expect(r.liens).toEqual(["terrain-assurance", "terrain-epargne"]);
  });

  it("pour un terrain, dit le nombre de missions et les domaines mobilisés, sans rien d'autre que la liste blanche", () => {
    const r = recit(carte, "terrain-assurance");
    expect(r.titre).toBe("Assurance");
    expect(r.texte).toBe("3 missions pour des grands groupes, en gouvernance des données et qualité des données. 4 compétences mobilisées dans 3 domaines.");
    expect(recit(carte, "terrain-epargne").texte).toBe("1 mission. 1 compétence mobilisée dans 1 domaine.");
  });

  it("une compétence sans terrain n'invente rien", () => {
    const r = recit(carte, "c-Anglais");
    expect(r.texte).toBe("Langue, niveau confirmé.");
    expect([r.description, r.missions, r.articles, r.preuves]).toEqual([null, [], [], []]);
  });

  it("pour une compétence, ajoute sa description, les missions qui l'ont mobilisée et les articles qui en parlent", () => {
    const avecDescription = { ...carte, competences: carte.competences.map((c) => (c.nom === "Qualité des données" ? { ...c, description: "Des contrôles utiles." } : c)) };
    const r = recit(avecDescription, "c-Qualité des données");
    expect(r.description).toBe("Des contrôles utiles.");
    expect(r.missions.map((m) => m.id)).toEqual(["m-prevoyance", "m-mdm"]);
    expect(recit(carte, "c-Gouvernance des données").articles).toEqual([{ titre: "Le lineage du travail", adresse: "le-lineage-du-travail", competenceIds: ["c-Gouvernance des données"] }]);
  });

  it("pour une compétence, reprend ses preuves ; ailleurs, aucune", () => {
    const preuve = { libelle: "PSPO I (Scrum.org, déc. 2022)", lien: "https://www.credly.com/badges/abc" };
    const avecPreuve = { ...carte, competences: carte.competences.map((c) => (c.nom === "Gestion de projet" ? { ...c, preuves: [preuve] } : c)) };
    expect(recit(avecPreuve, "c-Gestion de projet").preuves).toEqual([preuve]);
    expect(recit(avecPreuve, "domaine:Méthode").preuves).toEqual([]);
  });

  it("pour un terrain, liste ses missions ; pour un domaine ou la vue d'ensemble, aucune", () => {
    expect(recit(carte, "terrain-assurance").missions.map((m) => m.id)).toEqual(["m-prevoyance"]);
    expect(recit(carte, "domaine:Expertise data").missions).toEqual([]);
    expect(recit(carte, CENTRE).missions).toEqual([]);
  });
});

describe("enteteMission (ligne d'en-tête d'une mission)", () => {
  const base = { id: "m", secteur: "Assurance", typeClient: "Grand groupe", duree: 15, client: null, resume: "", competenceIds: [] };

  it("donne le secteur, le type de client et la durée", () => {
    expect(enteteMission(base)).toBe("Assurance · grand groupe · 15 mois");
    expect(enteteMission({ ...base, typeClient: "ETI", duree: 1 })).toBe("Assurance · ETI · 1 mois");
  });

  it("omet ce qui n'est pas renseigné et met le client en tête quand il est nommable", () => {
    expect(enteteMission({ ...base, typeClient: null, duree: null })).toBe("Assurance");
    expect(enteteMission({ ...base, client: "Mutuelle Exemple" })).toBe("Mutuelle Exemple · Assurance · 15 mois");
  });
});

describe("resumeCarte (aperçu de l'accueil)", () => {
  it("résume la carte en une phrase", () => {
    expect(resumeCarte(carteEssai())).toBe("22 compétences en 7 domaines, exercées sur 3 terrains.");
  });

  it("accorde au singulier et se passe des terrains s'il n'y en a pas", () => {
    const carte = { domaines: [{ nom: "Langue", competenceIds: ["c"] }], competences: [{ id: "c", nom: "Anglais", domaine: "Langue", niveau: 3, description: null, preuves: [] }], terrains: [], missions: [], articles: [] };
    expect(resumeCarte(carte)).toBe("1 compétence en 1 domaine.");
  });
});
