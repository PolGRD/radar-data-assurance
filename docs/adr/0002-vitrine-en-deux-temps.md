# 0002. Vitrine publique en deux temps

Date : 19 décembre 2026. Statut : acceptée. Assouplit la règle « usage personnel, non commercial » de `CLAUDE.md` et de `SPECIFICATIONS.md`.

## Contexte

La partie publique devient la vitrine professionnelle de Paul Girardeau, en vue d'un passage en freelance dans les prochaines années. Trois contraintes empêchent d'y publier dès maintenant une activité commerciale : la règle non commerciale du projet, le forfait Vercel Hobby réservé à un usage non commercial, et le statut de salarié de l'auteur.

## Décision

- **Maintenant, en public** : la présentation professionnelle (parcours, compétences, formation, certifications) et les articles. C'est de la visibilité d'expert, pas une offre.
- **Toujours interdit en public** : offres de services, tarifs, mention « disponible en freelance », publicité, affiliation, noms d'employeur et de clients dans les contenus, données Sopra Steria ou client.
- **Préparé en privé** : le catalogue d'offres peut être construit dans l'espace protégé par mot de passe.
- **Au passage en freelance** : publication des offres, avec un hébergement qui autorise l'usage commercial et un nom de domaine propre. Cette ADR sera alors remplacée.

## Conséquences

- Toute nouvelle page publique se juge contre la liste « toujours interdit en public ».
- Le contenu public lu dans Notion passe par un filtre explicite (champs et lignes autorisés), jamais par la lecture d'une page privée telle quelle.
