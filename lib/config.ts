// Identifiants des sources de données Notion (SPECIFICATIONS.md §14).
export const DATA_SOURCES = {
  veille: "0e0d1142-dd37-485c-9b9a-5a81297fe05a",
  sources: "bf49b3d4-9111-41db-a4da-53ff30b10dec",
  echeances: "4f13f344-aea7-4a81-aba6-f5a14b21e09b",
  impacts: "64eabb90-48fe-4ad4-ac2d-97b2b85b7bb5",
  regles: "a2a82ac9-b5cc-4c91-948b-16279dde5ee4",
  articles: "df8e3e65-e829-49d7-bb7e-150fbafcb3dd",
  // Second cerveau, lus pour la carte du parcours (champs filtrés dans lib/parcours.ts).
  competences: "4229725b-2765-8181-a353-000b7d0b6ed3",
  missions: "4219725b-2765-811d-b71a-000ba63b91d0",
} as const;

// Page Notion « À propos » du blog public (enfant de la page racine Radar Data Assurance).
export const PAGE_A_PROPOS = "4039725b-2765-812e-b9d1-e570ce328373";

export const SITE_URL = "https://paul-girardeau.vercel.app";

// Profil LinkedIn public de Paul : contact pour les droits sur les données (mentions légales) et identité de l'auteur (données structurées). null tant qu'il n'est pas renseigné.
export const PROFIL_LINKEDIN: string | null = "https://www.linkedin.com/in/paulgirardeau/";

// Seuls ces statuts sont visibles sur le site.
export const STATUTS_VISIBLES = ["Retenu", "Lu"] as const;

export const PILIERS = ["Data gouvernance", "IA", "Assurance de personnes"] as const;

export const REVALIDATE_SECONDS = 3600;
export const NOTION_CACHE_TAG = "notion";
