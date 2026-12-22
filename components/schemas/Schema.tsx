import type { NomSchema } from "@/lib/schemas";
import { TroisChemins } from "./TroisChemins";

const COMPOSANTS: Record<NomSchema, React.ComponentType> = { "trois-chemins": TroisChemins };

export function Schema({ nom }: { nom: NomSchema }) {
  const Composant = COMPOSANTS[nom];
  return <Composant />;
}
