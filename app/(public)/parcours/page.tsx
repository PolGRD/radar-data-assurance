import type { Metadata } from "next";
import { CarteParcours } from "@/components/vitrine/CarteParcours";
import { enteteMission } from "@/lib/carteParcours";
import { getCarteParcoursVitrine } from "@/lib/vitrine";
import { TitrePage } from "@/components/vitrine/TitrePage";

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
  // Une même formation peut valoir pour plusieurs compétences : elle n'apparaît qu'une fois dans la liste.
  const preuves = [...new Map((carte?.competences ?? []).flatMap((c) => c.preuves).map((p) => [p.libelle, p])).values()];

  return (
    <>
      <div className="mb-8">
        <TitrePage>Parcours</TitrePage>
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
            {carte.missions.length > 0 && (
              <>
                <h3 className="mt-8 mb-1 font-semibold text-prusse dark:text-ink">Missions</h3>
                <ul className="divide-y divide-rule">
                  {carte.missions.map((m) => (
                    <li key={m.id} className="py-3">
                      <p className="text-sm font-medium text-ink-3">{enteteMission(m)}</p>
                      <p className="mt-1 max-w-[70ch] leading-relaxed text-ink-2">{m.resume}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {preuves.length > 0 && (
              <>
                <h3 className="mt-8 mb-1 font-semibold text-prusse dark:text-ink">Certifications et formations</h3>
                <ul className="list-disc space-y-0.5 pl-5 text-ink-2">
                  {preuves.map((p) => (
                    <li key={p.libelle}>
                      {p.libelle}
                      {p.lien && (
                        <>
                          {" · "}
                          <a href={p.lien} rel="noopener noreferrer" className="font-medium text-prusse underline underline-offset-4 dark:text-ink">
                            Voir le badge
                          </a>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-rule-2 p-8 text-center text-ink-2">Parcours bientôt en ligne.</p>
      )}
    </>
  );
}
