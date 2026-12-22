import type { Metadata } from "next";
import { Diagnostic } from "@/components/Diagnostic";
import { Auteur } from "@/components/vitrine/Auteur";
import { TitrePage } from "@/components/vitrine/TitrePage";
import { enumerer } from "@/lib/carteParcours";
import { sujetsCouverts } from "@/lib/diagnostic";
import { getActionsDiagnosticVitrine } from "@/lib/vitrine";

export const revalidate = 3600;

const TITRE = "Réglementation data et IA : par où commencer ?";
const DESCRIPTION = "Quelques questions sur votre entreprise, et vous repartez avec vos premières actions et le mail à envoyer à votre prestataire.";

export const metadata: Metadata = {
  title: "Diagnostic réglementaire",
  description: DESCRIPTION,
  alternates: { canonical: "/diagnostic" },
  openGraph: { title: TITRE, description: DESCRIPTION, url: "/diagnostic" },
};

export default async function DiagnosticPage() {
  const actions = await getActionsDiagnosticVitrine();
  const sujets = sujetsCouverts(actions);

  return (
    <>
      <div className="mb-8 print:hidden">
        <TitrePage>{TITRE}</TitrePage>
        <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-ink-2">{DESCRIPTION}</p>
        {sujets.length > 0 && (
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ink-3">
            Conçu pour les PME et les ETI. Sujets couverts aujourd&apos;hui : {enumerer(sujets)}. Vos réponses ne quittent pas votre navigateur.
          </p>
        )}
      </div>
      {actions.length > 0 ? (
        <Diagnostic actions={actions} today={new Date().toISOString().slice(0, 10)} suite={
          <Auteur
            titre="Qui a construit ce diagnostic"
            texte="Paul Girardeau, consultant en gouvernance des données. La plupart de ces obligations se jouent dans des fichiers et des logiciels : c'est le sujet de son travail."
            lien={{ href: "/ia-et-donnees", label: "Faire le point sur votre IA" }}
          />
        } />
      ) : (
        <p className="rounded-xl border border-dashed border-rule-2 p-8 text-center text-ink-2">Diagnostic bientôt en ligne.</p>
      )}
    </>
  );
}
