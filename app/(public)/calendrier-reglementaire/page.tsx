import type { Metadata } from "next";
import { Frise } from "@/components/Frise";
import { construireFrisePublique } from "@/lib/calendrier";
import { getEcheances, getImpacts } from "@/lib/notion";

export const revalidate = 3600;

const DESCRIPTION = "Les échéances réglementaires qui comptent pour l'assurance de personnes, et ce qu'elles changent pour les données de l'assureur.";

export const metadata: Metadata = {
  title: "Calendrier réglementaire",
  description: DESCRIPTION,
  alternates: { canonical: "/calendrier-reglementaire" },
  openGraph: { title: "Calendrier réglementaire", description: DESCRIPTION, url: "/calendrier-reglementaire" },
};

export default async function CalendrierReglementairePage() {
  const [echeances, impacts] = await Promise.all([getEcheances(), getImpacts()]);
  // Liste blanche (ADR 0005) : seuls les champs publics quittent le serveur.
  const jalons = construireFrisePublique(echeances, impacts ?? []);

  return (
    <>
      <div className="mb-8">
        <h1 className="text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.02em] text-prusse dark:text-ink">Calendrier réglementaire</h1>
        <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-ink-2">{DESCRIPTION}</p>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ink-3">
          Chaque échéance se déplie au clic, avec son impact pour l&apos;assureur. Les dates estimées sont recalées à la publication des textes ; la source officielle fait foi.
        </p>
      </div>
      {jalons.length > 0 ? (
        <Frise jalons={jalons} today={new Date().toISOString().slice(0, 10)} publique />
      ) : (
        <p className="rounded-xl border border-dashed border-rule-2 p-8 text-center text-ink-2">Calendrier bientôt en ligne.</p>
      )}
    </>
  );
}
