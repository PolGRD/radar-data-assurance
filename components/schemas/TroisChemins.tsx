// Trois façons d'atteindre les données d'un vieux logiciel : la même forteresse vue de dessus, le même banc déplacé.
// Seuls l'entrée et le chemin changent d'un plan à l'autre.

type Entree = "porte" | "fenetre";

function Plan({ entree, children }: { entree: Entree; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 152" aria-hidden="true" className="block w-full">
      <rect x="32" y="18" width="136" height="116" className="fill-sheet" />
      {/* Remparts, ouverts à droite s'il y a une porte, percés d'une fenêtre à gauche sinon. */}
      <path
        d={entree === "porte" ? "M168 36V18H32V134H168V66" : "M32 101V18H168V134H32V125"}
        className="fill-none stroke-titre" strokeWidth="7" strokeLinejoin="miter"
      />
      {[[32, 18], [168, 18], [32, 134], [168, 134]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 8} y={y - 8} width="16" height="16" className="fill-titre" />
      ))}
      {entree === "fenetre" && <path d="M29.5 101V125M34.5 101V125" className="fill-none stroke-titre" strokeWidth="1.5" />}
      <Donnees x={82} y={37} />
      <Banc x={84} y={84} />
      {children}
    </svg>
  );
}

function Donnees({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="36" height="28" rx="2" className="fill-marque" />
      <path d={`M${x} ${y + 9.5}h36M${x} ${y + 18.5}h36M${x + 13} ${y}v28`} className="fill-none stroke-sheet" strokeWidth="1.5" />
    </g>
  );
}

function Banc({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y + 2}h32M${x} ${y + 7}h32M${x + 5} ${y - 1}v11M${x + 27} ${y - 1}v11`} className="fill-none stroke-ink-3" strokeWidth="2.5" />;
}

const TRACE = "fill-none stroke-marque";
const trait = { strokeWidth: 3.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const Depart = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="5.5" className="fill-marque" />;

const CHEMINS = [
  {
    nom: "La porte de service",
    technique: "API",
    phrase: "Le chemin direct, quand il existe. Les vieux logiciels n'en ont souvent pas.",
    faits: [["Même résultat à chaque fois", "oui"], ["Vitesse", "très rapide"], ["Trace des actions", "facile, si c'est journalisé"]],
    plan: (
      <Plan entree="porte">
        <path d="M190 51H125" className={TRACE} {...trait} />
        <path d="M132 44L125 51L132 58" className={TRACE} {...trait} />
        <Depart x={190} y={51} />
      </Plan>
    ),
  },
  {
    nom: "Le coursier aux yeux bandés",
    technique: "RPA",
    phrase: "Il connaît le trajet par cœur. Un banc a bougé : il s'arrête net.",
    faits: [["Même résultat à chaque fois", "oui, si l'écran ne change pas"], ["Vitesse", "rapide"], ["Trace des actions", "facile, le script est écrit"]],
    plan: (
      <Plan entree="fenetre">
        <path d="M10 113H100V107" className={TRACE} {...trait} />
        <path d="M94 97L106 105M106 97L94 105" className="fill-none stroke-ink" strokeWidth="3" strokeLinecap="round" />
        <Depart x={10} y={113} />
      </Plan>
    ),
  },
  {
    nom: "Le visiteur qui regarde",
    technique: "IA à l'écran",
    phrase: "Il voit le banc et le contourne. Demain, il prendra peut-être un autre chemin.",
    faits: [["Même résultat à chaque fois", "pas garanti"], ["Vitesse", "lente"], ["Trace des actions", "à organiser"]],
    plan: (
      <Plan entree="fenetre">
        <path d="M54 114C90 124 142 118 140 86C139 66 132 56 126 53" className={TRACE} {...trait} strokeWidth={2.5} strokeDasharray="0.1 6" />
        <path d="M10 113C44 113 62 111 64 90C65 72 62 60 74 52" className={TRACE} {...trait} />
        <path d="M65 51L75 51L74 61" className={TRACE} {...trait} />
        <Depart x={10} y={113} />
      </Plan>
    ),
  },
];

export function TroisChemins() {
  return (
    <div className="rounded-xl bg-encadre p-4 text-[0.9375rem] leading-snug sm:p-5">
      <ol className="grid gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-3">
        {CHEMINS.map((c) => (
          <li key={c.technique} className="grid gap-y-3 md:row-span-4 md:grid-rows-subgrid">
            <div className="mx-auto w-full max-w-[13rem] md:max-w-none">{c.plan}</div>
            <div>
              <p className="text-[1.0625rem] font-semibold leading-tight text-titre text-balance">{c.nom}</p>
              <p className="mt-1 text-ink-2">{c.technique}</p>
            </div>
            <p>{c.phrase}</p>
            <dl className="space-y-2 border-t border-rule-2 pt-3 text-sm">
              {c.faits.map(([quoi, valeur]) => (
                <div key={quoi} className="flex flex-wrap justify-between gap-x-3 md:block">
                  <dt className="text-ink-2">{quoi}</dt>
                  <dd className="font-semibold text-titre">{valeur}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ol>
      <ul aria-hidden="true" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-2">
        <li className="flex items-center gap-2"><svg viewBox="0 0 36 28" className="h-4 w-5"><Donnees x={0} y={0} /></svg>Vos données</li>
        <li className="flex items-center gap-2"><svg viewBox="-1 -2 34 13" className="h-3 w-7"><Banc x={0} y={0} /></svg>Le banc : un bouton qui a changé de place</li>
      </ul>
    </div>
  );
}
