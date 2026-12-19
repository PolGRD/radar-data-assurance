"use client";

import { useEffect, useState } from "react";
import type { EntreeSommaire } from "@/lib/lecture";

// Section en cours de lecture : le dernier intertitre passé au-dessus du premier tiers de l'écran.
function useSectionActive(entrees: EntreeSommaire[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const titres = entrees.map((e) => document.getElementById(e.ancre)).filter((el): el is HTMLElement => Boolean(el));
    if (!titres.length) return;
    let attente = 0;
    const calculer = () => {
      attente = 0;
      const seuil = window.innerHeight / 3;
      let courant: string | null = null;
      for (const t of titres) if (t.getBoundingClientRect().top <= seuil) courant = t.id;
      setActive(courant);
    };
    const planifier = () => { if (!attente) attente = requestAnimationFrame(calculer); };
    calculer();
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier);
    return () => {
      window.removeEventListener("scroll", planifier);
      window.removeEventListener("resize", planifier);
      cancelAnimationFrame(attente);
    };
  }, [entrees]);
  return active;
}

function Entrees({ entrees, active, onChoix }: { entrees: EntreeSommaire[]; active: string | null; onChoix?: () => void }) {
  return (
    <ol className="space-y-0.5 text-[0.9375rem] leading-snug">
      {entrees.map((e) => {
        const actif = e.ancre === active;
        return (
          <li key={e.id} className={e.niveau === 2 ? "pl-4" : undefined}>
            <a
              href={`#${e.ancre}`}
              onClick={onChoix}
              aria-current={actif ? "location" : undefined}
              className={`relative block rounded-md py-1.5 pr-2 pl-3 transition-colors duration-200 ${
                actif ? "bg-encadre font-medium text-titre" : "text-ink-3 hover:bg-sheet-2 hover:text-ink"
              } ${e.niveau === 2 ? "text-sm" : ""}`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-2 bottom-2 left-0 w-px rounded-full transition-colors duration-200 ${actif ? "bg-marque" : "bg-transparent"}`}
              />
              {e.titre}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

// Grand écran : colonne fixe à droite du texte, qui suit la lecture.
export function SommaireLateral({ entrees }: { entrees: EntreeSommaire[] }) {
  const active = useSectionActive(entrees);
  return (
    <nav aria-label="Sommaire de l'article" className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto pb-6">
      <p className="mb-3 pl-3 text-sm font-semibold text-titre">Sommaire</p>
      <Entrees entrees={entrees} active={active} />
    </nav>
  );
}

// Écran étroit : sommaire repliable sous l'en-tête de l'article.
export function SommaireReplie({ entrees }: { entrees: EntreeSommaire[] }) {
  const active = useSectionActive(entrees);
  const [ouvert, setOuvert] = useState(false);
  return (
    <details open={ouvert} onToggle={(e) => setOuvert(e.currentTarget.open)} className="group rounded-xl border border-rule bg-sheet">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-titre [&::-webkit-details-marker]:hidden">
        Sommaire
        <span className="text-sm font-normal text-ink-3">{entrees.length} sections</span>
      </summary>
      <div className="border-t border-rule px-1 py-2">
        <Entrees entrees={entrees} active={active} onChoix={() => setOuvert(false)} />
      </div>
    </details>
  );
}

// Fine barre en haut de l'écran : où en est la lecture de l'article.
export function ProgressionLecture({ cible }: { cible: string }) {
  const [part, setPart] = useState(0);
  useEffect(() => {
    const el = document.getElementById(cible);
    if (!el) return;
    let attente = 0;
    const calculer = () => {
      attente = 0;
      const r = el.getBoundingClientRect();
      const parcours = r.height - window.innerHeight;
      setPart(parcours <= 0 ? 1 : Math.min(1, Math.max(0, -r.top / parcours)));
    };
    const planifier = () => { if (!attente) attente = requestAnimationFrame(calculer); };
    calculer();
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier);
    return () => {
      window.removeEventListener("scroll", planifier);
      window.removeEventListener("resize", planifier);
      cancelAnimationFrame(attente);
    };
  }, [cible]);
  return (
    <div
      role="progressbar"
      aria-label="Progression de la lecture"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(part * 100)}
      className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent"
    >
      <div className="h-full origin-left bg-marque" style={{ transform: `scaleX(${part})` }} />
    </div>
  );
}
