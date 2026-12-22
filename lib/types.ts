export type VeilleItem = {
  id: string;
  titre: string;
  url: string | null;
  sources: string[];
  datePublication: string | null;
  dateCollecte: string;
  extrait: string;
  resume: string;
  piliers: string[];
  tags: string[];
  branches: string[];
  type: string | null;
  pertinence: number | null;
  statut: string | null;
  favori: boolean;
  analyseImpact: string | null;
  impactIds: string[];
};

export type VeilleDetail = VeilleItem & {
  notionUrl: string;
  notes: NoteBlock[];
  echeances: { id: string; titre: string; date: string | null }[];
};

export type RichText = {
  text: string;
  href: string | null;
  bold: boolean;
  italic: boolean;
  code: boolean;
  strikethrough: boolean;
};

export type NoteBlock = {
  id: string;
  type: string;
  text: RichText[];
  checked?: boolean;
  url?: string;
  // Tableaux : une ligne porte ses cellules ; le tableau indique si sa première ligne est un en-tête.
  cells?: RichText[][];
  enTete?: boolean;
  children: NoteBlock[];
};

export type Echeance = {
  id: string;
  slug: string;
  intitule: string;
  date: string | null;
  dateInitiale: string | null;
  reglementation: string | null;
  statut: string | null;
  piliers: string[];
  sourceOfficielle: string | null;
  impactAssurance: string;
  acteurs: string[]; // qui est concerné : assureurs, banques, ETI, PME…
  impactEntreprises: string; // « ce que ça change » pour une entreprise, publié une fois validé
  impactEntreprisesValide: boolean;
  impactIds: string[];
  veilleIds: string[];
};

export type ImpactData = {
  id: string;
  intitule: string;
  description: string;
  domaines: string[];
  fonctions: string[];
  branches: string[];
  types: string[];
  effort: string | null;
  statut: string | null;
  echeanceIds: string[];
  veilleIds: string[];
  regleIds: string[];
  // Fiche pratique pour les entreprises (champs vides pour un impact assureur).
  acteurs: string[];
  outils: string[];
  quiEstConcerne: string;
  aFaire: string[];
  aDemander: string[];
  risque: string;
  // Diagnostic (ADR 0010) : réponses qui font sortir la fiche, obligation ou droit, départage à égalité.
  declencheurs: string[];
  nature: string | null;
  ordre: number | null;
};

export type Regle = {
  id: string;
  regle: string;
  controle: string;
  nature: string | null;
  criticite: string | null;
  domaine: string | null;
  referenceJuridique: string;
  branches: string[];
  statut: string | null;
  impactIds: string[];
};

export type ArticleBlog = {
  id: string;
  titre: string;
  slug: string;
  adresse: string;
  statut: string | null;
  date: string | null;
  resume: string;
  piliers: string[];
  tags: string[];
  couverture: string | null;
  creation: string;
  notionUrl: string;
  competenceIds: string[]; // compétences du Parcours dont parle l'article
};
