import type { Metadata } from "next";
import { DiagnosticIa } from "@/components/DiagnosticIa";
import { EnTetePage } from "@/components/EnTetePage";

export const metadata: Metadata = { title: "Questionnaire IA : aperçu" };

// Aperçu privé (ADR 0012) : aucune page publique n'y mène tant que Paul n'a pas validé les textes.
export default function ApercuQuestionnaireIaPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <EnTetePage titre="Votre IA et vos données : aperçu">
        Le second questionnaire de la vitrine, à relire et à essayer. Il n&apos;est pas public.
      </EnTetePage>
      <DiagnosticIa />
    </div>
  );
}
