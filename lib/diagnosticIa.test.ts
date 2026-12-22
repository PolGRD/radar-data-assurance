import { describe, expect, it } from "vitest";
import { composerMessages, constats, lireReponses, planIa, QUESTIONS_IA, questionsIa } from "./diagnosticIa";
import type { Reponses } from "./questionnaire";

// Une PME bien tenue : licence d'entreprise, règle connue, contrat lu, sortie testée.
const ORDONNEE: Reponses = {
  usage: ["organise"], comptes: ["licence"], regle: ["connue"], donnees: ["banales"], destination: ["verifie"], pays: ["europe"], sortie: ["teste"],
};
const ids = (r: Reponses) => {
  const { premieres, ensuite } = planIa(r);
  return [...premieres, ...ensuite].map((a) => a.id);
};

describe("questionsIa", () => {
  it("pose les sept questions quand l'IA est utilisée", () => {
    expect(questionsIa({ usage: ["chacun"] }).map((q) => q.id)).toEqual(["usage", "comptes", "regle", "donnees", "destination", "pays", "sortie"]);
  });
  it("ne demande ni les comptes ni les données à qui n'utilise pas l'IA", () => {
    expect(questionsIa({ usage: ["non"] }).map((q) => q.id)).toEqual(["usage", "regle", "pays", "sortie"]);
  });
  it("ne demande pas les comptes à qui ne sait pas si l'IA est utilisée", () => {
    expect(questionsIa({ usage: ["ne-sait-pas"] }).map((q) => q.id)).not.toContain("comptes");
  });
  it("oublie la réponse à une question devenue inutile", () => {
    expect(lireReponses({ ...ORDONNEE, usage: ["non"], donnees: ["clients"] }).a("donnees", "clients")).toBe(false);
  });
});

describe("planIa", () => {
  it("ne propose rien à une entreprise déjà en ordre", () => {
    expect(ids(ORDONNEE)).toEqual([]);
  });
  it("met en premier l'arrêt des données de clients dans des comptes personnels", () => {
    const { premieres } = planIa({ ...ORDONNEE, usage: ["chacun"], comptes: ["personnels"], regle: ["non"], donnees: ["clients"], destination: ["non"] });
    expect(premieres.map((a) => a.id)).toEqual(["proteger", "compte", "contrat"]);
    expect(premieres[0].raisons).toEqual(["des données de clients ont pu être copiées dans un outil d'IA", "des comptes personnels ou gratuits sont utilisés"]);
  });
  it("laisse travailler avec des données de clients sous licence et contrat vérifié", () => {
    expect(ids({ ...ORDONNEE, donnees: ["clients", "salaries"] })).not.toContain("proteger");
  });
  it("commence par recenser quand le dirigeant ne sait pas", () => {
    const { premieres } = planIa({ ...ORDONNEE, usage: ["ne-sait-pas"], regle: ["non"], donnees: ["ne-sait-pas"], destination: ["non"] });
    expect(premieres[0].id).toBe("recenser");
  });
  it("ne traite pas un fournisseur américain comme un problème sans données sensibles", () => {
    expect(ids({ ...ORDONNEE, pays: ["etats-unis"] })).not.toContain("controle");
    expect(ids({ ...ORDONNEE, pays: ["etats-unis"], donnees: ["savoir-faire"] })).toContain("controle");
  });
  it("propose un essai de sortie même avec un fournisseur français", () => {
    expect(ids({ ...ORDONNEE, sortie: ["non"] })).toEqual(["sortie"]);
  });
  it("donne trois premières actions au plus, chacune avec sa raison, pour toutes les réponses possibles", () => {
    const combinaisons = QUESTIONS_IA.reduce<Reponses[]>((acc, q) => acc.flatMap((r) => q.options.map((o) => ({ ...r, [q.id]: [o.id] }))), [{}]);
    for (const r of combinaisons) {
      const { premieres, ensuite } = planIa(r);
      expect(premieres.length).toBeLessThanOrEqual(3);
      if (ensuite.length) expect(premieres.length).toBe(3);
      for (const a of [...premieres, ...ensuite]) expect(a.raisons.length, `${a.id} ${JSON.stringify(r)}`).toBeGreaterThan(0);
      expect(constats(r)).toHaveLength(3);
    }
  });
});

describe("composerMessages", () => {
  it("prépare le message aux équipes et les questions au fournisseur selon les actions", () => {
    const r = { ...ORDONNEE, usage: ["ne-sait-pas"], donnees: ["ne-sait-pas"], destination: ["non"], sortie: ["non"] };
    const messages = composerMessages(planIa(r));
    expect(messages.map((m) => m.libelle)).toEqual(["À vos équipes", "À votre fournisseur"]);
    expect(messages[1].corps).toContain("récupérer toutes nos données");
  });
  it("ne propose aucun message quand rien n'est à demander", () => {
    expect(composerMessages(planIa(ORDONNEE))).toEqual([]);
  });
});

it("n'emploie pas de vocabulaire d'offre (ADR 0002)", () => {
  const tout = JSON.stringify([QUESTIONS_IA, planIa({ usage: ["chacun"], comptes: ["personnels"], regle: ["non"], donnees: ["clients", "savoir-faire"], destination: ["non"], pays: ["etats-unis"], sortie: ["non"] })]);
  expect(tout).not.toMatch(/tarif|devis|accompagn|prestation|contactez/i);
});
