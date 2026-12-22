# 0005. Calendrier réglementaire public, par liste blanche

Date : 19 décembre 2026. Statut : acceptée. Applique la conséquence « filtre explicite » de l'ADR 0002, sur le modèle de l'ADR 0004.

## Contexte

La frise privée `/calendrier` relie quatre bases : Échéances, Impacts data, Règles de gestion et Veille. Les échéances et les impacts relus ont une valeur pour un visiteur de la vitrine. Les règles de gestion (référentiel de travail), les notes de veille et les impacts encore « À relire » n'ont pas vocation à être publiés.

## Décision

- Une page publique `/calendrier-reglementaire` réutilise le composant `Frise` de l'espace privé, avec les mêmes interactions (dépliage, filtres, adresse par échéance). La frise privée ne change pas.
- `construireFrisePublique` (`lib/calendrier.ts`) recopie champ par champ une liste blanche. Échéance : intitulé, date, date initiale, réglementation, statut, piliers, texte « Impact assurance », source officielle. Impact : intitulé, description, domaines data, fonctions, branches, type, effort, et seulement au statut « Validé ». Ni règles, ni veille, ni identifiants de relation.
- Le statut « À vérifier » s'affiche « Date estimée ».
- Des tests font échouer la livraison si un champ hors liste ou une donnée privée atteint la page.
- Ajout du 20/12/2026 : la frise s'ouvre aux entreprises au-delà de l'assurance. Champs publics « Acteurs concernés » (filtre « Vous êtes ») et « Impact entreprises », ce dernier publié seulement une fois coché « Impact entreprises validé ». La section « Impacts chez l'assureur » ne s'affiche pas pour une échéance qui ne concerne pas les assureurs.
- Ajout du 20/12/2026 (fiches pratiques) : un impact dont les acteurs comptent une taille d'entreprise devient une fiche « Ce que ça change pour vous ». Champs ajoutés à la liste blanche : acteurs concernés, outils concernés, qui est concerné, que faire, à demander au prestataire, si rien n'est fait. Même règle de publication que les autres impacts : seulement au statut « Validé ». Un impact sans acteur reste un impact chez l'assureur.
- Ajout du 22/12/2026 (diagnostic, ADR 0010) : déclencheurs, nature et ordre rejoignent la liste blanche des impacts.

## Conséquences

- Paul publie un impact en le passant à « Validé » dans Notion, sans toucher au code. Tant qu'aucun impact n'est validé, la page montre les échéances seules.
- Le texte « Impact assurance » d'une échéance est public dès qu'elle existe : il s'écrit comme un texte de la vitrine, sans nom de client ni note de travail.
- ~~Les échéances restent tenues à la main dans Notion.~~ Remplacé par l'ADR 0009 : statuts et alertes EUR-Lex tenus par le collecteur, dates saisies par Paul.
