// Questionnaire « Votre IA et vos données » (ADR 0012) : ce qui se passe, ce qui sort, de qui on dépend.
// Logique pure : rien n'est envoyé ni enregistré. Règles tirées des questions-réponses de la CNIL (SOURCES_IA).
import type { Question, Reponses } from "./questionnaire";

export const SOURCES_IA = [
  {
    titre: "CNIL, questions-réponses sur l'utilisation d'un système d'IA générative (18 juillet 2024)",
    url: "https://www.cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative",
  },
  {
    titre: "CNIL, accès des autorités étrangères aux données hébergées dans le cloud (19 juillet 2024)",
    url: "https://www.cnil.fr/fr/cloud-les-risques-dune-certification-europeenne-permettant-lacces-des-autorites-etrangeres",
  },
];

const USAGES = "Vos usages";
const DONNEES = "Vos données";
const DEPENDANCE = "Votre dépendance";

export const QUESTIONS_IA: Question[] = [
  {
    id: "usage",
    partie: USAGES,
    titre: "Vos salariés utilisent-ils des assistants d'IA dans leur travail ?",
    aide: "ChatGPT, Claude, Copilot, Gemini, Mistral, DeepSeek ou un autre.",
    options: [
      { id: "organise", libelle: "Oui, l'entreprise l'a organisé" },
      { id: "chacun", libelle: "Oui, chacun à sa façon" },
      { id: "non", libelle: "Non, à ma connaissance" },
      { id: "ne-sait-pas", libelle: "Je ne sais pas" },
    ],
  },
  {
    id: "comptes",
    partie: USAGES,
    titre: "Avec quels comptes ?",
    plusieurs: true,
    options: [
      { id: "licence", libelle: "Une licence au nom de l'entreprise" },
      { id: "individuels", libelle: "Des abonnements individuels, payés par chacun ou remboursés" },
      { id: "personnels", libelle: "Des comptes personnels ou gratuits" },
      { id: "ne-sait-pas", libelle: "Je ne sais pas", exclusif: true },
    ],
  },
  {
    id: "regle",
    partie: USAGES,
    titre: "Avez-vous écrit une règle d'usage de l'IA ?",
    aide: "Une page suffit : ce qui est permis, ce qui ne l'est pas.",
    options: [
      { id: "connue", libelle: "Oui, et les équipes la connaissent" },
      { id: "peu-connue", libelle: "Oui, mais elle est peu connue" },
      { id: "non", libelle: "Non" },
    ],
  },
  {
    id: "donnees",
    partie: DONNEES,
    titre: "Qu'est-ce qui a pu être copié dans ces outils ?",
    aide: "Pensez aux fichiers joints, aux mails à reformuler, aux comptes rendus à résumer.",
    plusieurs: true,
    options: [
      { id: "banales", libelle: "Des textes sans information sensible" },
      { id: "clients", libelle: "Des données de clients" },
      { id: "salaries", libelle: "Des données de salariés ou de candidats" },
      { id: "savoir-faire", libelle: "Des contrats, des prix ou du savoir-faire" },
      { id: "ne-sait-pas", libelle: "Je ne sais pas", exclusif: true },
    ],
  },
  {
    id: "destination",
    partie: DONNEES,
    titre: "Savez-vous si le fournisseur réutilise ce que vous lui envoyez ?",
    options: [
      { id: "verifie", libelle: "Oui, c'est vérifié dans le contrat ou les réglages" },
      { id: "suppose", libelle: "Je suppose que non" },
      { id: "non", libelle: "Je ne sais pas" },
    ],
  },
  {
    id: "pays",
    partie: DEPENDANCE,
    titre: "D'où viennent les sociétés qui contrôlent vos outils principaux ?",
    aide: "Messagerie, fichiers partagés, logiciel de gestion, IA. C'est la maison mère qui compte, pas le lieu du serveur.",
    plusieurs: true,
    options: [
      { id: "europe", libelle: "France ou Union européenne" },
      { id: "etats-unis", libelle: "États-Unis" },
      { id: "autre", libelle: "Un autre pays" },
      { id: "ne-sait-pas", libelle: "Je ne sais pas", exclusif: true },
    ],
  },
  {
    id: "sortie",
    partie: DEPENDANCE,
    titre: "Si l'un de ces outils s'arrêtait ou doublait ses prix, pourriez-vous partir avec vos données ?",
    options: [
      { id: "teste", libelle: "Oui, nous l'avons déjà testé" },
      { id: "sans-doute", libelle: "Sans doute, mais jamais testé" },
      { id: "non", libelle: "Non" },
      { id: "ne-sait-pas", libelle: "Je ne sais pas" },
    ],
  },
];

const INUTILES: Record<string, string[]> = { non: ["comptes", "donnees", "destination"], "ne-sait-pas": ["comptes"] };

export function questionsIa(reponses: Reponses): Question[] {
  const inutiles = INUTILES[reponses.usage?.[0]] ?? [];
  return QUESTIONS_IA.filter((q) => !inutiles.includes(q.id));
}

type Lecture = { a: (question: string, ...options: string[]) => boolean };

// Une réponse donnée avant de revenir en arrière ne compte plus si sa question a disparu.
export function lireReponses(reponses: Reponses): Lecture {
  const posees = new Set(questionsIa(reponses).map((q) => q.id));
  return { a: (question, ...options) => posees.has(question) && options.some((o) => reponses[question]?.includes(o)) };
}

export type ActionIa = {
  id: string; titre: string; effort: string; raisons: string[]; description: string; etapes: string[]; risque?: string; aDemander?: string[];
};
type Regle = Omit<ActionIa, "raisons"> & { raisons: (r: Lecture) => (string | false)[]; quand?: (r: Lecture) => boolean };

const personnelles = (r: Lecture) => r.a("donnees", "clients", "salaries");
const nonMaitrise = (r: Lecture) => r.a("usage", "ne-sait-pas") || r.a("comptes", "individuels", "personnels", "ne-sait-pas") || r.a("destination", "suppose", "non");

// L'ordre du tableau est l'ordre de priorité. Une action sort dès qu'elle a une raison, sauf si `quand` l'écarte.
const REGLES: Regle[] = [
  {
    id: "proteger",
    titre: "Ne plus copier de données de clients ou de salariés dans ces outils, le temps de vérifier",
    effort: "Faible",
    quand: (r) => personnelles(r) && nonMaitrise(r),
    raisons: (r) => [
      r.a("donnees", "clients") && "des données de clients ont pu être copiées dans un outil d'IA",
      r.a("donnees", "salaries") && "des données de salariés ou de candidats ont pu être copiées dans un outil d'IA",
      r.a("comptes", "personnels") && "des comptes personnels ou gratuits sont utilisés",
    ],
    description: "La CNIL recommande de ne jamais partager de données personnelles ni de données de l'entreprise dans un service d'IA grand public.",
    etapes: [
      "Prévenir les équipes aujourd'hui, en expliquant pourquoi et sans chercher de coupable.",
      "Donner une solution d'attente : remplacer les noms et les coordonnées avant de copier un texte.",
      "Demander ce qui a déjà été envoyé, et supprimer les conversations concernées.",
    ],
    risque: "En général, c'est l'entreprise qui est responsable quand ses équipes utilisent mal l'IA.",
  },
  {
    id: "recenser",
    titre: "Demander à chaque équipe quels outils d'IA elle utilise",
    effort: "Faible",
    raisons: (r) => [
      r.a("usage", "ne-sait-pas") && "vous ne savez pas si l'IA est utilisée",
      r.a("usage", "non") && "un usage discret est possible, même si vous n'en avez pas connaissance",
      r.a("comptes", "ne-sait-pas") && "vous ne savez pas quels comptes sont utilisés",
      r.a("donnees", "ne-sait-pas") && "vous ne savez pas quelles données sont sorties",
    ],
    description: "Les réponses ne seront franches que si personne ne risque de reproche.",
    etapes: ["Envoyer le message proposé plus bas.", "Noter pour chaque outil : qui, pour quoi faire, avec quel compte et quelles données.", "Repérer les deux ou trois usages qui font vraiment gagner du temps."],
  },
  {
    id: "compte",
    titre: "Fournir un outil d'IA au nom de l'entreprise",
    effort: "Moyen",
    raisons: (r) => [
      r.a("comptes", "personnels") && "des comptes personnels ou gratuits sont utilisés",
      r.a("comptes", "individuels") && "chacun a son propre abonnement",
    ],
    description: "Sans outil fourni, les équipes continuent avec le leur. Un compte d'entreprise permet de régler la réutilisation des données et de fermer l'accès quand un salarié part.",
    etapes: ["Partir des usages réels, pas du nom de l'outil.", "Comparer deux offres professionnelles sur le contrat autant que sur le prix.", "Ouvrir les comptes avec les adresses de l'entreprise et désactiver la réutilisation des données."],
    risque: "Quand un salarié part, ses conversations et vos informations partent avec son compte.",
  },
  {
    id: "contrat",
    titre: "Vérifier ce que le fournisseur fait de vos données",
    effort: "Faible",
    raisons: (r) => [
      r.a("destination", "suppose") && "vous supposez que vos données ne sont pas réutilisées",
      r.a("destination", "non") && "vous ne savez pas si vos données sont réutilisées",
    ],
    description: "La réponse dépend de l'offre choisie et des réglages, pas seulement de la marque.",
    etapes: ["Chercher dans les réglages l'option de réutilisation des conversations, et la désactiver.", "Demander le contrat de sous-traitance des données.", "Garder une copie datée de la réponse."],
    aDemander: ["Nos échanges et nos fichiers servent-ils à entraîner vos modèles ? Comment le désactiver ?", "Combien de temps sont-ils conservés, et dans quel pays ?", "Pouvez-vous nous transmettre le contrat de sous-traitance des données personnelles ?"],
  },
  {
    id: "regle",
    titre: "Écrire une règle d'une page et la présenter aux équipes",
    effort: "Faible",
    raisons: (r) => [r.a("regle", "non") && "aucune règle n'est écrite", r.a("regle", "peu-connue") && "votre règle est peu connue"],
    description: "La CNIL recommande une charte interne qui dit clairement les usages autorisés et interdits, et une formation adaptée.",
    etapes: ["Écrire trois listes : ce qu'on peut copier, ce qu'on ne copie jamais, qui décide en cas de doute.", "Rappeler que toute réponse de l'IA se relit avant d'être utilisée.", "La présenter en réunion avec un exemple par métier."],
  },
  {
    id: "classer",
    titre: "Séparer ce qui peut sortir de l'entreprise de ce qui ne sort pas",
    effort: "Moyen",
    raisons: (r) => [
      r.a("donnees", "savoir-faire") && "des contrats, des prix ou du savoir-faire ont pu être copiés",
      r.a("donnees", "ne-sait-pas") && "vous ne savez pas quelles données sont sorties",
    ],
    description: "Deux catégories suffisent pour commencer. C'est aussi ce tri qui dira un jour si héberger votre propre IA a un sens.",
    etapes: ["Lister les dix fichiers ou dossiers qui comptent le plus.", "Marquer ceux qui ne doivent jamais sortir.", "Reprendre cette liste dans la règle d'usage."],
  },
  {
    id: "controle",
    titre: "Noter qui contrôle les outils où vivent vos données sensibles",
    effort: "Faible",
    quand: (r) => r.a("pays", "ne-sait-pas") || personnelles(r) || r.a("donnees", "savoir-faire"),
    raisons: (r) => [
      r.a("pays", "ne-sait-pas") && "vous ne savez pas qui contrôle vos outils",
      r.a("pays", "etats-unis", "autre") && "vous avez des données sensibles et un fournisseur soumis à un droit non européen",
    ],
    description: "Une société étrangère peut devoir communiquer des données aux autorités de son pays, même stockées en Europe. La CNIL juge ce risque le plus souvent limité, mais recommande une protection renforcée pour les données les plus sensibles, comme de grandes bases de santé.",
    etapes: ["Noter pour chaque outil la maison mère, son pays et les données qu'il contient.", "Garder l'outil si les données sont ordinaires.", "Pour les données les plus sensibles, comparer avec un fournisseur soumis au seul droit européen."],
  },
  {
    id: "sortie",
    titre: "Essayer de récupérer vos données sur un outil",
    effort: "Moyen",
    raisons: (r) => [
      r.a("sortie", "sans-doute") && "vous n'avez jamais testé la récupération de vos données",
      r.a("sortie", "non") && "vous ne pourriez pas quitter un de vos outils avec vos données",
      r.a("sortie", "ne-sait-pas") && "vous ne savez pas si vous pourriez partir avec vos données",
    ],
    description: "La dépendance existe aussi avec un fournisseur français. Un export réussi une fois vaut mieux qu'une promesse.",
    etapes: ["Choisir l'outil dont l'arrêt vous gênerait le plus.", "Lancer un export complet et ouvrir le fichier obtenu.", "Noter ce qui manque et le demander au fournisseur."],
    aDemander: ["Comment récupérer toutes nos données, dans quel format et sous quel délai ?", "Que deviennent-elles chez vous après la fin du contrat ?"],
  },
];

export type PlanIa = { premieres: ActionIa[]; ensuite: ActionIa[] };

export function planIa(reponses: Reponses): PlanIa {
  const r = lireReponses(reponses);
  const actions = REGLES.filter((regle) => regle.quand?.(r) ?? true)
    .map(({ id, titre, effort, description, etapes, risque, aDemander, raisons }) => ({
      id, titre, effort, description, etapes, risque, aDemander, raisons: raisons(r).filter((x): x is string => Boolean(x)),
    }))
    .filter((a) => a.raisons.length > 0);
  return { premieres: actions.slice(0, 3), ensuite: actions.slice(3) };
}

// Une phrase par partie : la dépendance se voit même quand ses actions passent après les trois premières.
export function constats(reponses: Reponses): { partie: string; texte: string }[] {
  const r = lireReponses(reponses);
  return [
    {
      partie: USAGES,
      texte: r.a("usage", "non") ? "Pas d'IA à votre connaissance." : r.a("usage", "ne-sait-pas") ? "L'usage de l'IA reste à découvrir."
        : r.a("comptes", "individuels", "personnels", "ne-sait-pas") ? "L'IA est utilisée sur des comptes que l'entreprise ne maîtrise pas." : "L'IA est utilisée dans un cadre fixé par l'entreprise.",
    },
    {
      partie: DONNEES,
      texte: r.a("usage", "non") ? "Rien à signaler tant que l'IA n'est pas utilisée." : r.a("donnees", "ne-sait-pas") ? "Vous ne savez pas ce qui est sorti."
        : personnelles(r) || r.a("donnees", "savoir-faire") ? "Des informations sensibles ont pu sortir de l'entreprise." : "Aucune information sensible n'est sortie, d'après vous.",
    },
    {
      partie: DEPENDANCE,
      texte: r.a("sortie", "teste") ? "Vous avez vérifié que vous pouvez partir." : r.a("sortie", "non") ? "Vous ne pourriez pas changer d'outil avec vos données." : "Votre capacité à changer d'outil n'est pas vérifiée.",
    },
  ];
}

export function composerMessages({ premieres, ensuite }: PlanIa): { libelle: string; objet: string; corps: string }[] {
  const actions = [...premieres, ...ensuite];
  const questions = actions.flatMap((a) => a.aDemander ?? []);
  const messages = [];
  if (actions.some((a) => ["recenser", "proteger", "compte"].includes(a.id))) {
    messages.push({
      libelle: "À vos équipes",
      objet: "Quels outils d'IA utilisez-vous ?",
      corps: "Bonjour,\n\nJe veux savoir comment l'IA nous aide déjà, pour vous fournir les bons outils. Il ne s'agit pas de contrôler ni de sanctionner.\n\n1. Quels outils d'IA utilisez-vous, et pour quelles tâches ?\n2. Avec quel compte : professionnel, personnel ou gratuit ?\n3. Quels types d'informations y copiez-vous ?\n4. Qu'est-ce qui vous fait vraiment gagner du temps ?\n\nEn attendant, merci de ne pas y copier de données de clients ou de salariés, de contrats ni de prix.\n\nMerci,",
    });
  }
  if (questions.length) {
    messages.push({
      libelle: "À votre fournisseur",
      objet: "Questions sur nos données",
      corps: `Bonjour,\n\nNous faisons le point sur les données confiées à nos outils. Pouvez-vous nous répondre sur ces points ?\n\n${questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}\n\nUne réponse d'ici deux semaines nous aiderait à avancer.\n\nCordialement,`,
    });
  }
  return messages;
}
