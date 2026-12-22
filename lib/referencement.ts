// Ce que les moteurs de recherche et les agents IA lisent de la vitrine : données structurées (schema.org) et llms.txt.
// Logique pure, sans Notion : les pages lui passent les articles déjà filtrés par lib/vitrine.
import { dateArticle } from "./articles";
import { SITE_URL } from "./config";
import type { ArticleBlog } from "./types";

const NOM = "Paul Girardeau";
const DOMAINES = ["Gouvernance des données", "Intelligence artificielle", "Assurance de personnes"];

const PAGES = [
  { chemin: "/blog", titre: "Articles", texte: "Analyses sur la gouvernance des données, l'IA et l'assurance de personnes." },
  { chemin: "/calendrier-reglementaire", titre: "Calendrier réglementaire", texte: "Échéances réglementaires de l'assurance de personnes et leurs effets sur les données de l'assureur." },
  { chemin: "/diagnostic", titre: "Diagnostic réglementaire", texte: "Quelques questions pour connaître les premières actions data et IA d'une PME ou d'une ETI." },
  { chemin: "/parcours", titre: "Parcours", texte: "Domaines de compétence et terrains d'exercice." },
  { chemin: "/a-propos", titre: "À propos", texte: "Présentation de l'auteur." },
];

export function personneJsonLd(linkedin: string | null) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: NOM,
    url: SITE_URL,
    jobTitle: "Consultant en gouvernance des données",
    knowsAbout: DOMAINES,
    ...(linkedin ? { sameAs: [linkedin] } : {}),
  };
}

export function articleJsonLd(article: ArticleBlog) {
  const url = `${SITE_URL}/blog/${article.adresse}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.titre,
    ...(article.resume ? { description: article.resume } : {}),
    datePublished: dateArticle(article),
    url,
    mainEntityOfPage: url,
    inLanguage: "fr-FR",
    ...(article.piliers.length ? { keywords: article.piliers.join(", ") } : {}),
    ...(article.couverture ? { image: article.couverture } : {}),
    author: { "@type": "Person", name: NOM, url: SITE_URL },
  };
}

// Un texte venu de Notion ne doit jamais pouvoir fermer la balise <script> qui porte le JSON.
export function serialiserJsonLd(donnees: object): string {
  return JSON.stringify(donnees).replace(/</g, "\\u003c");
}

export function llmsTxt(articles: ArticleBlog[]): string {
  const lignes = [
    `# ${NOM}`,
    "",
    `> Site personnel de ${NOM}, consultant en gouvernance des données. Analyses sur la gouvernance des données, l'intelligence artificielle et l'assurance de personnes (prévoyance et santé), écrites à titre personnel. Site en français, sans publicité ni activité commerciale.`,
    "",
    "Les textes peuvent être cités avec un lien vers l'article d'origine.",
    "",
    "## Pages principales",
    "",
    ...PAGES.map((p) => `- [${p.titre}](${SITE_URL}${p.chemin}): ${p.texte}`),
    "",
    "## Articles",
    "",
    ...(articles.length
      ? articles.map((a) => `- [${a.titre}](${SITE_URL}/blog/${a.adresse})${a.resume ? `: ${a.resume}` : ""}`)
      : ["Aucun article publié pour l'instant."]),
    "",
    "## Autres",
    "",
    `- [Flux RSS](${SITE_URL}/blog/rss.xml)`,
    `- [Mentions légales](${SITE_URL}/mentions-legales)`,
    "",
  ];
  return lignes.join("\n");
}
