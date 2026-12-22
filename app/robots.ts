import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

// Seules les pages de la vitrine (accueil, blog, parcours, calendrier réglementaire, diagnostic, À propos, mentions légales, llms.txt) sont indexables ; l'espace privé ne l'est pas.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/$", "/blog", "/parcours", "/calendrier-reglementaire", "/diagnostic", "/ia-et-donnees", "/a-propos", "/mentions-legales", "/llms.txt"], disallow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
