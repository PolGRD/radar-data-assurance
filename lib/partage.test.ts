import { describe, expect, it } from "vitest";
import { SITE_URL } from "./config";
import { liensPartage } from "./partage";

const article = { titre: "Porte & fenêtre : l'IA à 100 % ?", adresse: "vieux-logiciel" };
const url = `${SITE_URL}/blog/vieux-logiciel`;
const { services, ...partage } = liensPartage(article);
const lien = (nom: string) => new URL(services.find((s) => s.nom === nom)!.href);

describe("liensPartage", () => {
  it("donne l'adresse publique de l'article", () => {
    expect(partage.url).toBe(url);
  });

  it("transmet l'adresse à LinkedIn", () => {
    expect(lien("LinkedIn").searchParams.get("url")).toBe(url);
  });

  it("garde le titre intact, même avec « & », « % » et « ? »", () => {
    expect(lien("WhatsApp").searchParams.get("text")).toBe(`${article.titre}\n${url}`);
    expect(lien("E-mail").searchParams.get("subject")).toBe(article.titre);
    expect(lien("E-mail").searchParams.get("body")).toBe(`${article.titre}\n${url}`);
  });

  it("n'ajoute aucun paramètre de suivi", () => {
    expect(services.map((s) => s.href).join()).not.toContain("utm_");
  });
});
