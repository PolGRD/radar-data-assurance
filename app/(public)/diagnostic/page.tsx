import type { Metadata } from "next";
import Link from "next/link";
import { Diagnostic } from "@/components/Diagnostic";
import { INTERTITRE, TitrePage } from "@/components/vitrine/TitrePage";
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
        <Diagnostic actions={actions} today={new Date().toISOString().slice(0, 10)} suite={<Auteur />} />
      ) : (
        <p className="rounded-xl border border-dashed border-rule-2 p-8 text-center text-ink-2">Diagnostic bientôt en ligne.</p>
      )}
    </>
  );
}

// Dernière étape : qui parle, sans offre ni prise de contact commerciale (ADR 0002).
function Auteur() {
  return (
    <section aria-labelledby="auteur" className="mt-12 border-t border-rule pt-8 print:hidden">
      <h2 id="auteur" className={INTERTITRE}>Qui a construit ce diagnostic</h2>
      <p className="mt-2 max-w-[62ch] leading-relaxed text-ink-2">
        Paul Girardeau, consultant en gouvernance des données. La plupart de ces obligations se jouent dans des fichiers et des logiciels : c&apos;est le sujet de son travail.
      </p>
      <p className="mt-2 flex flex-wrap gap-x-6">
        <Link href="/parcours" className="inline-flex min-h-11 items-center font-semibold text-prusse hover:underline">Voir son parcours</Link>
        <Link href="/blog" className="inline-flex min-h-11 items-center font-semibold text-prusse hover:underline">Lire ses articles</Link>
        <Link href="/calendrier-reglementaire" className="inline-flex min-h-11 items-center font-semibold text-prusse hover:underline">Toutes les échéances</Link>
      </p>
    </section>
  );
}
