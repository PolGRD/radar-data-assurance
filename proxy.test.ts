import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSessionToken, SESSION_COOKIE } from "@/lib/auth";
import { proxy } from "./proxy";

const SITE = "https://radar.example";

function requete(chemin: string, jeton?: string): NextRequest {
  return new NextRequest(`${SITE}${chemin}`, { headers: jeton ? { cookie: `${SESSION_COOKIE}=${jeton}` } : {} });
}

// NextResponse.next() se reconnaît à son en-tête x-middleware-next.
const laissePasser = (r: Response) => r.headers.get("x-middleware-next") === "1";

beforeEach(() => {
  vi.stubEnv("AUTH_SECRET", "secret-de-test");
  vi.stubEnv("SITE_PASSWORD", "mot-de-passe-de-test");
});
afterEach(() => vi.unstubAllEnvs());

describe("garde d'accès", () => {
  it("laisse toujours passer la page de connexion et l'envoi du mot de passe", async () => {
    expect(laissePasser(await proxy(requete("/connexion")))).toBe(true);
    expect(laissePasser(await proxy(requete("/api/login")))).toBe(true);
  });

  it("redirige un visiteur non connecté vers la connexion, en mémorisant la page demandée", async () => {
    const r = await proxy(requete("/veille?pilier=IA"));
    expect(r.status).toBe(307);
    const cible = new URL(r.headers.get("location")!);
    expect(cible.pathname).toBe("/connexion");
    expect(cible.searchParams.get("next")).toBe("/veille?pilier=IA");
  });

  it("envoie vers la connexion un visiteur qui demande le tableau de bord, puis l'y ramène", async () => {
    const cible = new URL((await proxy(requete("/radar"))).headers.get("location")!);
    expect(cible.pathname).toBe("/connexion");
    expect(cible.searchParams.get("next")).toBe("/radar");
  });

  it("laisse passer un visiteur non connecté sur les pages publiques", async () => {
    for (const chemin of ["/", "/blog", "/blog/un-article", "/blog/rss.xml", "/mentions-legales"]) {
      expect(laissePasser(await proxy(requete(chemin))), chemin).toBe(true);
    }
  });

  it("garde privée la relecture des articles non publiés", async () => {
    expect(new URL((await proxy(requete("/relecture/un-article"))).headers.get("location")!).pathname).toBe("/connexion");
  });

  it("répond 401 aux appels d'API non connectés, sans redirection", async () => {
    const r = await proxy(requete("/api/revalidate"));
    expect(r.status).toBe(401);
    expect(r.headers.get("location")).toBeNull();
  });

  it("laisse passer un visiteur connecté", async () => {
    const jeton = await createSessionToken();
    expect(laissePasser(await proxy(requete("/calendrier", jeton)))).toBe(true);
    expect(laissePasser(await proxy(requete("/api/revalidate", jeton)))).toBe(true);
  });

  it("redirige un visiteur dont le cookie est falsifié", async () => {
    const r = await proxy(requete("/regles", "9999999999.faux"));
    expect(new URL(r.headers.get("location")!).pathname).toBe("/connexion");
  });
});

describe("consigne aux moteurs de recherche (X-Robots-Tag)", () => {
  const consigne = (r: Response) => r.headers.get("x-robots-tag");

  it("laisse indexer les pages de la vitrine", async () => {
    for (const chemin of ["/", "/blog", "/blog/un-article", "/parcours", "/a-propos", "/mentions-legales", "/sitemap.xml"]) {
      expect(consigne(await proxy(requete(chemin))), chemin).toBeNull();
    }
  });

  it("interdit l'indexation de l'espace privé, connecté ou non, et de la connexion", async () => {
    const jeton = await createSessionToken();
    for (const r of [
      await proxy(requete("/radar")),
      await proxy(requete("/relecture/un-article", jeton)),
      await proxy(requete("/veille", jeton)),
      await proxy(requete("/api/revalidate")),
      await proxy(requete("/connexion")),
    ]) {
      expect(consigne(r)).toBe("noindex, nofollow");
    }
  });
});
