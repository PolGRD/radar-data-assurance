import { describe, expect, it } from "vitest";
import { article, echeance, impact, regle } from "@/tests/fabriques";
import { construireFrise, construireFrisePublique, impactsDeVeille, prochaineEcheance } from "./calendrier";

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
      ["date", "dateInitiale", "id", "impactAssurance", "impactIds", "impacts", "intitule", "piliers", "reglementation", "slug", "sourceOfficielle", "statut", "veille", "veilleIds"].sort(),
    );
    expect(jalon.impactIds).toEqual([]);
    expect(jalon.veilleIds).toEqual([]);
    expect(jalon.veille).toEqual([]);
    expect(Object.keys(jalon.impacts[0]).sort()).toEqual(
      ["branches", "description", "domaines", "echeanceIds", "effort", "fonctions", "id", "intitule", "regles", "statut", "types", "veilleIds"].sort(),
    );
    expect(jalon.impacts[0]).toMatchObject({ regles: [], echeanceIds: [], veilleIds: [], statut: null, description: "Impact relu", branches: ["Santé collective"] });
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
