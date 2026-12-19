# 0003. Une palette partagée, deux typographies

Date : 19 décembre 2026. Statut : acceptée.

La marque Paul Girardeau (vitrine publique, documents) et la rubrique Radar Data Assurance (espace privé) partagent les mêmes couleurs, définies une seule fois dans `charte/jetons.css` et documentées dans `CHARTE.md` ; elles ne diffèrent que par la typographie (IBM Plex Sans pour la marque, chiffres condensés Barlow pour l'éphéméride de la veille). On a préféré cette solution à deux identités indépendantes pour garder une seule source de vérité des couleurs et un lien visuel entre la marque et sa veille, et à une identité unique pour ne pas refaire l'espace privé.

## Conséquences

- Une couleur nouvelle s'ajoute dans `charte/jetons.css`, puis dans `CHARTE.md` (un test vérifie la concordance) ; `app/globals.css` y fait référence au lieu de recopier une valeur.
- Les modèles Word et PowerPoint, le jour venu, reprennent ces mêmes valeurs.
