import Link from "next/link";
import { INTERTITRE } from "./TitrePage";

const LIEN = "inline-flex min-h-11 items-center font-semibold text-prusse hover:underline";

// Fin d'un outil de la vitrine : qui parle et où aller ensuite, sans offre ni prise de contact commerciale (ADR 0002).
export function Auteur({ titre, texte, lien }: { titre: string; texte: string; lien: { href: string; label: string } }) {
  return (
    <section aria-labelledby="auteur" className="mt-12 border-t border-rule pt-8 print:hidden">
      <h2 id="auteur" className={INTERTITRE}>{titre}</h2>
      <p className="mt-2 max-w-[62ch] leading-relaxed text-ink-2">{texte}</p>
      <p className="mt-2 flex flex-wrap gap-x-6">
        <Link href={lien.href} className={LIEN}>{lien.label}</Link>
        <Link href="/parcours" className={LIEN}>Voir son parcours</Link>
        <Link href="/blog" className={LIEN}>Lire ses articles</Link>
        <Link href="/calendrier-reglementaire" className={LIEN}>Toutes les échéances</Link>
      </p>
    </section>
  );
}
