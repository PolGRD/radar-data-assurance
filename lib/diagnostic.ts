// Diagnostic « Par où commencer ? » (ADR 0010) : les réponses donnent des déclencheurs, les déclencheurs font sortir des
// fiches pratiques, et les fiches sont classées. Logique pure : ni Notion, ni affichage, rien n'est envoyé ni enregistré.
import { ENTREPRISES, type JalonFrise } from "./calendrier";

type Option = {
  id: string;
  libelle: string;
  declencheurs?: string[]; // valeurs exactes de la colonne « Déclencheurs » de la base Impacts
  raison?: string; // complète « Parce que… » dans le résultat
  acteurs?: string[]; // taille d'entreprise, comparée à « Acteurs concernés »
  exclusif?: boolean; // « Aucun », « Je ne sais pas » : efface les autres choix
};
export type Question = { id: string; titre: string; aide?: string; plusieurs?: boolean; options: Option[] };
export type Reponses = Record<string, string[]>;

const TOUTES = "Toutes les entreprises";

export const QUESTIONS: Question[] = [
  {
    id: "taille",
    titre: "Combien de salariés compte l'entreprise ?",
    aide: "C'est un repère : la loi regarde aussi le chiffre d'affaires et le bilan. Sous 10 salariés, consultez plutôt le calendrier réglementaire, profil TPE.",
    options: [
      { id: "10-49", libelle: "10 à 49", acteurs: ["PME"] },
      { id: "50-99", libelle: "50 à 99", acteurs: ["PME"], declencheurs: ["50 salariés et plus"], raison: "vous avez 50 salariés ou plus" },
      { id: "100-149", libelle: "100 à 149", acteurs: ["PME"], declencheurs: ["50 salariés et plus"], raison: "vous avez 50 salariés ou plus" },
      { id: "150-249", libelle: "150 à 249", acteurs: ["PME"], declencheurs: ["50 salariés et plus", "150 salariés et plus"], raison: "vous avez 150 salariés ou plus" },
      { id: "250", libelle: "250 et plus", acteurs: ["ETI"], declencheurs: ["50 salariés et plus", "150 salariés et plus"], raison: "vous avez 250 salariés ou plus" },
    ],
  },
  {
    id: "clients",
    titre: "À qui vendez-vous ?",
    plusieurs: true,
    options: [
      { id: "entreprises", libelle: "À des entreprises", declencheurs: ["Vente aux entreprises"], raison: "vous vendez à des entreprises" },
      { id: "particuliers", libelle: "À des particuliers, en boutique ou sur devis", declencheurs: ["Vente aux particuliers"], raison: "vous vendez à des particuliers" },
      { id: "en-ligne", libelle: "À des particuliers, en ligne", declencheurs: ["Vente en ligne"], raison: "vous vendez en ligne à des particuliers" },
      { id: "autre", libelle: "Aucun de ces cas", exclusif: true },
    ],
  },
  {
    id: "ia",
    titre: "Où l'IA est-elle utilisée chez vous ?",
    aide: "Même un assistant gratuit utilisé par un seul salarié compte.",
    plusieurs: true,
    options: [
      { id: "assistants", libelle: "Assistants de rédaction ou de recherche", declencheurs: ["Assistants d'IA"], raison: "vos équipes utilisent des assistants d'IA" },
      { id: "chatbot", libelle: "Chatbot pour les clients", declencheurs: ["Chatbot client"], raison: "un chatbot répond à vos clients" },
      { id: "contenus", libelle: "Images, vidéos ou voix publiées", declencheurs: ["Contenus générés par IA"], raison: "vous publiez des contenus produits par IA" },
      { id: "rh", libelle: "Recrutement ou évaluation des salariés", declencheurs: ["IA pour les salariés"], raison: "l'IA intervient dans le recrutement ou l'évaluation" },
      { id: "ne-sait-pas", libelle: "Je ne sais pas", declencheurs: ["IA à vérifier"], raison: "vous ne savez pas encore où l'IA est utilisée", exclusif: true },
      { id: "nulle-part", libelle: "Nulle part", exclusif: true },
    ],
  },
  {
    id: "produit",
    titre: "Vendez-vous sous votre nom un produit connecté, ou contenant du logiciel ?",
    aide: "Une machine, un appareil, une application installée, un logiciel vendu.",
    options: [
      { id: "connecte", libelle: "Oui, un produit connecté", declencheurs: ["Produit connecté"], raison: "vous vendez un produit connecté" },
      { id: "logiciel", libelle: "Oui, avec du logiciel mais non connecté", declencheurs: ["Produit avec logiciel"], raison: "vous vendez un produit contenant du logiciel" },
      { id: "non", libelle: "Non" },
    ],
  },
  {
    id: "outils",
    titre: "De quoi dépend votre activité au quotidien ?",
    plusieurs: true,
    options: [
      { id: "saas", libelle: "Logiciels en ligne par abonnement (SaaS) : comptabilité, CRM, paie, ERP", declencheurs: ["Logiciels en ligne"], raison: "vous utilisez des logiciels en ligne" },
      { id: "equipements", libelle: "Machines, véhicules ou équipements connectés", declencheurs: ["Équipements connectés"], raison: "vous utilisez des équipements connectés" },
      { id: "contrats", libelle: "Contrats anciens qui donnent à un tiers accès à vos données", declencheurs: ["Contrats anciens"], raison: "des contrats anciens portent sur vos données" },
      { id: "aucun", libelle: "Rien de tout cela", exclusif: true },
    ],
  },
  {
    id: "recrutement",
    titre: "Allez-vous recruter dans les douze mois ?",
    options: [
      { id: "oui", libelle: "Oui", declencheurs: ["Recrutement prévu"], raison: "vous allez recruter" },
      { id: "non", libelle: "Non" },
    ],
  },
  {
    id: "plateforme",
    titre: "Avez-vous déjà choisi votre plateforme de facturation électronique ?",
    options: [
      { id: "oui", libelle: "Oui" },
      { id: "non", libelle: "Non", declencheurs: ["Plateforme à choisir"], raison: "votre plateforme de facturation n'est pas encore choisie" },
      { id: "ne-sait-pas", libelle: "Je ne sais pas", declencheurs: ["Plateforme à choisir"], raison: "votre plateforme de facturation reste à vérifier" },
    ],
  },
];

export type ActionDiagnostic = {
  id: string;
  intitule: string;
  description: string;
  quiEstConcerne: string;
  effort: string | null;
  statut: string | null; // « À relire » dans l'aperçu privé seulement
  aFaire: string[];
  aDemander: string[];
  outils: string[];
  risque: string;
  acteurs: string[];
  declencheurs: string[];
  droit: boolean;
  ordre: number | null;
  date: string;
  dateIncertaine: boolean;
  reglementation: string;
  sourceOfficielle: string | null;
};
export type ActionClassee = ActionDiagnostic & { raisons: string[] };

// Un statut « À vérifier » devient « Date estimée » sur la vitrine (construireFrisePublique).
const DATES_INCERTAINES = ["À vérifier", "Date estimée"];

// Les fiches viennent des jalons déjà filtrés : la liste blanche de la vitrine s'applique donc aussi au diagnostic.
// Les jalons sont triés par date : une fiche liée à deux échéances garde la première.
export function actionsDiagnostic(jalons: JalonFrise[]): ActionDiagnostic[] {
  const actions = new Map<string, ActionDiagnostic>();
  for (const j of jalons) {
    for (const i of j.impacts) {
      if (!j.date || actions.has(i.id) || !i.declencheurs.length || !i.acteurs.some((a) => ENTREPRISES.includes(a))) continue;
      actions.set(i.id, {
        id: i.id, intitule: i.intitule, description: i.description, quiEstConcerne: i.quiEstConcerne, effort: i.effort, statut: i.statut,
        aFaire: i.aFaire, aDemander: i.aDemander, outils: i.outils, risque: i.risque, acteurs: i.acteurs, declencheurs: i.declencheurs,
        droit: i.nature === "Droit à faire valoir", ordre: i.ordre, date: j.date.slice(0, 10),
        dateIncertaine: DATES_INCERTAINES.includes(j.statut ?? ""), reglementation: j.reglementation ?? "Autre", sourceOfficielle: j.sourceOfficielle,
      });
    }
  }
  return [...actions.values()];
}

// Une question dont aucune fiche en ligne ne dépend n'est pas posée : le questionnaire s'allonge quand Paul valide des fiches.
export function questionsUtiles(actions: ActionDiagnostic[]): Question[] {
  const attendus = new Set(actions.flatMap((a) => a.declencheurs));
  return QUESTIONS.filter((q) => q.id === "taille" || q.options.some((o) => o.declencheurs?.some((d) => attendus.has(d))));
}

export function sujetsCouverts(actions: ActionDiagnostic[]): string[] {
  return [...new Set(actions.map((a) => a.reglementation))].sort((a, b) => a.localeCompare(b, "fr"));
}

export function basculerReponse(question: Question, actuel: string[], id: string): string[] {
  if (!question.plusieurs) return [id];
  if (actuel.includes(id)) return actuel.filter((r) => r !== id);
  const exclusif = (r: string) => question.options.find((o) => o.id === r)?.exclusif;
  return exclusif(id) ? [id] : [...actuel.filter((r) => !exclusif(r)), id];
}

function optionsChoisies(reponses: Reponses): Option[] {
  return QUESTIONS.flatMap((q) => q.options.filter((o) => reponses[q.id]?.includes(o.id)));
}

export function declencheursDe(reponses: Reponses): Set<string> {
  return new Set([TOUTES, ...optionsChoisies(reponses).flatMap((o) => o.declencheurs ?? [])]);
}

const EFFORTS = ["Faible", "Moyen", "Fort"];
const rangEffort = (e: string | null) => (e && EFFORTS.includes(e) ? EFFORTS.indexOf(e) : EFFORTS.length);

function dansUnAn(today: string): string {
  return `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`;
}

export type Resultat = {
  premieres: ActionClassee[];
  ensuite: ActionClassee[];
  aPreparer: ActionClassee[]; // obligation dont la date reste à confirmer
  avantages: ActionClassee[]; // droits à faire valoir
  faites: ActionClassee[];
};

export const NOMBRE_PREMIERES = 3;

export function classerActions(actions: ActionDiagnostic[], reponses: Reponses, today: string, faites: string[] = []): Resultat {
  const choisies = optionsChoisies(reponses);
  const tailles = choisies.flatMap((o) => o.acteurs ?? []);
  const actifs = declencheursDe(reponses);
  const limite = dansUnAn(today);
  const urgence = (a: ActionDiagnostic) => (a.date <= today ? 0 : a.date <= limite ? 1 : 2);
  const comparer = (a: ActionDiagnostic, b: ActionDiagnostic) =>
    urgence(a) - urgence(b) || rangEffort(a.effort) - rangEffort(b.effort) || (a.ordre ?? Infinity) - (b.ordre ?? Infinity) || 0;
  // Infinity - Infinity vaut NaN : « || 0 » le ramène à une égalité, départagée par la date puis l'intitulé.
  const trier = (a: ActionDiagnostic, b: ActionDiagnostic) => comparer(a, b) || a.date.localeCompare(b.date) || a.intitule.localeCompare(b.intitule, "fr");

  const concernees: ActionClassee[] = actions
    .filter((a) => a.acteurs.some((t) => tailles.includes(t)) && a.declencheurs.some((d) => actifs.has(d)))
    .map((a) => ({
      ...a,
      raisons: [...new Set(choisies.filter((o) => o.raison && o.declencheurs?.some((d) => a.declencheurs.includes(d))).map((o) => o.raison!))],
    }))
    .sort(trier);

  const restantes = concernees.filter((a) => !faites.includes(a.id));
  const obligations = restantes.filter((a) => !a.droit && !a.dateIncertaine);

  // Une action par sujet d'abord ; s'il manque des sujets, on complète avec les suivantes.
  const premieres: ActionClassee[] = [];
  for (const a of obligations) {
    if (premieres.length < NOMBRE_PREMIERES && !premieres.some((p) => p.reglementation === a.reglementation)) premieres.push(a);
  }
  for (const a of obligations) if (premieres.length < NOMBRE_PREMIERES && !premieres.includes(a)) premieres.push(a);
  premieres.sort(trier);

  return {
    premieres,
    ensuite: obligations.filter((a) => !premieres.includes(a)),
    aPreparer: restantes.filter((a) => !a.droit && a.dateIncertaine),
    avantages: restantes.filter((a) => a.droit),
    faites: concernees.filter((a) => faites.includes(a.id)),
  };
}

// ---------- Mail au prestataire ----------

const AUTRE = "Autre prestataire";
const QUESTIONS_PAR_FICHE = 3;
const QUESTIONS_PAR_MAIL = 6;
type SourceMail = Pick<ActionDiagnostic, "outils" | "aDemander">;

export function destinataires(actions: SourceMail[]): string[] {
  const avecQuestions = actions.filter((a) => a.aDemander.length);
  const outils = [...new Set(avecQuestions.flatMap((a) => a.outils))];
  return avecQuestions.some((a) => !a.outils.length) ? [...outils, AUTRE] : outils;
}

export function composerMail(destinataire: string, actions: SourceMail[]): { objet: string; corps: string } {
  const visees = actions.filter((a) => (destinataire === AUTRE ? !a.outils.length : a.outils.includes(destinataire)));
  const questions: string[] = [];
  for (const a of visees) questions.push(...a.aDemander.filter((q) => !questions.includes(q)).slice(0, QUESTIONS_PAR_FICHE));
  const liste = questions.slice(0, QUESTIONS_PAR_MAIL).map((q, i) => `${i + 1}. ${q}`).join("\n");
  return {
    objet: destinataire === AUTRE ? "Questions sur votre prestation" : `Questions sur votre logiciel (${destinataire})`,
    corps: `Bonjour,\n\nNous faisons le point sur nos obligations et sur les outils que nous utilisons. Pouvez-vous nous répondre sur ces points ?\n\n${liste}\n\nUne réponse d'ici deux semaines nous aiderait à avancer.\n\nCordialement,`,
  };
}
