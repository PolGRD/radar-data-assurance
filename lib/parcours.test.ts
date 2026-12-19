import type { PageObjectResponse } from "@notionhq/client";
import { describe, expect, it } from "vitest";
import { competencePublique, construireCarte, missionPublique } from "./parcours";

// Pages Notion factices, au format de l'API : chaque test ne précise que ce qui compte pour lui.
type Valeur = string | number | string[] | null;
const PROPRIETES: Record<string, (v: Valeur) => unknown> = {
  titre: (v) => ({ type: "title", title: [{ plain_text: v }] }),
  texte: (v) => ({ type: "rich_text", rich_text: [{ plain_text: v }] }),
  choix: (v) => ({ type: "select", select: v === null ? null : { name: v } }),
  choix_multiple: (v) => ({ type: "multi_select", multi_select: (v as string[]).map((name) => ({ name })) }),
  nombre: (v) => ({ type: "number", number: v }),
  relation: (v) => ({ type: "relation", relation: (v as string[]).map((id) => ({ id })) }),
};
function page(id: string, props: Record<string, [keyof typeof PROPRIETES, Valeur]>): PageObjectResponse {
  const properties = Object.fromEntries(Object.entries(props).map(([nom, [type, v]]) => [nom, PROPRIETES[type](v)]));
  return { object: "page", id, properties } as unknown as PageObjectResponse;
}

function competence(id: string, nom: string, champs: { categorie?: string; niveau?: string | null; miseEnAvant?: string | null } = {}) {
  return page(id, {
    "Compétence": ["titre", nom],
    "Catégorie": ["choix", champs.categorie ?? "Expertise data"],
    "Niveau": ["choix", champs.niveau === undefined ? "Expert" : champs.niveau],
    "Mise en avant AO": ["choix", champs.miseEnAvant === undefined ? "Cœur d'offre" : champs.miseEnAvant],
    "Commentaire": ["texte", "SECRET commentaire"],
    "Preuves": ["texte", "SECRET preuves"],
    "Mots-clés": ["texte", "SECRET mots-clés"],
  });
}

function mission(id: string, champs: { secteur?: string | null; citabilite?: string; competences?: string[]; typeClient?: string | null } = {}) {
  return page(id, {
    "Mission": ["titre", "SECRET titre de mission chez un client"],
    "Secteur": ["choix", champs.secteur === undefined ? "Assurance" : champs.secteur],
    "Type de client": ["choix", champs.typeClient === undefined ? "Grand groupe" : champs.typeClient],
    "Citabilité": ["choix", champs.citabilite ?? "Anonymisée uniquement"],
    "Expertises": ["choix_multiple", ["Gouvernance des données", "MDM"]],
    "Durée (mois)": ["nombre", 9],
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
      id: "c1", nom: "Gouvernance des données", domaine: "Expertise data", niveau: 4,
    });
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

describe("missionPublique (lecture d'une mission)", () => {
  it("ne garde que le secteur, le type de client, les expertises et les compétences liées", () => {
    expect(missionPublique(mission("m1", { competences: ["c1"] }))).toEqual({
      id: "m1", secteur: "Assurance", typeClient: "Grand groupe", expertises: ["Gouvernance des données", "MDM"], competenceIds: ["c1"],
    });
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
});
