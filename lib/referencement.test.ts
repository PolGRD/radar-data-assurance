import { describe, expect, it } from "vitest";
import { articleJsonLd, llmsTxt, personneJsonLd, serialiserJsonLd } from "./referencement";
import type { ArticleBlog } from "./types";

const article: ArticleBlog = {
  id: "a1", titre: "Le lineage du travail", slug: "lineage", adresse: "le-lineage-du-travail", statut: "Publié", date: "2026-12-19",
  resume: "Ce que les labos achètent.", piliers: ["Data gouvernance", "IA"], tags: [], couverture: null,
  creation: "2026-12-18T10:00:00.000Z", notionUrl: "https://www.notion.so/a1", competenceIds: [],
};

describe("personneJsonLd (l'auteur du site pour les moteurs et les agents IA)", () => {
  it("décrit Paul Girardeau sans mention commerciale", () => {
    const p = personneJsonLd(null);
    expect(p["@type"]).toBe("Person");
    expect(p.name).toBe("Paul Girardeau");
    expect(p.url).toBe("https://paul-girardeau.vercel.app");
    expect(JSON.stringify(p)).not.toMatch(/freelance|tarif|offre/i);
    expect(p.sameAs).toBeUndefined();
  });

  it("ajoute le profil LinkedIn quand il est renseigné", () => {
    expect(personneJsonLd("https://www.linkedin.com/in/x").sameAs).toEqual(["https://www.linkedin.com/in/x"]);
  });
});

describe("articleJsonLd (fiche d'un article)", () => {
  it("reprend titre, résumé, date, adresse et auteur, sans l'identifiant ni le lien Notion", () => {
    const a = articleJsonLd(article);
    expect(a).toMatchObject({
      "@type": "BlogPosting", headline: "Le lineage du travail", description: "Ce que les labos achètent.", datePublished: "2026-12-19",
      url: "https://paul-girardeau.vercel.app/blog/le-lineage-du-travail", inLanguage: "fr-FR", keywords: "Data gouvernance, IA",
    });
    expect(a.author).toMatchObject({ "@type": "Person", name: "Paul Girardeau" });
    expect(JSON.stringify(a)).not.toContain("notion.so");
  });
});

describe("serialiserJsonLd", () => {
  it("neutralise les chevrons pour qu'un texte Notion ne puisse pas fermer la balise script", () => {
    expect(serialiserJsonLd({ t: "</script><b>" })).toBe('{"t":"\\u003c/script>\\u003cb>"}');
  });
});

describe("llmsTxt (présentation du site pour les agents IA)", () => {
  it("présente le site, ses pages principales et les articles publiés, avec leur adresse complète", () => {
    const t = llmsTxt([article]);
    expect(t.startsWith("# Paul Girardeau\n")).toBe(true);
    expect(t).toContain("https://paul-girardeau.vercel.app/blog/le-lineage-du-travail");
    expect(t).toContain("[Le lineage du travail]");
    expect(t).toContain("https://paul-girardeau.vercel.app/calendrier-reglementaire");
    expect(t).toContain("https://paul-girardeau.vercel.app/diagnostic");
    expect(t).toContain("https://paul-girardeau.vercel.app/ia-et-donnees");
    expect(t).not.toMatch(/\/radar|\/veille|connexion/);
  });

  it("reste valable sans article publié", () => {
    expect(llmsTxt([])).toContain("Aucun article publié pour l'instant.");
  });
});
