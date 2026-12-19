import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

// Seules les pages de la vitrine (accueil, blog, parcours, calendrier réglementaire, À propos, mentions légales) sont indexables ; l'espace privé ne l'est pas.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/$", "/blog", "/parcours", "/calendrier-reglementaire", "/a-propos", "/mentions-legales"], disallow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
