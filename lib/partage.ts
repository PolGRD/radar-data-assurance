// Liens de partage d'un article : de simples adresses, sans script ni traceur des services visés (ADR 0007).
import { SITE_URL } from "./config";
import type { ArticleBlog } from "./types";

export function liensPartage({ titre, adresse }: Pick<ArticleBlog, "titre" | "adresse">) {
  const url = `${SITE_URL}/blog/${encodeURIComponent(adresse)}`;
  const texte = encodeURIComponent(`${titre}\n${url}`);
  return {
    url,
    services: [
      { nom: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
      { nom: "WhatsApp", href: `https://wa.me/?text=${texte}` },
      { nom: "E-mail", href: `mailto:?subject=${encodeURIComponent(titre)}&body=${texte}` },
    ],
  };
}
