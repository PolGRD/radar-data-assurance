import type { PageObjectResponse } from "@notionhq/client";
import { describe, expect, it } from "vitest";
import { competencePublique, construireCarte, lirePreuves, missionPublique, relierArticles } from "./parcours";

// Pages Notion factices, au format de l'API : chaque test ne précise que ce qui compte pour lui.
type Valeur = string | number | string[] | null;
const PROPRIETES: Record<string, (v: Valeur) => unknown> = {
  titre: (v) => ({ type: "title", title: [{ plain_text: v }] }),
  texte: (v) => ({ type: "rich_text", rich_text: [{ plain_text: v }] }),
  choix: (v) => ({ type: "select", select: v === null ? null : { name: v } }),
  choix_multiple: (v) => ({ type: "multi_select", multi_select: (v as string[]).map((name) => ({ name })) }),
  nombre: (v) => ({ type: "number", number: v }),
  relation: (v) => ({ type: "relation", relation: (v as string[]).map((id) => ({ id })) }),
  case: (v) => ({ type: "checkbox", checkbox: v === "oui" }),
};
function page(id: string, props: Record<string, [keyof typeof PROPRIETES, Valeur]>): PageObjectResponse {
  const properties = Object.fromEntries(Object.entries(props).map(([nom, [type, v]]) => [nom, PROPRIETES[type](v)]));
  return { object: "page", id, properties } as unknown as PageObjectResponse;
}

function competence(
  id: string,
  nom: string,
  champs: {
    categorie?: string;
    niveau?: string | null;
    miseEnAvant?: string | null;
    description?: string;
    validee?: boolean;
    preuves?: string;
    preuvesValidees?: boolean;
  } = {},
) {
  return page(id, {
    "Description publique": ["texte", champs.description ?? "SECRET description non validée"],
    "Description validée": ["case", champs.validee ? "oui" : "non"],
    "Compétence": ["titre", nom],
    "Catégorie": ["choix", champs.categorie ?? "Expertise data"],
    "Niveau": ["choix", champs.niveau === undefined ? "Expert" : champs.niveau],
    "Mise en avant AO": ["choix", champs.miseEnAvant === undefined ? "Cœur d'offre" : champs.miseEnAvant],
    "Commentaire": ["texte", "SECRET commentaire"],
    "Preuves": ["texte", champs.preuves ?? "SECRET preuves"],
    "Preuves validées": ["case", champs.preuvesValidees ? "oui" : "non"],
    "Mots-clés": ["texte", "SECRET mots-clés"],
  });
}

type ChampsMission = {
  secteur?: string | null;
  citabilite?: string;
  competences?: string[];
  typeClient?: string | null;
  duree?: number | null;
  resume?: string;
  resumeValide?: boolean;
  client?: string;
};
function mission(id: string, champs: ChampsMission = {}) {
  return page(id, {
    "Résumé public": ["texte", champs.resume ?? "SECRET résumé non validé"],
    "Résumé validé": ["case", champs.resumeValide ? "oui" : "non"],
    "Client public": ["texte", champs.client ?? "SECRET client"],
    "Mission": ["titre", "SECRET titre de mission chez un client"],
    "Secteur": ["choix", champs.secteur === undefined ? "Assurance" : champs.secteur],
    "Type de client": ["choix", champs.typeClient === undefined ? "Grand groupe" : champs.typeClient],
    "Citabilité": ["choix", champs.citabilite ?? "Anonymisée uniquement"],
    "Expertises": ["choix_multiple", ["Gouvernance des données", "MDM"]],
    "Durée (mois)": ["nombre", champs.duree === undefined ? 9 : champs.duree],
    "Compétences": ["relation", champs.competences ?? []],
    "Période": ["texte", "SECRET 2023, client CMA CGM"],
    "Cadre": ["choix", "SECRET employeur"],
    "Rôle": ["texte", "SECRET rôle"],
    "Pitch court": ["texte", "SECRET pitch"],
    "Résultats": ["texte", "SECRET résultats"],
    "Livrables": ["texte", "SECRET livrables"],
  });
}

describe("competencePublique (lecture d'une compétence)", () => {
  it("ne garde que le nom, la catégorie et le niveau", () => {
    expect(competencePublique(competence("c1", "Gouvernance des données"))).toEqual({
      id: "c1", nom: "Gouvernance des données", domaine: "Expertise data", niveau: 4, description: null, preuves: [],
    });
  });

  it("ne publie la description que si elle est validée", () => {
    expect(competencePublique(competence("c1", "KNIME", { description: "Mon outil.", validee: true }))?.description).toBe("Mon outil.");
    expect(competencePublique(competence("c1", "KNIME", { description: "Brouillon." }))?.description).toBeNull();
    expect(competencePublique(competence("c1", "KNIME", { description: "  ", validee: true }))?.description).toBeNull();
  });

  it("n'affiche que les compétences mises en avant (cœur d'offre ou complémentaire)", () => {
    expect(competencePublique(competence("c1", "KNIME", { miseEnAvant: "Complémentaire" }))).not.toBeNull();
    for (const miseEnAvant of ["Ne pas afficher", "À valider", null]) {
      expect(competencePublique(competence("c1", "Python", { miseEnAvant })), String(miseEnAvant)).toBeNull();
    }
  });

  it("traduit le niveau en rang, du plus faible au plus fort", () => {
    const rang = (niveau: string | null) => competencePublique(competence("c", "X", { niveau }))?.niveau;
    expect([rang("Notions"), rang("Opérationnel"), rang("Confirmé"), rang("Expert"), rang(null)]).toEqual([1, 2, 3, 4, 1]);
  });
});

describe("preuves d'une compétence (certifications, formations)", () => {
  it("ne publie les preuves que si elles sont validées", () => {
    const preuves = "PSPO I (Scrum.org, déc. 2022)";
    expect(competencePublique(competence("c1", "Scrum", { preuves, preuvesValidees: true }))?.preuves).toEqual([{ libelle: preuves, lien: null }]);
    expect(competencePublique(competence("c1", "Scrum", { preuves }))?.preuves).toEqual([]);
  });

  it("lit une preuve par ligne, avec son lien éventuel en fin de ligne", () => {
    expect(lirePreuves("PSPO I (Scrum.org, déc. 2022) : https://www.credly.com/badges/abc/public_url\n\n  Concevez des architectures Big Data (OpenClassrooms, oct. 2020)  ")).toEqual([
      { libelle: "PSPO I (Scrum.org, déc. 2022)", lien: "https://www.credly.com/badges/abc/public_url" },
      { libelle: "Concevez des architectures Big Data (OpenClassrooms, oct. 2020)", lien: null },
    ]);
  });

  it("ne garde que les liens https et laisse le reste dans l'intitulé", () => {
    expect(lirePreuves("Badge : javascript:alert(1)")).toEqual([{ libelle: "Badge : javascript:alert(1)", lien: null }]);
    expect(lirePreuves("Badge : http://exemple.fr")).toEqual([{ libelle: "Badge : http://exemple.fr", lien: null }]);
  });
});

describe("missionPublique (lecture d'une mission)", () => {
  it("ne garde que le secteur, le type de client, la durée, les expertises et les compétences liées", () => {
    expect(missionPublique(mission("m1", { competences: ["c1"] }))).toEqual({
      id: "m1", secteur: "Assurance", typeClient: "Grand groupe", duree: 9, expertises: ["Gouvernance des données", "MDM"], competenceIds: ["c1"],
      resume: null, client: null,
    });
  });

  it("ne publie le résumé que s'il est validé", () => {
    expect(missionPublique(mission("m1", { resume: "Contrôles qualité.", resumeValide: true }))?.resume).toBe("Contrôles qualité.");
    expect(missionPublique(mission("m1", { resume: "Brouillon." }))?.resume).toBeNull();
  });

  it("ne nomme le client que si la mission est « Nommable » et le nom public renseigné (double verrou)", () => {
    expect(missionPublique(mission("m1", { citabilite: "Nommable", client: "Mutuelle Exemple" }))?.client).toBe("Mutuelle Exemple");
    expect(missionPublique(mission("m1", { citabilite: "Nommable", client: "" }))?.client).toBeNull();
    expect(missionPublique(mission("m1", { citabilite: "Anonymisée uniquement", client: "Mutuelle Exemple" }))?.client).toBeNull();
  });

  it("écarte une mission à usage interne ou sans secteur", () => {
    expect(missionPublique(mission("m1", { citabilite: "Interne uniquement" }))).toBeNull();
    expect(missionPublique(mission("m1", { secteur: null }))).toBeNull();
  });
});

describe("construireCarte", () => {
  const competences = [
    competence("c1", "Gouvernance des données"),
    competence("c2", "KNIME", { categorie: "Outil", niveau: "Confirmé", miseEnAvant: "Complémentaire" }),
    competence("c3", "Python", { categorie: "Langage", miseEnAvant: "Ne pas afficher" }),
  ];
  const missions = [
    mission("m1", { secteur: "Assurance", competences: ["c1", "c2", "c3"] }),
    mission("m2", { secteur: "Assurance", typeClient: "Grand groupe international", competences: ["c1"] }),
    mission("m3", { secteur: "Transport & logistique", competences: ["c3"] }),
    mission("m4", { secteur: "Secteur public", citabilite: "Interne uniquement", competences: ["c1"] }),
  ];
  const carte = construireCarte(competences, missions);

  it("regroupe les compétences affichées par domaine", () => {
    expect(carte.domaines).toEqual([
      { nom: "Expertise data", competenceIds: ["c1"] },
      { nom: "Outil", competenceIds: ["c2"] },
    ]);
  });

  it("tire les terrains des secteurs de mission, reliés aux seules compétences affichées", () => {
    expect(carte.terrains).toEqual([
      { id: "terrain-assurance", nom: "Assurance", missions: 2, typesClient: ["Grand groupe", "Grand groupe international"], expertises: ["Gouvernance des données", "MDM"], competenceIds: ["c1", "c2"] },
    ]);
  });

  it("ne laisse sortir aucun champ privé des bases Notion", () => {
    expect(JSON.stringify(carte)).not.toContain("SECRET");
  });

  it("liste les missions au résumé validé, des plus longues aux plus courtes, reliées aux seules compétences affichées", () => {
    const avecResumes = construireCarte(competences, [
      mission("m1", { duree: 4, resume: "Courte.", resumeValide: true, competences: ["c1", "c3"] }),
      mission("m2", { duree: null, resume: "Sans durée.", resumeValide: true, competences: ["c2"] }),
      mission("m3", { duree: 15, resume: "Longue.", resumeValide: true, competences: ["c1"] }),
      mission("m4", { duree: 30, competences: ["c1"] }),
      mission("m5", { citabilite: "Interne uniquement", resume: "Interne.", resumeValide: true, competences: ["c1"] }),
    ]);
    expect(avecResumes.missions.map((m) => [m.id, m.resume, m.competenceIds])).toEqual([
      ["m3", "Longue.", ["c1"]],
      ["m1", "Courte.", ["c1"]],
      ["m2", "Sans durée.", ["c2"]],
    ]);
    expect(avecResumes.missions[0]).toEqual({ id: "m3", secteur: "Assurance", typeClient: "Grand groupe", duree: 15, client: null, resume: "Longue.", competenceIds: ["c1"] });
  });
});

describe("relierArticles (articles publiés rattachés aux compétences)", () => {
  const carte = construireCarte([competence("c1", "Gouvernance des données"), competence("c3", "Python", { miseEnAvant: "Ne pas afficher" })], []);

  it("ne garde que le titre, l'adresse et les compétences affichées de chaque article", () => {
    const reliee = relierArticles(carte, [
      { id: "a1", titre: "Le lineage du travail", adresse: "le-lineage-du-travail", resume: "SECRET non utile", competenceIds: ["c1", "c3"] },
      { id: "a2", titre: "Sans compétence affichée", adresse: "sans", resume: "", competenceIds: ["c3"] },
    ]);
    expect(reliee.articles).toEqual([{ titre: "Le lineage du travail", adresse: "le-lineage-du-travail", competenceIds: ["c1"] }]);
    expect(reliee.competences).toEqual(carte.competences);
  });
});
