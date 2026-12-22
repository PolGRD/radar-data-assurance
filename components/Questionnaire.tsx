"use client";

import { useEffect, useRef, useState } from "react";
import { basculerReponse, type Question, type Reponses } from "@/lib/questionnaire";
import { INTERTITRE } from "./vitrine/TitrePage";

const BOUTON = "inline-flex min-h-11 items-center justify-center rounded-md px-5 font-semibold transition-colors";
const PRINCIPAL = `${BOUTON} bg-prusse text-prusse-ink hover:bg-prusse-2`;
export const SECONDAIRE = `${BOUTON} border border-rule-2 text-prusse hover:border-prusse hover:bg-prusse-soft dark:text-ink`;

type EtatResultat = { reponses: Reponses; modifier: () => void; recommencer: () => void };

// À chaque nouvel écran, le lecteur d'écran et le clavier repartent de son titre.
export function useTitreFocalise(actif = true) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!actif) return;
    titre.current?.focus({ preventScroll: true });
    titre.current?.scrollIntoView({ block: "nearest" });
  }, [actif]);
  return titre;
}

// Une question par écran, puis le résultat. Les réponses vivent dans cette page seulement : rien n'est envoyé ni enregistré.
// `questions` reçoit les réponses : une question peut disparaître quand une réponse précédente la rend inutile.
export function Questionnaire({ questions: aPoser, resultat, onRecommencer }: {
  questions: (reponses: Reponses) => Question[]; resultat: (etat: EtatResultat) => React.ReactNode; onRecommencer?: () => void;
}) {
  const [etape, setEtape] = useState(0);
  const [reponses, setReponses] = useState<Reponses>({});
  const [commence, setCommence] = useState(false); // au chargement de la page, le focus reste où il est
  const questions = aPoser(reponses);

  function aller(vers: number) {
    setCommence(true);
    setEtape(vers);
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
        focaliser={commence}
        onChoisir={(id) => setReponses((r) => ({ ...r, [question.id]: basculerReponse(question, r[question.id] ?? [], id) }))}
        onSuivant={() => aller(etape + 1)}
        onPrecedent={etape > 0 ? () => aller(etape - 1) : undefined}
      />
    );
  }

  return resultat({
    reponses,
    modifier: () => aller(0),
    recommencer: () => {
      setReponses({});
      aller(0);
      onRecommencer?.();
    },
  });
}

function EcranQuestion({ question, numero, total, choix, focaliser, onChoisir, onSuivant, onPrecedent }: {
  question: Question; numero: number; total: number; choix: string[]; focaliser: boolean;
  onChoisir: (id: string) => void; onSuivant: () => void; onPrecedent?: () => void;
}) {
  const [erreur, setErreur] = useState(false);
  const titre = useTitreFocalise(focaliser);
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
        <p className="text-sm text-ink-2">{question.partie && <><span className="font-semibold text-ink">{question.partie}</span><span aria-hidden="true">, </span></>}{question.partie ? "question" : "Question"} {numero} sur {total}</p>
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

export function ActionNumerotee({ numero, titre, reperes, raisons, description, etapes, risque, children }: {
  numero: number; titre: React.ReactNode; reperes?: React.ReactNode; raisons: string[]; description: string; etapes: string[]; risque?: string; children?: React.ReactNode;
}) {
  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 py-7 sm:grid-cols-[3rem_minmax(0,1fr)] print:break-inside-avoid">
      <span aria-hidden="true" className="text-[2rem] font-semibold leading-none text-titre sm:text-[2.5rem]">{numero}</span>
      <div className="min-w-0">
        <h3 className="text-xl font-semibold leading-snug text-pretty">{titre}</h3>
        {reperes && <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-ink-2">{reperes}</p>}
        {raisons.length > 0 && <p className="mt-3 leading-relaxed"><span className="font-semibold">Pourquoi vous : </span>{raisons.join(", ")}.</p>}
        {description && <p className="mt-2 max-w-[62ch] leading-relaxed text-ink-2">{description}</p>}
        {etapes.length > 0 && (
          <>
            <h4 className="mt-4 font-semibold">Que faire</h4>
            <ol className="mt-1.5 max-w-[62ch] list-decimal space-y-1.5 pl-5 leading-relaxed marker:text-ink-3">
              {etapes.map((e) => <li key={e}>{e}</li>)}
            </ol>
          </>
        )}
        {risque && <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-ink-2"><span className="font-semibold text-ink">Si rien n&apos;est fait : </span>{risque}</p>}
        {children && <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm print:hidden">{children}</div>}
      </div>
    </li>
  );
}

export type Message = { libelle: string; objet: string; corps: string };

export function MessageACopier({ titre, texte, libelleChoix, messages }: { titre: string; texte: string; libelleChoix: string; messages: Message[] }) {
  const [voulu, setVoulu] = useState<string | null>(null);
  const [etat, setEtat] = useState<"" | "copie" | "echec">("");
  if (!messages.length) return null;
  // Le message choisi peut disparaître quand une action est marquée faite.
  const message = messages.find((m) => m.libelle === voulu) ?? messages[0];
  const { objet, corps } = message;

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
      <h2 id="mail" className={INTERTITRE}>{titre}</h2>
      <p className="mt-1.5 max-w-[62ch] text-ink-2">{texte}</p>
      <label className="mt-4 block print:hidden">
        <span className="mb-1.5 block text-sm font-semibold">{libelleChoix}</span>
        <select value={message.libelle} onChange={(e) => { setVoulu(e.target.value); setEtat(""); }} className="champ min-h-11 w-full max-w-sm !text-base">
          {messages.map((m) => <option key={m.libelle}>{m.libelle}</option>)}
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
