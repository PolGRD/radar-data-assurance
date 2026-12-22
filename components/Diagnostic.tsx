"use client";

import { useState } from "react";
import {
  classerActions, composerMail, destinataires, questionsUtiles,
  type ActionClassee, type ActionDiagnostic, type Resultat,
} from "@/lib/diagnostic";
import { formatDate } from "@/lib/format";
import { FicheEntreprise } from "./FicheEntreprise";
import { IconeExterne } from "./Icones";
import { ActionNumerotee, MessageACopier, Questionnaire, SECONDAIRE, useTitreFocalise } from "./Questionnaire";
import { StatutRelecture } from "./RegleBadges";
import { INTERTITRE } from "./vitrine/TitrePage";

export function Diagnostic({ actions, today, suite }: { actions: ActionDiagnostic[]; today: string; suite?: React.ReactNode }) {
  const [faites, setFaites] = useState<string[]>([]);
  const questions = questionsUtiles(actions);
  return (
    <Questionnaire
      questions={() => questions}
      onRecommencer={() => setFaites([])}
      resultat={({ reponses, modifier, recommencer }) => (
        <EcranResultat
          resultat={classerActions(actions, reponses, today, faites)}
          today={today}
          onFaite={(id) => setFaites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))}
          onModifier={modifier}
          onRecommencer={recommencer}
          suite={suite}
        />
      )}
    />
  );
}

const NOMBRES = ["", "Votre première action", "Vos deux premières actions", "Vos trois premières actions"];

function EcranResultat({ resultat, today, onFaite: basculer, onModifier, onRecommencer, suite }: {
  resultat: Resultat; today: string;
  onFaite: (id: string) => void; onModifier: () => void; onRecommencer: () => void; suite?: React.ReactNode;
}) {
  const titre = useTitreFocalise();
  const onFaite = (id: string) => {
    basculer(id);
    // Le bouton cliqué disparaît : sans cela, le clavier repartirait du haut de la page.
    titre.current?.focus({ preventScroll: true });
  };
  const { premieres, ensuite, aPreparer, avantages, faites } = resultat;
  const total = premieres.length + ensuite.length + aPreparer.length + avantages.length;
  return (
    <div>
      <h2 ref={titre} tabIndex={-1} className={`${INTERTITRE} scroll-mt-6 focus:outline-none`}>
        {premieres.length ? NOMBRES[premieres.length] : total ? "Rien d'obligatoire dans l'immédiat" : faites.length ? "Tout est déjà fait" : "Rien ne ressort de vos réponses"}
      </h2>
      <p className="mt-2 max-w-[62ch] leading-relaxed text-ink-2">
        {premieres.length
          ? "D'après vos réponses, vous êtes probablement concerné. Les obligations déjà en vigueur passent devant, puis les plus rapides à traiter."
          : "Ce résultat ne porte que sur les sujets couverts par le diagnostic. D'autres obligations peuvent vous concerner."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3 print:hidden">
        {total > 0 && <button type="button" onClick={() => window.print()} className={SECONDAIRE}>Imprimer ou enregistrer en PDF</button>}
        <button type="button" onClick={onModifier} className={SECONDAIRE}>Modifier mes réponses</button>
      </div>

      {premieres.length > 0 && (
        <ol className="mt-8 divide-y divide-rule border-y border-rule">
          {premieres.map((a, i) => <PremiereAction key={a.id} action={a} numero={i + 1} today={today} onFaite={() => onFaite(a.id)} />)}
        </ol>
      )}
      {faites.length > 0 && (
        <div className="mt-4 text-sm text-ink-2 print:hidden">
          <p className="font-semibold">Déjà fait</p>
          <ul className="mt-1">
            {faites.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-3">
                <span>{a.intitule}</span>
                <button type="button" onClick={() => onFaite(a.id)} className="min-h-10 font-semibold text-prusse underline underline-offset-4 dark:text-ink">Remettre dans la liste</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <MailPrestataire actions={[...premieres, ...avantages, ...ensuite, ...aPreparer]} />
      <Liste titre="Ensuite" texte="À traiter une fois les premières actions lancées." actions={ensuite} />
      <Liste titre="À préparer" texte="La date d'application reste à confirmer par la loi française." actions={aPreparer} />
      <Liste titre="À votre avantage" texte="Ce que la loi vous permet de demander à vos fournisseurs." actions={avantages} />

      <p className="mt-12 max-w-[62ch] text-sm leading-relaxed text-ink-3">
        Ce diagnostic informe, il ne remplace pas un conseil juridique. Vos réponses restent dans cette page : elles ne sont ni envoyées ni enregistrées.
      </p>
      <button type="button" onClick={onRecommencer} className="mt-1 min-h-11 text-sm font-semibold text-prusse underline underline-offset-4 print:hidden dark:text-ink">Recommencer</button>
      {suite}
    </div>
  );
}

function PremiereAction({ action: a, numero, today, onFaite }: { action: ActionClassee; numero: number; today: string; onFaite: () => void }) {
  return (
    <ActionNumerotee
      numero={numero}
      titre={<>{a.intitule} <StatutRelecture statut={a.statut} /></>}
      reperes={
        <>
          <span className="font-semibold text-vermillon">{a.date <= today ? "Déjà en vigueur" : `Avant le ${formatDate(a.date)}`}</span>
          {a.effort && <span>Effort {a.effort.toLowerCase()}</span>}
          <span>{a.reglementation}</span>
        </>
      }
      raisons={a.raisons}
      description={a.description}
      etapes={a.aFaire}
      risque={a.risque}
    >
      <button type="button" onClick={onFaite} className="min-h-11 font-semibold text-prusse underline underline-offset-4 dark:text-ink">C&apos;est déjà fait</button>
      {a.sourceOfficielle && (
        <a href={a.sourceOfficielle} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-prusse hover:underline dark:text-ink">
          Texte officiel <IconeExterne className="h-3.5 w-3.5" />
        </a>
      )}
    </ActionNumerotee>
  );
}

function Liste({ titre, texte, actions }: { titre: string; texte: string; actions: ActionClassee[] }) {
  if (!actions.length) return null;
  return (
    <section className="mt-12">
      <h2 className={INTERTITRE}>{titre}</h2>
      <p className="mt-1.5 mb-4 text-ink-2">{texte}</p>
      <ul className="space-y-2">{actions.map((a) => <FicheEntreprise key={a.id} impact={a} niveau={3} />)}</ul>
    </section>
  );
}

function MailPrestataire({ actions }: { actions: ActionClassee[] }) {
  return (
    <MessageACopier
      titre="Le mail à envoyer à votre prestataire"
      texte="Choisissez l'outil concerné : les questions viennent de vos actions."
      libelleChoix="Outil concerné"
      messages={destinataires(actions).map((d) => ({ libelle: d, ...composerMail(d, actions) }))}
    />
  );
}
