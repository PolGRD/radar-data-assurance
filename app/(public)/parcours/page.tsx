import type { Metadata } from "next";
import { CarteParcours } from "@/components/vitrine/CarteParcours";
import { getCarteParcoursVitrine } from "@/lib/vitrine";

export const revalidate = 3600;

const DESCRIPTION = "Les domaines où je travaille, les compétences qui les composent et les terrains où je les ai exercées.";

export const metadata: Metadata = {
  title: "Parcours",
  description: DESCRIPTION,
  alternates: { canonical: "/parcours" },
  openGraph: { type: "profile", title: "Parcours", description: DESCRIPTION, url: "/parcours" },
};

export default async function ParcoursPage() {
  const carte = await getCarteParcoursVitrine();
  const nom = (id: string) => carte?.competences.find((c) => c.id === id)?.nom ?? "";

  return (
    <>
      <div className="mb-8">
        <h1 className="text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.02em] text-prusse dark:text-ink">Parcours</h1>
        <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-ink-2">
          Plutôt qu&apos;une frise, une carte : {DESCRIPTION.charAt(0).toLowerCase() + DESCRIPTION.slice(1)}
        </p>
      </div>

      {carte && carte.competences.length > 0 ? (
        <>
          <CarteParcours carte={carte} />

          {/* La même information en texte : lecture sur mobile, lecteurs d'écran, moteurs de recherche. */}
          <section aria-labelledby="parcours-liste" className="mt-14 border-t border-rule pt-6">
            <h2 id="parcours-liste" className="text-xl font-semibold">La même carte, en liste</h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              {carte.domaines.map((d) => (
                <div key={d.nom}>
                  <h3 className="mb-1 font-semibold text-prusse dark:text-ink">{d.nom}</h3>
                  <ul className="list-disc space-y-0.5 pl-5 text-ink-2">{d.competenceIds.map((id) => <li key={id}>{nom(id)}</li>)}</ul>
                </div>
              ))}
              {carte.terrains.length > 0 && (
                <div>
                  <h3 className="mb-1 font-semibold text-prusse dark:text-ink">Terrains</h3>
                  <ul className="list-disc space-y-0.5 pl-5 text-ink-2">
                    {carte.terrains.map((t) => <li key={t.id}>{t.nom} ({t.missions} mission{t.missions > 1 ? "s" : ""})</li>)}
                  </ul>
                </div>
              )}
            </div>
          </section>
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-rule-2 p-8 text-center text-ink-2">Parcours bientôt en ligne.</p>
      )}
    </>
  );
}
