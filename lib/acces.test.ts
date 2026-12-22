import { describe, expect, it } from "vitest";
import { ACCUEIL_PRIVE, estIndexable, estPublic } from "./acces";

describe("estPublic (pages visibles sans mot de passe)", () => {
  it("ouvre l'accueil de la vitrine, le blog, ses articles et son flux, la page À propos, les mentions légales, le plan du site, le monogramme et le parcours", () => {
    for (const chemin of ["/", "/blog", "/blog/", "/blog/ai-act-assurance", "/blog/rss.xml", "/a-propos", "/mentions-legales", "/sitemap.xml", "/monogramme-pg.svg", "/parcours", "/calendrier-reglementaire", "/diagnostic", "/ia-et-donnees", "/llms.txt"]) {
      expect(estPublic(chemin), chemin).toBe(true);
    }
  });

  it("garde ouvertes la connexion et sa route", () => {
    expect(estPublic("/connexion")).toBe(true);
    expect(estPublic("/api/login")).toBe(true);
  });

  it("protège tout le reste, y compris les chemins qui ressemblent à /blog", () => {
    for (const chemin of ["/radar", "/radar/", "/veille", "/veille/abc", "/calendrier", "/calendrier/", "/calendrier-reglementaire/x", "/regles", "/fiches", "/relecture", "/relecture/x", "/relecture/diagnostic", "/relecture/ia", "/diagnostic/x", "/ia-et-donnees/x", "/blogue", "/blog-prive", "/api/revalidate", "/a-propos/../veille"]) {
      expect(estPublic(chemin), chemin).toBe(false);
    }
  });
});

describe("ACCUEIL_PRIVE (tableau de bord de la veille)", () => {
  it("est sur /radar et reste privé", () => {
    expect(ACCUEIL_PRIVE).toBe("/radar");
    expect(estPublic(ACCUEIL_PRIVE)).toBe(false);
  });
});

describe("estIndexable (pages proposées aux moteurs de recherche)", () => {
  it("propose la vitrine", () => {
    for (const chemin of ["/", "/blog", "/blog/un-article", "/parcours", "/a-propos", "/mentions-legales"]) expect(estIndexable(chemin), chemin).toBe(true);
  });

  it("écarte la connexion, les routes d'API et l'espace privé", () => {
    for (const chemin of ["/connexion", "/api/login", "/radar", "/relecture/x", "/veille"]) expect(estIndexable(chemin), chemin).toBe(false);
  });
});
