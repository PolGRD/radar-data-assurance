"use client";

import Link from "next/link";
import { composerMessages, constats, planIa, questionsIa, SOURCES_IA } from "@/lib/diagnosticIa";
import type { Reponses } from "@/lib/questionnaire";
import { IconeChevron } from "./Icones";
import { ActionNumerotee, MessageACopier, Questionnaire, SECONDAIRE, useTitreFocalise } from "./Questionnaire";
import { INTERTITRE } from "./vitrine/TitrePage";

export function DiagnosticIa({ suite }: { suite?: React.ReactNode }) {
  return (
    <Questionnaire
      questions={questionsIa}
      resultat={({ reponses, modifier, recommencer }) => <Resultat reponses={reponses} onModifier={modifier} onRecommencer={recommencer} suite={suite} />}
    />
  );
}

const TITRES = ["Vos usages sont en ordre", "Votre première action", "Vos deux premières actions", "Vos trois premières actions"];

function Resultat({ reponses, onModifier, onRecommencer, suite }: { reponses: Reponses; onModifier: () => void; onRecommencer: () => void; suite?: React.ReactNode }) {
  const titre = useTitreFocalise();
  const plan = planIa(reponses);
  const { premieres, ensuite } = plan;
  return (
    <div>
      <h2 ref={titre} tabIndex={-1} className={`${INTERTITRE} scroll-mt-6 focus:outline-none`}>{TITRES[premieres.length]}</h2>
      <dl className="mt-4 space-y-2 leading-relaxed">
        {constats(reponses).map((c) => (
          <div key={c.partie} className="sm:grid sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-4">
            <dt className="font-semibold">{c.partie}</dt>
            <dd className="text-ink-2">{c.texte}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3 print:hidden">
        {premieres.length > 0 && <button type="button" onClick={() => window.print()} className={SECONDAIRE}>Imprimer ou enregistrer en PDF</button>}
        <button type="button" onClick={onModifier} className={SECONDAIRE}>Modifier mes réponses</button>
      </div>

      {premieres.length > 0 ? (
        <ol className="mt-8 divide-y divide-rule border-y border-rule">
          {premieres.map(({ id, effort, ...a }, i) => <ActionNumerotee key={id} numero={i + 1} reperes={<span>Effort {effort.toLowerCase()}</span>} {...a} />)}
        </ol>
      ) : (
        <p className="mt-6 max-w-[62ch] leading-relaxed text-ink-2">Refaites le point quand un nouvel outil arrive ou quand un fournisseur change ses conditions.</p>
      )}

      <MessageACopier titre="Le message à envoyer" texte="Il reprend les questions de vos actions. Relisez-le et adaptez-le avant l'envoi." libelleChoix="Destinataire" messages={composerMessages(plan)} />

      {ensuite.length > 0 && (
        <section className="mt-12">
          <h2 className={INTERTITRE}>Ensuite</h2>
          <p className="mt-1.5 text-ink-2">À traiter une fois les premières actions lancées.</p>
          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {ensuite.map((a) => (
              <li key={a.id}>
                <details className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-3 font-semibold leading-snug [&::-webkit-details-marker]:hidden">
                    <IconeChevron className="h-4 w-4 shrink-0 text-ink-3 transition-transform group-open:rotate-90 motion-reduce:transition-none" />
                    {a.titre}
                  </summary>
                  <div className="max-w-[62ch] space-y-2 pb-5 pl-7 leading-relaxed">
                    <p><span className="font-semibold">Pourquoi vous : </span>{a.raisons.join(", ")}.</p>
                    <p className="text-ink-2">{a.description}</p>
                    <ol className="list-decimal space-y-1.5 pl-5 marker:text-ink-3">{a.etapes.map((e) => <li key={e}>{e}</li>)}</ol>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 max-w-[62ch] text-sm leading-relaxed text-ink-2">
        <h2 className={INTERTITRE}>Sources et limites</h2>
        <ul className="mt-3 space-y-1.5">
          {SOURCES_IA.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-prusse underline underline-offset-4 dark:text-ink">{s.titre}</a></li>)}
        </ul>
        <p className="mt-3">
          Ce questionnaire informe, il ne remplace pas un conseil juridique. Vos réponses restent dans cette page : elles ne sont ni envoyées ni enregistrées.
          Pour vos obligations, voyez le <Link href="/diagnostic" className="text-prusse underline underline-offset-4 dark:text-ink">diagnostic réglementaire</Link>.
        </p>
      </section>
      <button type="button" onClick={onRecommencer} className="mt-1 min-h-11 text-sm font-semibold text-prusse underline underline-offset-4 print:hidden dark:text-ink">Recommencer</button>
      {suite}
    </div>
  );
}
