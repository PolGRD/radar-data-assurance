import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { estPublic } from "./acces";
import { SITE_URL } from "./config";
import { imageSchema, SCHEMAS, schemaDepuisUrl } from "./schemas";

describe("schemaDepuisUrl", () => {
  it("reconnaît l'image d'un schéma du site", () => {
    expect(schemaDepuisUrl(`${SITE_URL}/schemas/trois-chemins.png`)).toBe("trois-chemins");
  });

  it("laisse les autres images telles quelles", () => {
    expect(schemaDepuisUrl(undefined)).toBeNull();
    expect(schemaDepuisUrl(`${SITE_URL}/schemas/inconnu.png`)).toBeNull();
    expect(schemaDepuisUrl("https://exemple.fr/schemas/trois-chemins.png")).toBeNull();
  });
});

describe("images des schémas", () => {
  it.each(SCHEMAS)("%s : le fichier existe et s'ouvre sans mot de passe", (nom) => {
    expect(existsSync(`public${imageSchema(nom)}`)).toBe(true);
    expect(estPublic(imageSchema(nom))).toBe(true);
  });

  it("n'ouvre rien d'autre dans le dossier", () => {
    expect(estPublic("/schemas/inconnu.png")).toBe(false);
  });
});
