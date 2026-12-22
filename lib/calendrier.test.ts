import { describe, expect, it } from "vitest";
import { article, echeance, impact, regle } from "@/tests/fabriques";
import { acteursPresents, choisirProfil, construireFrise, construireFrisePublique, filtrerFrise, impactsDeVeille, lireLignes, phraseProfil, PROFILS, prochaineEcheance, repartirImpacts } from "./calendrier";

describe("construireFrise", () => {
  it("rattache un impact relié depuis la fiche de l'impact seulement", () => {
    const frise = construireFrise(
      [echeance({ id: "e1" })],
      [impact({ id: "i1", echeanceIds: ["e1"] })],
      [], [],
    );
    expect(frise[0].impacts.map((i) => i.id)).toEqual(["i1"]);
  });

  it("rattache un impact relié depuis la fiche de l'échéance seulement", () => {
    const frise = construireFrise([echeance({ id: "e1", impactIds: ["i1"] })], [impact({ id: "i1" })], [], []);
    expect(frise[0].impacts.map((i) => i.id)).toEqual(["i1"]);
  });

  it("n'affiche qu'une fois un impact relié des deux côtés", () => {
    const frise = construireFrise(
      [echeance({ id: "e1", impactIds: ["i1"] })],
      [impact({ id: "i1", echeanceIds: ["e1"] })],
      [], [],
    );
    expect(frise[0].impacts).toHaveLength(1);
  });

  it("ignore un impact relié mais absent de la base (non partagé ou supprimé)", () => {
    const frise = construireFrise([echeance({ id: "e1", impactIds: ["inconnu"] })], [], [], []);
    expect(frise[0].impacts).toEqual([]);
  });

  it("écarte les échéances sans date et trie les autres de la plus proche à la plus lointaine", () => {
    const frise = construireFrise(
      [
        echeance({ id: "tard", date: "2028-08-02" }),
        echeance({ id: "sans-date", date: null }),
        echeance({ id: "tot", date: "2025-02-02" }),
      ],
      [], [], [],
    );
    expect(frise.map((j) => j.id)).toEqual(["tot", "tard"]);
  });

  it("joint à chaque impact ses règles de gestion, sans les règles inconnues", () => {
    const frise = construireFrise(
      [echeance({ id: "e1" })],
      [impact({ id: "i1", echeanceIds: ["e1"], regleIds: ["r1", "supprimee"] })],
      [regle({ id: "r1", regle: "PASS de la bonne année", criticite: "C1" })],
      [],
    );
    expect(frise[0].impacts[0].regles).toEqual([
      expect.objectContaining({ id: "r1", regle: "PASS de la bonne année", criticite: "C1" }),
    ]);
  });

  it("ne cite que les articles de veille visibles sur le site", () => {
    // La liste fournie ne contient que les articles Retenu ou Lu : un article à trier en est absent.
    const frise = construireFrise(
      [echeance({ id: "e1", veilleIds: ["visible", "a-trier"] })],
      [], [],
      [article({ id: "visible", titre: "Omnibus numérique" })],
    );
    expect(frise[0].veille).toEqual([{ id: "visible", titre: "Omnibus numérique" }]);
  });
});

describe("impactsDeVeille", () => {
  it("réunit les impacts reliés depuis l'article et depuis la fiche de l'impact, sans doublon", () => {
    const impacts = [
      impact({ id: "depuis-article" }),
      impact({ id: "depuis-impact", veilleIds: ["a1"] }),
      impact({ id: "des-deux-cotes", veilleIds: ["a1"] }),
      impact({ id: "autre-article", veilleIds: ["a2"] }),
    ];
    const lies = impactsDeVeille({ id: "a1", impactIds: ["depuis-article", "des-deux-cotes"] }, impacts, []);
    expect(lies.map((i) => i.id).sort()).toEqual(["depuis-article", "depuis-impact", "des-deux-cotes"]);
  });
});

describe("construireFrisePublique (liste blanche de la vitrine)", () => {
  const echeances = [echeance({ id: "e1", impactIds: ["valide", "a-relire"], veilleIds: ["v1"], piliers: ["IA"] })];
  const impacts = [
    impact({ id: "valide", statut: "Validé", description: "Impact relu", regleIds: ["r1"], veilleIds: ["v1"], branches: ["Santé collective"] }),
    impact({ id: "a-relire", statut: "À relire", intitule: "IMPACT NON RELU" }),
  ];

  it("ne publie que les impacts au statut Validé", () => {
    const frise = construireFrisePublique(echeances, impacts);
    expect(frise[0].impacts.map((i) => i.id)).toEqual(["valide"]);
  });

  it("rattache un impact validé relié depuis la fiche de l'impact seulement", () => {
    const frise = construireFrisePublique([echeance({ id: "e1" })], [impact({ id: "i1", statut: "Validé", echeanceIds: ["e1"] })]);
    expect(frise[0].impacts.map((i) => i.id)).toEqual(["i1"]);
  });

  it("ne transmet ni les relations vers les règles et la veille, ni les impacts non relus", () => {
    const json = JSON.stringify(construireFrisePublique(echeances, impacts));
    for (const prive of ["IMPACT NON RELU", "r1", "v1", "a-relire"]) {
      expect(json, prive).not.toContain(prive);
    }
  });

  it("ne garde que les champs autorisés de l'échéance et de l'impact", () => {
    const [jalon] = construireFrisePublique(echeances, impacts);
    expect(Object.keys(jalon).sort()).toEqual(
      ["acteurs", "date", "dateInitiale", "id", "impactAssurance", "impactEntreprises", "impactEntreprisesValide", "impactIds", "impacts", "intitule", "piliers", "reglementation", "slug", "sourceOfficielle", "statut", "veille", "veilleIds"].sort(),
    );
    expect(jalon.impactIds).toEqual([]);
    expect(jalon.veilleIds).toEqual([]);
    expect(jalon.veille).toEqual([]);
    expect(Object.keys(jalon.impacts[0]).sort()).toEqual(
      ["aDemander", "aFaire", "acteurs", "branches", "declencheurs", "description", "domaines", "echeanceIds", "effort", "fonctions", "id", "intitule", "nature", "ordre", "outils", "quiEstConcerne", "regles", "risque", "statut", "types", "veilleIds"].sort(),
    );
    expect(jalon.impacts[0]).toMatchObject({ regles: [], echeanceIds: [], veilleIds: [], statut: null, description: "Impact relu", branches: ["Santé collective"] });
  });

  it("publie les acteurs concernés, et l'impact pour les entreprises seulement une fois validé", () => {
    const frise = construireFrisePublique(
      [
        echeance({ id: "brouillon", acteurs: ["PME", "ETI"], impactEntreprises: "BROUILLON NON RELU", impactEntreprisesValide: false }),
        echeance({ id: "valide", impactEntreprises: "Toute PME doit recevoir des factures électroniques.", impactEntreprisesValide: true }),
      ],
      [],
    );
    expect(frise[0].acteurs).toEqual(["PME", "ETI"]);
    expect(frise[0].impactEntreprises).toBe("");
    expect(JSON.stringify(frise)).not.toContain("BROUILLON NON RELU");
    expect(frise[1].impactEntreprises).toBe("Toute PME doit recevoir des factures électroniques.");
  });

  it("présente une échéance « À vérifier » comme une date estimée", () => {
    const frise = construireFrisePublique([echeance({ id: "e1", statut: "À vérifier" }), echeance({ id: "e2", statut: "Reportée" })], []);
    expect(frise.map((j) => j.statut)).toEqual(["Date estimée", "Reportée"]);
  });

  it("écarte les échéances sans date et trie les autres chronologiquement", () => {
    const frise = construireFrisePublique(
      [echeance({ id: "tard", date: "2028-08-02" }), echeance({ id: "sans-date", date: null }), echeance({ id: "tot", date: "2025-02-02" })],
      [],
    );
    expect(frise.map((j) => j.id)).toEqual(["tot", "tard"]);
  });
});

describe("prochaineEcheance (accueil de la vitrine)", () => {
  const jalons = [
    { ...echeance({ id: "passee", date: "2026-06-30" }), impacts: [], veille: [] },
    { ...echeance({ id: "lointaine", date: "2027-08-02" }), impacts: [], veille: [] },
    { ...echeance({ id: "sans-date", date: null }), impacts: [], veille: [] },
    { ...echeance({ id: "proche", date: "2027-01-17" }), impacts: [], veille: [] },
  ];

  it("retient l'échéance datée la plus proche à venir, même si la liste n'est pas triée", () => {
    expect(prochaineEcheance(jalons, "2026-12-20")?.id).toBe("proche");
  });

  it("compte une échéance du jour comme à venir", () => {
    expect(prochaineEcheance(jalons, "2027-01-17")?.id).toBe("proche");
  });

  it("ne renvoie rien quand tout est passé", () => {
    expect(prochaineEcheance(jalons, "2028-01-01")).toBeNull();
  });
});

describe("filtres de la frise", () => {
  const jalons = [
    { ...echeance({ id: "assur", reglementation: "DORA", piliers: ["Data gouvernance"], acteurs: ["Assureurs", "Banques"] }), impacts: [], veille: [] },
    { ...echeance({ id: "pme", reglementation: "Facturation électronique", piliers: ["Data gouvernance"], acteurs: ["TPE", "PME", "ETI"] }), impacts: [], veille: [] },
    { ...echeance({ id: "ia", reglementation: "AI Act", piliers: ["IA"], acteurs: [] }), impacts: [], veille: [] },
  ];
  const aucun = { reglementations: [], piliers: [], acteurs: [] };

  it("propose les acteurs présents, du plus grand au plus petit, quel que soit l'ordre de saisie", () => {
    expect(acteursPresents(jalons)).toEqual(["Assureurs", "Banques", "ETI", "PME", "TPE"]);
  });

  it("sans filtre, montre tout", () => {
    expect(filtrerFrise(jalons, aucun).map((j) => j.id)).toEqual(["assur", "pme", "ia"]);
  });

  it("filtre par acteur concerné", () => {
    expect(filtrerFrise(jalons, { ...aucun, acteurs: ["PME"] }).map((j) => j.id)).toEqual(["pme"]);
    expect(filtrerFrise(jalons, { ...aucun, acteurs: ["PME", "Banques"] }).map((j) => j.id)).toEqual(["assur", "pme"]);
  });

  it("combine les familles de filtres (et), chaque famille en « ou »", () => {
    expect(filtrerFrise(jalons, { ...aucun, piliers: ["Data gouvernance"], acteurs: ["Assureurs"] }).map((j) => j.id)).toEqual(["assur"]);
    expect(filtrerFrise(jalons, { ...aucun, reglementations: ["AI Act"], acteurs: ["PME"] })).toEqual([]);
  });
});

describe("fiches pratiques des impacts", () => {
  it("lit une liste saisie une action par ligne, sans puces ni numéros ni lignes vides", () => {
    expect(lireLignes("1. Vérifier le SIREN\n\n- Choisir une plateforme\n• Tester un envoi  \n2) Archiver")).toEqual([
      "Vérifier le SIREN", "Choisir une plateforme", "Tester un envoi", "Archiver",
    ]);
    expect(lireLignes("")).toEqual([]);
  });

  const lie = (id: string, acteurs: string[]) => ({ ...impact({ id, acteurs }), regles: [] });

  it("sépare les impacts pour les entreprises de ceux chez l'assureur", () => {
    const { entreprises, assureurs } = repartirImpacts([lie("pme", ["PME", "TPE"]), lie("assur", ["Assureurs"]), lie("ancien", [])], []);
    expect(entreprises.map((i) => i.id)).toEqual(["pme"]);
    expect(assureurs.map((i) => i.id)).toEqual(["assur", "ancien"]); // un impact sans acteur date d'avant : il est côté assureur
  });

  it("ne garde que les fiches du profil choisi dans « Vous êtes »", () => {
    const impacts = [lie("pme", ["PME"]), lie("eti", ["ETI", "Grandes entreprises"]), lie("assur", ["Assureurs"])];
    expect(repartirImpacts(impacts, ["ETI"]).entreprises.map((i) => i.id)).toEqual(["eti"]);
    expect(repartirImpacts(impacts, ["Assureurs"]).entreprises).toEqual([]);
    expect(repartirImpacts(impacts, ["Assureurs"]).assureurs.map((i) => i.id)).toEqual(["assur"]);
  });

  it("publie les champs de la fiche pratique d'un impact validé", () => {
    const [jalon] = construireFrisePublique([echeance({ id: "e1" })], [
      impact({ id: "i1", statut: "Validé", echeanceIds: ["e1"], acteurs: ["PME"], outils: ["Logiciel de facturation"], quiEstConcerne: "Toute PME",
        aFaire: ["Choisir une plateforme"], aDemander: ["Êtes-vous raccordé ?"], risque: "Factures rejetées" }),
    ]);
    expect(jalon.impacts[0]).toMatchObject({ acteurs: ["PME"], outils: ["Logiciel de facturation"], quiEstConcerne: "Toute PME",
      aFaire: ["Choisir une plateforme"], aDemander: ["Êtes-vous raccordé ?"], risque: "Factures rejetées" });
  });
});

describe("choix du profil « Vous êtes »", () => {
  it("ne garde qu'un profil à la fois et le retire au second clic", () => {
    expect(choisirProfil([], "PME")).toEqual(["PME"]);
    expect(choisirProfil(["PME"], "ETI")).toEqual(["ETI"]);
    expect(choisirProfil(["PME"], "PME")).toEqual([]);
  });

  it("présente les tailles d'entreprise avant les acteurs financiers, avec un libellé pour chaque acteur", () => {
    expect(Object.keys(PROFILS)).toEqual(["Grandes entreprises", "ETI", "PME", "TPE", "Assureurs", "Banques"]);
    expect(PROFILS.PME).toEqual({ libelle: "Une PME", taille: "10 à 249 salariés" });
    expect(PROFILS.Assureurs.taille).toBeUndefined();
  });

  it("dit combien d'échéances concernent le profil choisi", () => {
    expect(phraseProfil("PME", 1)).toBe("1 échéance concerne une PME.");
    expect(phraseProfil("Grandes entreprises", 7)).toBe("7 échéances concernent une grande entreprise.");
    expect(phraseProfil("TPE", 0)).toBe("Aucune échéance ne concerne une TPE pour ces filtres.");
  });
});
