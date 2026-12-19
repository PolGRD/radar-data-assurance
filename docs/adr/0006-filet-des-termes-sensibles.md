# 0006. Filet des termes sensibles sur la vitrine

Date : 19 décembre 2026. Statut : acceptée. Complète les listes blanches des ADR 0004 et 0005.

## Contexte

Les listes blanches décident quels champs Notion deviennent publics, pas ce que contient leur texte. Un texte peut nommer un client ou l'employeur (cas réel : une échéance citait un assureur client). La règle « aucune donnée Sopra Steria ni client » repose alors sur la seule relecture.

## Décision

- Les pages publiques remplacent, avant affichage, les noms listés dans la variable d'environnement `TERMES_SENSIBLES` (format `terme=remplaçant;…`, remplaçant par défaut « un client »).
- La liste vit dans Vercel, pas dans le code : écrite dans le dépôt, elle exposerait elle-même ces noms.
- Le remplacement ignore la casse, respecte les mots entiers, préfère le terme le plus long et ne touche pas aux champs techniques (identifiants, adresses de pages, liens).
- `lib/vitrine.ts` est la seule porte des pages publiques vers Notion ; un test interdit à `app/(public)` et au plan du site d'importer `lib/notion.ts`. La relecture privée des articles passe par la même porte, pour montrer le texte tel qu'il sera publié.

## Conséquences

- C'est un filet, pas une garantie : il n'attrape que les noms listés, ni une identification indirecte, ni un nom dans l'adresse d'un article. La relecture et la revue du dimanche restent la première protection.
- Modifier la liste dans Vercel demande un redéploiement pour être pris en compte.
- L'espace privé garde les noms réels.
