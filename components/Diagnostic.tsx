"use client";

import { useEffect, useRef, useState } from "react";
import {
  basculerReponse, classerActions, composerMail, destinataires, questionsUtiles,
  type ActionClassee, type ActionDiagnostic, type Question, type Reponses, type Resultat,
} from "@/lib/diagnostic";
import { formatDate } from "@/lib/format";
import { FicheEntreprise } from "./FicheEntreprise";
import { IconeExterne } from "./Icones";
import { StatutRelecture } from "./RegleBadges";
import { INTERTITRE } from "./vitrine/TitrePage";

const BOUTON = "inline-flex min-h-11 items-center justify-center rounded-md px-5 font-semibold transition-colors";
const PRINCIPAL = `${BOUTON} bg-prusse text-prusse-ink hover:bg-prusse-2`;
const SECONDAIRE = `${BOUTON} border border-rule-2 text-prusse hover:border-prusse hover:bg-prusse-soft dark:text-ink`;

// Une question par écran, puis le résultat. Les réponses vivent dans cette page seulement : rien n'est envoyé ni enregistré.
export function Diagnostic({ actions, today, suite }: { actions: ActionDiagnostic[]; today: string; suite?: React.ReactNode }) {
  const questions = questionsUtiles(actions);
  const [etape, setEtape] = useState(0);
  const [reponses, setReponses] = useState<Reponses>({});
  const [faites, setFaites] = useState<string[]>([]);
  const titre = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);

  // À chaque étape, le lecteur d'écran et le clavier repartent du nouveau titre.
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    titre.current?.focus({ preventScroll: true });
    titre.current?.scrollIntoView({ block: "nearest" });
  }, [etape]);

  function recommencer() {
    setReponses({});
    setFaites([]);
    setEtape(0);
  }

  if (etape < questions.length) {
    const question = questions[etape];
    return (
      <EcranQuestion
        key={question.id}
        question={question}
        numero={etape + 1}
        total={questions.length}
        choix={reponses[question.id] ?? []}
        titre={titre}
        onChoisir={(id) => setReponses((r) => ({ ...r, [question.id]: basculerReponse(question, r[question.id] ?? [], id) }))}
        onSuivant={() => setEtape(etape + 1)}
        onPrecedent={etape > 0 ? () => setEtape(etape - 1) : undefined}
      />
    );
  }

  return (
    <EcranResultat
      resultat={classerActions(actions, reponses, today, faites)}
      today={today}
      titre={titre}
      onFaite={(id) => {
        setFaites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
        // Le bouton cliqué disparaît : sans cela, le clavier repartirait du haut de la page.
        titre.current?.focus({ preventScroll: true });
      }}
      onModifier={() => setEtape(0)}
      onRecommencer={recommencer}
      suite={suite}
    />
  );
}

function EcranQuestion({ question, numero, total, choix, titre, onChoisir, onSuivant, onPrecedent }: {
  question: Question; numero: number; total: number; choix: string[]; titre: React.RefObject<HTMLHeadingElement | null>;
  onChoisir: (id: string) => void; onSuivant: () => void; onPrecedent?: () => void;
}) {
  const [erreur, setErreur] = useState(false);
  const manque = erreur && choix.length === 0;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (choix.length) onSuivant();
        else setErreur(true);
      }}
      className="rounded-xl bg-prusse-soft p-4 sm:p-6"
    >
      <div className="mb-5">
        <p className="text-sm text-ink-2">Question {numero} sur {total}</p>
        <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-sheet">
          <div className="h-full origin-left rounded-full bg-prusse transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none" style={{ transform: `scaleX(${numero / total})` }} />
        </div>
      </div>
      <h2 id="question" ref={titre} tabIndex={-1} className={`${INTERTITRE} scroll-mt-6 focus:outline-none`}>{question.titre}</h2>
      {(question.aide || question.plusieurs) && (
        <p id="aide" className="mt-2 max-w-[62ch] text-ink-2">
          {[question.plusieurs && "Plusieurs réponses possibles.", question.aide].filter(Boolean).join(" ")}
        </p>
      )}
      <div role={question.plusieurs ? "group" : "radiogroup"} aria-labelledby="question" aria-describedby={question.aide || question.plusieurs ? "aide" : undefined} className="mt-5 grid gap-2">
        {question.options.map((o) => (
          <label
            key={o.id}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-rule-2 bg-sheet px-4 py-3 leading-snug transition-colors hover:border-prusse has-checked:border-prusse has-checked:bg-prusse has-checked:text-prusse-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-vermillon"
          >
            <input
              type={question.plusieurs ? "checkbox" : "radio"}
              name={question.id}
              value={o.id}
              checked={choix.includes(o.id)}
              onChange={() => onChoisir(o.id)}
              className="h-4 w-4 shrink-0 accent-prusse outline-none"
            />
            <span>{o.libelle}</span>
          </label>
        ))}
      </div>
      <p role="alert" className="mt-3 min-h-6 text-sm font-semibold text-vermillon">{manque && "Choisissez une réponse pour continuer."}</p>
      <div className="mt-1 flex flex-wrap gap-3">
        <button type="submit" className={PRINCIPAL}>{numero === total ? "Voir mes actions" : "Continuer"}</button>
        {onPrecedent && <button type="button" onClick={onPrecedent} className={`${BOUTON} text-prusse hover:underline dark:text-ink`}>Question précédente</button>}
      </div>
    </form>
  );
}

const NOMBRES = ["", "Votre première action", "Vos deux premières actions", "Vos trois premières actions"];

function EcranResultat({ resultat, today, titre, onFaite, onModifier, onRecommencer, suite }: {
  resultat: Resultat; today: string; titre: React.RefObject<HTMLHeadingElement | null>;
  onFaite: (id: string) => void; onModifier: () => void; onRecommencer: () => void; suite?: React.ReactNode;
}) {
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
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 py-7 sm:grid-cols-[3rem_minmax(0,1fr)] print:break-inside-avoid">
      <span aria-hidden="true" className="text-[2rem] font-semibold leading-none text-titre sm:text-[2.5rem]">{numero}</span>
      <div className="min-w-0">
        <h3 className="text-xl font-semibold leading-snug text-pretty">{a.intitule} <StatutRelecture statut={a.statut} /></h3>
        <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-ink-2">
          <span className="font-semibold text-vermillon">{a.date <= today ? "Déjà en vigueur" : `Avant le ${formatDate(a.date)}`}</span>
          {a.effort && <span>Effort {a.effort.toLowerCase()}</span>}
          <span>{a.reglementation}</span>
        </p>
        {a.raisons.length > 0 && <p className="mt-3 leading-relaxed"><span className="font-semibold">Pourquoi vous : </span>{a.raisons.join(", ")}.</p>}
        {a.description && <p className="mt-2 max-w-[62ch] leading-relaxed text-ink-2">{a.description}</p>}
        {a.aFaire.length > 0 && (
          <>
            <h4 className="mt-4 font-semibold">Que faire</h4>
            <ol className="mt-1.5 max-w-[62ch] list-decimal space-y-1.5 pl-5 leading-relaxed marker:text-ink-3">
              {a.aFaire.map((e) => <li key={e}>{e}</li>)}
            </ol>
          </>
        )}
        {a.risque && <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-ink-2"><span className="font-semibold text-ink">Si rien n&apos;est fait : </span>{a.risque}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm print:hidden">
          <button type="button" onClick={onFaite} className="min-h-11 font-semibold text-prusse underline underline-offset-4 dark:text-ink">C&apos;est déjà fait</button>
          {a.sourceOfficielle && (
            <a href={a.sourceOfficielle} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-prusse hover:underline dark:text-ink">
              Texte officiel <IconeExterne className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </li>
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
  const choix = destinataires(actions);
  const [voulu, setVoulu] = useState<string | null>(null);
  const [etat, setEtat] = useState<"" | "copie" | "echec">("");
  if (!choix.length) return null;
  // Le destinataire choisi peut disparaître quand une action est marquée faite.
  const destinataire = voulu && choix.includes(voulu) ? voulu : choix[0];
  const { objet, corps } = composerMail(destinataire, actions);

  async function copier() {
    try {
      await navigator.clipboard.writeText(`${objet}\n\n${corps}`);
      setEtat("copie");
    } catch {
      setEtat("echec");
    }
  }

  return (
    <section aria-labelledby="mail" className="mt-12 print:break-inside-avoid">
      <h2 id="mail" className={INTERTITRE}>Le mail à envoyer à votre prestataire</h2>
      <p className="mt-1.5 max-w-[62ch] text-ink-2">Choisissez l&apos;outil concerné : les questions viennent de vos actions.</p>
      <label className="mt-4 block print:hidden">
        <span className="mb-1.5 block text-sm font-semibold">Outil concerné</span>
        <select value={destinataire} onChange={(e) => { setVoulu(e.target.value); setEtat(""); }} className="champ min-h-11 w-full max-w-sm !text-base">
          {choix.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <div className="mt-4 rounded-xl bg-prusse-soft p-4 sm:p-5">
        <p className="font-semibold">Objet : {objet}</p>
        <p className="mt-3 max-w-[66ch] whitespace-pre-line leading-relaxed">{corps}</p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 print:hidden">
        <button type="button" onClick={copier} className={PRINCIPAL}>Copier le mail</button>
        <a href={`mailto:?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`} className={SECONDAIRE}>Ouvrir dans ma messagerie</a>
        <span role="status" className="text-sm text-ink-2">{etat === "copie" ? "Mail copié." : etat === "echec" ? "Copie impossible : sélectionnez le texte à la main." : ""}</span>
      </div>
    </section>
  );
}
