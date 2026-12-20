import type { CSSProperties } from "react";
import { CENTRE, delaisEntree, disposer } from "@/lib/carteParcours";
import type { Carte } from "@/lib/parcours";

// Aperçu de la carte du Parcours pour l'accueil : mêmes positions et même entrée que la vraie carte, sans texte
// ni interaction (le lien qui l'entoure mène à /parcours). Rendu côté serveur, animé en CSS seulement.
const RAYON_COMPETENCE = [0, 3.5, 5, 6.5, 8.5];

type Style = CSSProperties & Record<`--${string}`, string>;

export function ConstellationMini({ carte }: { carte: Carte }) {
  const disposition = disposer(carte);
  const { noeuds, liens } = disposition;
  const delais = delaisEntree(carte, disposition);
  // Cadre au plus juste des points : sans étiquettes, la carte n'a pas besoin de leur place.
  const xs = [...noeuds.values()].map((n) => Math.abs(n.x));
  const ys = [...noeuds.values()].map((n) => Math.abs(n.y));
  const l = Math.max(...xs) + 24;
  const h = Math.max(...ys) + 24;

  return (
    <svg viewBox={`${-l} ${-h} ${2 * l} ${2 * h}`} aria-hidden="true" focusable="false" className="h-auto w-full">
      {liens.map((lien) => {
        const a = noeuds.get(lien.de)!;
        const b = noeuds.get(lien.vers)!;
        const d = Math.max(0, (delais.get(lien.vers) ?? 0) - 40);
        return <path key={`${lien.de}>${lien.vers}`} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} pathLength={1} style={{ "--d": `${d}ms` } as Style} className="carte-lien" />;
      })}
      {[...noeuds.values()].map((n) => {
        const parent = n.type === "competence" && n.domaine ? noeuds.get(n.domaine)! : noeuds.get(CENTRE)!;
        const style: Style = { "--dx": `${(parent.x - n.x).toFixed(1)}px`, "--dy": `${(parent.y - n.y).toFixed(1)}px`, "--d": `${delais.get(n.id) ?? 0}ms` };
        return (
          <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
            <g className="carte-apparait" style={style}>
              {n.type === "centre" && (
                <>
                  <circle r={34} className="carte-centre-fond" />
                  <text y={6} textAnchor="middle" fontSize={17} fontWeight={600} className="carte-monogramme">PG</text>
                </>
              )}
              {n.type === "domaine" && <circle r={12} className="carte-plein" />}
              {n.type === "competence" && <circle r={RAYON_COMPETENCE[n.niveau ?? 1]} className={n.niveau === 4 ? "carte-plein" : "carte-point"} />}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
