import { describe, expect, it } from "vitest";
import { tailleTitreApercu } from "./apercu";

describe("tailleTitreApercu", () => {
  it("réduit le titre à mesure qu'il s'allonge", () => {
    const tailles = [20, 70, 110, 200].map((n) => tailleTitreApercu("a".repeat(n)));
    expect(tailles).toEqual([...tailles].sort((a, b) => b - a));
    expect(new Set(tailles).size).toBe(4);
  });
});
