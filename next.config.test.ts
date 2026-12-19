import { describe, expect, it } from "vitest";
import nextConfig from "./next.config";

describe("next.config", () => {
  it("n'envoie pas de consigne noindex à toutes les pages (la vitrine doit être indexable, voir proxy.ts)", async () => {
    const regles = (await nextConfig.headers?.()) ?? [];
    const noindexPartout = regles.some((r) => r.headers.some((h) => h.key.toLowerCase() === "x-robots-tag" && /noindex/.test(h.value)));
    expect(noindexPartout).toBe(false);
  });
});
