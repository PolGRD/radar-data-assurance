import type { Metadata } from "next";
import Link from "next/link";
import { Diagnostic } from "@/components/Diagnostic";
import { EnTetePage } from "@/components/EnTetePage";
import { IconeSuite } from "@/components/Icones";
import { NotConfigured } from "@/components/NotConfigured";
import { construireFrise } from "@/lib/calendrier";
import { actionsDiagnostic } from "@/lib/diagnostic";
import { getEcheances, getImpacts } from "@/lib/notion";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Diagnostic : aperçu" };

// Le diagnostic tel qu'il sera une fois toutes les fiches validées (ADR 0010). Privé : il montre les fiches « À relire ».
export default async function ApercuDiagnosticPage() {
  const [echeances, impacts] = await Promise.all([getEcheances(), getImpacts()]);
  const actions = actionsDiagnostic(construireFrise(echeances, impacts ?? [], [], []));
  const aRelire = actions.filter((a) => a.statut !== "Validé").length;

  return (
    <div className="mx-auto max-w-3xl">
      <EnTetePage titre="Diagnostic : aperçu">
        Le diagnostic avec toutes les fiches, y compris celles au statut « À relire » ({aRelire} sur {actions.length}). Le public ne voit que les fiches validées.
      </EnTetePage>
      <NotConfigured />
      <Link href="/diagnostic" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-prusse hover:underline dark:text-ink">
        Voir la version publique<IconeSuite className="h-3.5 w-3.5" />
      </Link>
      {actions.length > 0 && <Diagnostic actions={actions} today={new Date().toISOString().slice(0, 10)} />}
    </div>
  );
}
