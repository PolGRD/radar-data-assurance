// Seule porte d'entrée des pages publiques vers Notion (ADR 0006) : chaque lecture passe par le filet
// des termes sensibles. Un test interdit aux pages de app/(public) d'importer lib/notion directement.
import { anonymiser, termesSensibles } from "./anonymisation";
import { articlesPublies } from "./articles";
import { construireFrisePublique } from "./calendrier";
import { actionsDiagnostic } from "./diagnostic";
import { relierArticles } from "./parcours";
import { getArticles, getCarteParcours, getContenuPage, getEcheances, getImpacts } from "./notion";

export async function getArticlesVitrine() {
  return anonymiser(await getArticles(), termesSensibles());
}

export async function getContenuPageVitrine(id: string) {
  return anonymiser(await getContenuPage(id), termesSensibles());
}

// La carte, plus les articles publiés qui parlent de ses compétences.
export async function getCarteParcoursVitrine() {
  const [carte, articles] = await Promise.all([getCarteParcours(), getArticles()]);
  const avecArticles = carte && relierArticles(carte, articlesPublies(articles, new Date().toISOString().slice(0, 10)));
  return anonymiser(avecArticles, termesSensibles());
}

// Liste blanche (ADR 0005), puis filet des termes sensibles.
export async function getFriseVitrine() {
  const [echeances, impacts] = await Promise.all([getEcheances(), getImpacts()]);
  return anonymiser(construireFrisePublique(echeances, impacts ?? []), termesSensibles());
}

// Diagnostic public : les mêmes fiches validées que la frise, donc la même liste blanche (ADR 0010).
export async function getActionsDiagnosticVitrine() {
  return actionsDiagnostic(await getFriseVitrine());
}
