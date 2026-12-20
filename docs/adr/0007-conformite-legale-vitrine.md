# 0007. Conformité légale de la vitrine : pas de bandeau, confidentialité dans les mentions légales

Date : 20/12/2026. Statut : accepté.

## Contexte

Audit de conformité (LCEN, RGPD, recommandations CNIL sur les traceurs, RGAA) de la vitrine publique. Paul édite le site en particulier, depuis la France, sans rien vendre ; hébergeur Vercel Inc. (États-Unis). Le code ne collecte aucune donnée sur les visiteurs : aucun formulaire public, aucun compte visiteur, aucune mesure d'audience (Vercel Web Analytics jamais activé), polices auto-hébergées. Le seul cookie, `radar_session`, ne sert qu'à la connexion de Paul à l'espace privé.

## Décision

- Pas de bandeau cookies : aucun traceur non strictement nécessaire. Un bandeau serait une gêne sans objet. À revoir dès qu'un outil tiers (mesure d'audience, vidéo, formulaire) est ajouté.
- Pas de page de politique de confidentialité séparée : le seul traitement est celui des journaux techniques de l'hébergeur. Il est décrit dans une section « Données personnelles et cookies » des mentions légales (ancre `#donnees-personnelles`, lien « Confidentialité et cookies » dans le pied de page).
- Éditeur non professionnel sans coordonnées publiées (LCEN, article 6) ; contact pour les droits via LinkedIn (`PROFIL_LINKEDIN` dans `lib/config.ts`) et via le contact données de Vercel.
- Pas de CGV, CGU ni médiateur : rien n'est vendu et seul Paul a un compte.
- Lisibilité par les agents IA : `llms.txt` généré à partir des articles publiés, données structurées schema.org (`Person` sur l'accueil, `BlogPosting` sur chaque article), robots ouverts sur la seule vitrine.

## Conséquences

Ajouter une mesure d'audience, un formulaire, une newsletter, une vidéo intégrée ou une offre commerciale (passage en freelance, ADR 0002) rouvre cette décision : bandeau éventuel, page de confidentialité dédiée, CGV et médiateur si vente aux particuliers.
