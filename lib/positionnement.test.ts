import { describe, expect, it } from "vitest";
import { fluxRss } from "./articles";
import * as positionnement from "./positionnement";
import { llmsTxt } from "./referencement";

const textes = Object.entries(positionnement).map(([nom, valeur]) => [nom, [valeur].flat().join(" ")] as const);

describe("positionnement de la vitrine", () => {
  it.each(textes)("%s ne propose ni service ni tarif (ADR 0002)", (_, texte) => {
    expect(texte).not.toMatch(/freelance|tarif|devis|\boffres?\b|j'aide|j'accompagne|disponible|contactez|rendez-vous/i);
  });

  it.each(textes.filter(([nom]) => nom.startsWith("DESCRIPTION")))("%s tient dans un résultat de recherche", (_, texte) => {
    expect(texte.length).toBeLessThanOrEqual(160);
  });

  it("garde l'assurance comme spécialité", () => {
    expect(positionnement.PRESENTATION).toContain("assureurs");
    expect(positionnement.DOMAINES).toContain("Assurance de personnes");
  });

  it("est repris par le flux RSS et par llms.txt", () => {
    expect(llmsTxt([])).toContain(positionnement.DESCRIPTION_SITE);
    expect(fluxRss([], "https://exemple.fr")).toContain("<description>Données, IA et réglementation");
  });
});
