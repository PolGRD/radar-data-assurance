import type { Metadata } from "next";
import { DiagnosticIa } from "@/components/DiagnosticIa";
import { Auteur } from "@/components/vitrine/Auteur";
import { TitrePage } from "@/components/vitrine/TitrePage";

const TITRE = "Que fait votre IA de vos données ?";
const DESCRIPTION = "Quelles IA vos équipes utilisent, quelles données en sortent, de qui vous dépendez : sept questions au plus, et vos premières actions.";

export const metadata: Metadata = {
  title: "Votre IA et vos données",
  description: DESCRIPTION,
  alternates: { canonical: "/ia-et-donnees" },
  openGraph: { title: TITRE, description: DESCRIPTION, url: "/ia-et-donnees" },
};

export default function IaEtDonneesPage() {
  return (
    <>
      <div className="mb-8 print:hidden">
        <TitrePage>{TITRE}</TitrePage>
        <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-ink-2">{DESCRIPTION}</p>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ink-3">Conçu pour les dirigeants de PME. Vos réponses ne quittent pas votre navigateur.</p>
      </div>
      <DiagnosticIa
        suite={
          <Auteur
            titre="Qui a construit ce questionnaire"
            texte="Paul Girardeau, consultant en gouvernance des données. Savoir quelles données on a, où elles vont et qui en répond : c'est le sujet de son travail."
            lien={{ href: "/diagnostic", label: "Voir ce que la loi vous demande" }}
          />
        }
      />
    </>
  );
}
