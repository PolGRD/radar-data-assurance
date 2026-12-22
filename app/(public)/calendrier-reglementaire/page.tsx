import type { Metadata } from "next";
import Link from "next/link";
import { IconeSuite } from "@/components/Icones";
import { Frise } from "@/components/Frise";
import { getFriseVitrine } from "@/lib/vitrine";
import { TitrePage } from "@/components/vitrine/TitrePage";

export const revalidate = 3600;

const DESCRIPTION = "Les échéances réglementaires data et IA qui comptent pour les assureurs et pour les entreprises, et ce qu'elles changent pour leurs données.";

export const metadata: Metadata = {
  title: "Calendrier réglementaire",
  description: DESCRIPTION,
  alternates: { canonical: "/calendrier-reglementaire" },
  openGraph: { title: "Calendrier réglementaire", description: DESCRIPTION, url: "/calendrier-reglementaire" },
};

export default async function CalendrierReglementairePage() {
  // Liste blanche (ADR 0005) et filet des termes sensibles (ADR 0006) : seuls les champs publics quittent le serveur.
  const jalons = await getFriseVitrine();

  return (
    <>
      <div className="mb-8">
        <TitrePage>Calendrier réglementaire</TitrePage>
        <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-ink-2">{DESCRIPTION}</p>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ink-3">
          Chaque échéance se déplie au clic, avec ce qu&apos;elle change. Les dates estimées sont recalées à la publication des textes ; la source officielle fait foi.
        </p>
        <p className="mt-3">
          <Link href="/diagnostic" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-prusse hover:underline">
            Vous ne savez pas par où commencer ? Faites le diagnostic <IconeSuite className="h-4 w-4 shrink-0" />
          </Link>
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
