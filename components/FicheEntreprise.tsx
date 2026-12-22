"use client";

import { useState } from "react";
import type { ImpactData } from "@/lib/types";
import { IconeChevron } from "./Icones";
import { StatutRelecture } from "./RegleBadges";

// Fiche pratique d'un impact pour une entreprise : qui est concerné, outils, actions, questions au prestataire, risque.
type Fiche = Pick<ImpactData, "id" | "intitule" | "quiEstConcerne" | "statut" | "effort" | "description" | "outils" | "aFaire" | "aDemander" | "risque">;

// niveau : titres sous la fiche, selon la page qui l'accueille (frise ou diagnostic).
export function FicheEntreprise({ impact, niveau = 5 }: { impact: Fiche; niveau?: 3 | 5 }) {
  const Titre = `h${niveau}` as const;
  const [ouvert, setOuvert] = useState(false);
  const idContenu = `fiche-${impact.id}`;
  return (
    <li className={`rounded-lg border bg-sheet-2 transition-colors ${ouvert ? "border-rule-2" : "border-rule hover:border-rule-2"}`}>
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-controls={idContenu}
        className="flex w-full items-start gap-2 px-3 py-2.5 text-left"
      >
        <IconeChevron className={`mt-0.5 h-4 w-4 shrink-0 text-ink-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${ouvert ? "rotate-90" : ""}`} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold leading-snug">{impact.intitule}</span>
          {impact.quiEstConcerne && <span className="mt-0.5 block text-xs text-ink-2">{impact.quiEstConcerne}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-xs">
          <StatutRelecture statut={impact.statut} />
          {impact.effort && <span className="font-semibold text-ink-2">Effort {impact.effort.toLowerCase()}</span>}
        </span>
      </button>
      {ouvert && (
        <div id={idContenu} className="space-y-3 border-t border-rule px-3 py-3 text-sm">
          {impact.description && <p className="max-w-[72ch] leading-relaxed text-ink-2">{impact.description}</p>}
          {impact.outils.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-ink-3">Outils concernés</span>
              {impact.outils.map((o) => <span key={o} className="rounded-[4px] bg-sheet px-1.5 py-0.5 text-ink-2 ring-1 ring-inset ring-rule">{o}</span>)}
            </div>
          )}
          {impact.aFaire.length > 0 && (
            <div>
              <Titre className="mb-1 text-xs font-semibold text-ink-2">Que faire</Titre>
              <ol className="max-w-[72ch] list-decimal space-y-1 pl-5 leading-relaxed marker:text-ink-3">
                {impact.aFaire.map((a) => <li key={a}>{a}</li>)}
              </ol>
            </div>
          )}
          {impact.aDemander.length > 0 && (
            <div>
              <Titre className="mb-1 text-xs font-semibold text-ink-2">À demander à votre prestataire</Titre>
              <ul className="max-w-[72ch] list-disc space-y-1 pl-5 leading-relaxed marker:text-ink-3">
                {impact.aDemander.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          )}
          {impact.risque && (
            <p className="max-w-[72ch] leading-relaxed text-ink-2">
              <span className="font-semibold text-ink">Si rien n&apos;est fait : </span>
              {impact.risque}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
