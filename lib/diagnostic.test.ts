import { describe, expect, it } from "vitest";
import { echeance, impact } from "@/tests/fabriques";
import { construireFrise, construireFrisePublique } from "./calendrier";
import {
  actionsDiagnostic, classerActions, composerMail, declencheursDe, destinataires, questionsUtiles, QUESTIONS, sujetsCouverts,
} from "./diagnostic";
import { basculerReponse, type Reponses } from "./questionnaire";
import type { ImpactData } from "./types";

const AUJOURDHUI = "2026-12-22";
const IA = ["Assistants d'IA", "Chatbot client", "Contenus générés par IA", "IA pour les salariés", "IA à vérifier"];

// Les échéances et les fiches de la base Notion au 22/12/2026, réduites aux champs qui décident du classement.
const ECHEANCES = [
  echeance({ id: "ia-2025", reglementation: "AI Act", date: "2025-02-02", statut: "En vigueur" }),
  echeance({ id: "ia-50", reglementation: "AI Act", date: "2026-08-02", statut: "En vigueur" }),
  echeance({ id: "ia-haut-risque", reglementation: "AI Act", date: "2027-12-02", statut: "Reportée" }),
  echeance({ id: "facture-2026", reglementation: "Facturation électronique", date: "2026-09-01", statut: "En vigueur" }),
  echeance({ id: "facture-2027", reglementation: "Facturation électronique", date: "2027-09-01" }),
  echeance({ id: "accessibilite", reglementation: "Accessibilité", date: "2025-06-28", statut: "En vigueur" }),
  echeance({ id: "cra-2026", reglementation: "Cyber Resilience Act", date: "2026-09-11", statut: "En vigueur" }),
  echeance({ id: "data-2025", reglementation: "Data Act", date: "2025-09-12", statut: "En vigueur" }),
  echeance({ id: "data-2026", reglementation: "Data Act", date: "2026-09-12", statut: "En vigueur" }),
  echeance({ id: "salaires", reglementation: "Transparence salariale", date: "2027-06-07", statut: "À vérifier" }),
];
const fiche = (id: string, echeanceId: string, effort: string, acteurs: string[], declencheurs: string[], champs: Partial<ImpactData> = {}) =>
  impact({ id, statut: "Validé", echeanceIds: [echeanceId], effort, acteurs, declencheurs, ...champs });
const FICHES = [
  fiche("maitrise-ia", "ia-2025", "Faible", ["ETI", "PME", "TPE"], IA, { ordre: 3 }),
  fiche("recenser-ia", "ia-2025", "Faible", ["ETI", "PME", "TPE"], IA, { ordre: 1 }),
  fiche("signaler-ia", "ia-50", "Faible", ["ETI", "PME", "TPE"], ["Chatbot client", "Contenus générés par IA"], { ordre: 2 }),
  fiche("ia-rh", "ia-haut-risque", "Moyen", ["ETI", "PME"], ["IA pour les salariés"]),
  fiche("recevoir", "facture-2026", "Moyen", ["ETI", "PME", "TPE"], ["Plateforme à choisir"]),
  fiche("referentiel", "facture-2026", "Fort", ["Grandes entreprises", "ETI"], ["Toutes les entreprises"]),
  fiche("fichier-clients", "facture-2027", "Moyen", ["PME", "TPE"], ["Vente aux entreprises"], { ordre: 1 }),
  fiche("site", "accessibilite", "Moyen", ["ETI", "PME"], ["Vente en ligne"], { ordre: 1 }),
  fiche("failles", "cra-2026", "Moyen", ["ETI", "PME"], ["Produit connecté", "Produit avec logiciel"]),
  fiche("conception", "data-2026", "Fort", ["ETI", "PME"], ["Produit connecté"]),
  fiche("paie", "salaires", "Fort", ["ETI", "PME"], ["150 salariés et plus"]),
  fiche("cloud", "data-2025", "Faible", ["ETI", "PME"], ["Logiciels en ligne"], { nature: "Droit à faire valoir" }),
];
const ACTIONS = actionsDiagnostic(construireFrisePublique(ECHEANCES, FICHES));
const ids = (liste: { id: string }[]) => liste.map((a) => a.id);

const NEGOCE: Reponses = { taille: ["50-99"], clients: ["entreprises", "en-ligne"], ia: ["assistants"], produit: ["non"], outils: ["saas"], recrutement: ["non"], plateforme: ["non"] };
const FABRICANT: Reponses = { taille: ["150-249"], clients: ["entreprises"], ia: ["assistants"], produit: ["connecte"], outils: ["aucun"], recrutement: ["non"], plateforme: ["oui"] };
const ETI: Reponses = { taille: ["250"], clients: ["entreprises"], ia: ["chatbot", "rh"], produit: ["non"], outils: ["saas"], recrutement: ["non"], plateforme: ["oui"] };

describe("actionsDiagnostic", () => {
  it("ne garde que les fiches entreprises qui ont au moins un déclencheur", () => {
    const actions = actionsDiagnostic(construireFrisePublique(
      [echeance({ id: "e" })],
      [fiche("sans-declencheur", "e", "Faible", ["PME"], []), fiche("assureur", "e", "Faible", ["Assureurs"], ["Toutes les entreprises"]), fiche("ok", "e", "Faible", ["PME"], ["Toutes les entreprises"])],
    ));
    expect(ids(actions)).toEqual(["ok"]);
  });

  it("ne publie jamais une fiche à relire, mais la montre dans l'aperçu privé", () => {
    const fiches = [impact({ id: "brouillon", statut: "À relire", echeanceIds: ["e"], acteurs: ["PME"], declencheurs: ["Toutes les entreprises"] })];
    expect(actionsDiagnostic(construireFrisePublique([echeance({ id: "e" })], fiches))).toEqual([]);
    expect(ids(actionsDiagnostic(construireFrise([echeance({ id: "e" })], fiches, [], [])))).toEqual(["brouillon"]);
  });

  it("compte une fiche liée à deux échéances une seule fois, à la date la plus proche de l'entrée en vigueur", () => {
    const actions = actionsDiagnostic(construireFrisePublique(
      [echeance({ id: "tard", date: "2027-09-01" }), echeance({ id: "tot", date: "2026-09-01" })],
      [fiche("f", "tard", "Faible", ["PME"], ["Toutes les entreprises"], { echeanceIds: ["tard", "tot"] })],
    ));
    expect(actions).toHaveLength(1);
    expect(actions[0].date).toBe("2026-09-01");
  });

  it("reconnaît une date à confirmer sur la vitrine comme dans l'aperçu privé", () => {
    for (const jalons of [construireFrisePublique(ECHEANCES, FICHES), construireFrise(ECHEANCES, FICHES, [], [])]) {
      expect(actionsDiagnostic(jalons).find((a) => a.id === "paie")?.dateIncertaine).toBe(true);
      expect(actionsDiagnostic(jalons).find((a) => a.id === "ia-rh")?.dateIncertaine).toBe(false);
    }
  });
});

describe("classerActions (les trois cas de la version papier)", () => {
  it("négoce de 60 salariés qui vend en ligne", () => {
    const r = classerActions(ACTIONS, NEGOCE, AUJOURDHUI);
    expect(ids(r.premieres)).toEqual(["recenser-ia", "site", "recevoir"]);
    expect(ids(r.ensuite)).toEqual(["maitrise-ia", "fichier-clients"]);
    expect(ids(r.avantages)).toEqual(["cloud"]);
  });

  it("fabricant de machines connectées de 180 salariés : une action par sujet, la paie à préparer", () => {
    const r = classerActions(ACTIONS, FABRICANT, AUJOURDHUI);
    expect(ids(r.premieres)).toEqual(["recenser-ia", "failles", "conception"]);
    expect(ids(r.aPreparer)).toEqual(["paie"]);
    expect(ids(r.ensuite)).toEqual(["maitrise-ia", "fichier-clients"]);
  });

  it("ETI de services : un sujet revient quand il y en a moins de trois", () => {
    const r = classerActions(ACTIONS, ETI, AUJOURDHUI);
    expect(ids(r.premieres)).toEqual(["recenser-ia", "signaler-ia", "referentiel"]);
    expect(ids(r.ensuite)).toEqual(["maitrise-ia", "ia-rh"]);
  });

  it("remplace une action déjà faite par la suivante", () => {
    const r = classerActions(ACTIONS, NEGOCE, AUJOURDHUI, ["recevoir"]);
    expect(ids(r.premieres)).toEqual(["recenser-ia", "site", "fichier-clients"]);
    expect(ids(r.faites)).toEqual(["recevoir"]);
  });

  it("ne sort rien qui ne vise pas la taille de l'entreprise", () => {
    const r = classerActions(ACTIONS, { ...ETI, clients: ["entreprises"] }, AUJOURDHUI);
    expect([...r.premieres, ...r.ensuite].map((a) => a.id)).not.toContain("fichier-clients");
  });

  it("explique pourquoi chaque action sort", () => {
    const r = classerActions(ACTIONS, NEGOCE, AUJOURDHUI);
    expect(r.premieres[1].raisons).toEqual(["vous vendez en ligne à des particuliers"]);
  });
});

describe("questions", () => {
  it("n'emploie que des identifiants uniques", () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) expect(new Set(q.options.map((o) => o.id)).size, q.id).toBe(q.options.length);
  });

  it("ne pose que les questions utiles aux fiches en ligne, la taille toujours", () => {
    const seulementIa = ACTIONS.filter((a) => a.id === "recenser-ia");
    expect(questionsUtiles(seulementIa).map((q) => q.id)).toEqual(["taille", "ia"]);
    expect(questionsUtiles(ACTIONS).map((q) => q.id)).not.toContain("recrutement");
  });

  it("traduit les tranches de salariés en seuils", () => {
    expect(declencheursDe({ taille: ["50-99"] })).toEqual(new Set(["Toutes les entreprises", "50 salariés et plus"]));
    expect(declencheursDe({ taille: ["150-249"] })).toContain("150 salariés et plus");
    expect(declencheursDe({ taille: ["10-49"] })).not.toContain("50 salariés et plus");
  });

  it("un choix exclusif efface les autres, et inversement", () => {
    const ia = QUESTIONS.find((q) => q.id === "ia")!;
    expect(basculerReponse(ia, ["assistants", "chatbot"], "nulle-part")).toEqual(["nulle-part"]);
    expect(basculerReponse(ia, ["nulle-part"], "assistants")).toEqual(["assistants"]);
    expect(basculerReponse(ia, ["assistants"], "assistants")).toEqual([]);
    const taille = QUESTIONS.find((q) => q.id === "taille")!;
    expect(basculerReponse(taille, ["50-99"], "250")).toEqual(["250"]);
  });
});

describe("sujetsCouverts", () => {
  it("liste les réglementations des fiches en ligne, sans doublon", () => {
    expect(sujetsCouverts(ACTIONS.filter((a) => a.reglementation === "AI Act" || a.id === "cloud"))).toEqual(["AI Act", "Data Act"]);
  });
});

describe("mail au prestataire", () => {
  const actions = [
    { outils: ["ERP", "Fichier clients ou CRM"], aDemander: ["A ?", "B ?", "C ?", "D ?"] },
    { outils: ["ERP"], aDemander: ["B ?", "E ?", "F ?", "G ?"] },
    { outils: ["ERP"], aDemander: ["H ?"] },
    { outils: [], aDemander: ["Z ?"] },
    { outils: ["Logiciel de paie"], aDemander: [] },
  ];

  it("propose un destinataire par outil qui a des questions, et un dernier pour les fiches sans outil", () => {
    expect(destinataires(actions)).toEqual(["ERP", "Fichier clients ou CRM", "Autre prestataire"]);
  });

  it("réunit les questions sans doublon, trois par fiche et six au plus", () => {
    const { objet, corps } = composerMail("ERP", actions);
    expect(objet).toBe("Questions sur votre logiciel (ERP)");
    expect(corps).toContain("1. A ?\n2. B ?\n3. C ?\n4. E ?\n5. F ?\n6. G ?");
    expect(corps).not.toContain("D ?");
    expect(corps).not.toContain("7.");
  });

  it("n'envoie que les questions de l'outil choisi", () => {
    expect(composerMail("Autre prestataire", actions).corps).toContain("1. Z ?");
    expect(composerMail("Fichier clients ou CRM", actions).corps).not.toContain("E ?");
  });
});
