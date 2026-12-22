// Intertitre de la vitrine : un cran sous le titre de page, même couleur (accueil, choix « Vous êtes »).
export const INTERTITRE = "text-2xl font-semibold leading-tight tracking-[-0.015em] text-titre text-balance sm:text-[1.75rem]";

// Titre principal d'une page de la vitrine : une seule taille et une seule couleur pour tout le site (CHARTE.md).
export function TitrePage({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h1 className={`text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.025em] text-titre text-balance sm:text-[2.875rem] ${className}`}>
      {children}
    </h1>
  );
}
