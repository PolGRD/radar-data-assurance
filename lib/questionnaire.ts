// Moteur commun aux questionnaires du site : des questions, des réponses, sans rien savoir du sujet traité (ADR 0012).
export type Option = {
  id: string;
  libelle: string;
  exclusif?: boolean; // « Aucun », « Je ne sais pas » : efface les autres choix
};
export type Question<O extends Option = Option> = { id: string; titre: string; partie?: string; aide?: string; plusieurs?: boolean; options: O[] };
export type Reponses = Record<string, string[]>;

export function basculerReponse(question: Question, actuel: string[], id: string): string[] {
  if (!question.plusieurs) return [id];
  if (actuel.includes(id)) return actuel.filter((r) => r !== id);
  const exclusif = (r: string) => question.options.find((o) => o.id === r)?.exclusif;
  return exclusif(id) ? [id] : [...actuel.filter((r) => !exclusif(r)), id];
}

export function optionsChoisies<O extends Option>(questions: Question<O>[], reponses: Reponses): O[] {
  return questions.flatMap((q) => q.options.filter((o) => reponses[q.id]?.includes(o.id)));
}
