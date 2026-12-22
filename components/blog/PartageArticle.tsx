"use client";

import { useState } from "react";
import { liensPartage } from "@/lib/partage";

const BOUTON = "inline-flex min-h-11 items-center rounded-md border border-rule-2 px-4 text-[0.9375rem] font-medium text-prusse transition-colors hover:border-prusse hover:bg-prusse-soft dark:text-ink";

export function PartageArticle({ titre, adresse }: { titre: string; adresse: string }) {
  const [etat, setEtat] = useState<"" | "copie" | "echec">("");
  const { url, services } = liensPartage({ titre, adresse });

  async function copier() {
    try {
      await navigator.clipboard.writeText(url);
      setEtat("copie");
    } catch {
      setEtat("echec");
    }
  }

  return (
    <section aria-labelledby="partage" className="border-t border-rule pt-6 print:hidden">
      <h2 id="partage" className="font-semibold text-titre">Partager cet article</h2>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {services.map((s) => (
          <a key={s.nom} href={s.href} className={BOUTON} {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{s.nom}</a>
        ))}
        <button type="button" onClick={copier} className={BOUTON}>Copier le lien</button>
      </div>
      <p role="status" className="mt-2 min-h-6 break-words text-sm text-ink-2">
        {etat === "copie" ? "Lien copié." : etat === "echec" ? `Copie impossible. Le lien : ${url}` : ""}
      </p>
    </section>
  );
}
