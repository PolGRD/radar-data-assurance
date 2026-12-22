# 0011. Vitrine tournée vers les PME des Pays de la Loire

Date : 22 décembre 2026. Statut : acceptée. Complète l'ADR 0002, dont les interdits restent en vigueur.

## Contexte

La vitrine se présentait comme celle d'un spécialiste des données d'assurance. Le calendrier, les fiches pratiques et le diagnostic s'adressent désormais aux PME et aux ETI : un dirigeant qui arrive sur l'accueil ne se reconnaissait pas dans le texte.

## Décision

- Premier public : le dirigeant ou le responsable financier d'une PME des Pays de la Loire. Les ETI restent couvertes ; les TPE viendront plus tard.
- L'assurance reste une spécialité visible (Parcours, profil « Assureurs » du calendrier, articles). Elle n'est plus l'entrée.
- Le nom ne change pas : « Paul Girardeau », même adresse, même charte. « Radar Data Assurance » ne nomme que l'espace privé.
- Le site donne des outils et des articles. Il ne propose ni service, ni tarif, ni rendez-vous (ADR 0002).
- Les textes de positionnement sont dans `lib/positionnement.ts`. La page « À propos » reste dans Notion.
- En public, on écrit « informations » ou « fichiers », pas « patrimoine informationnel ».

## Conséquences

- Changer de discours se fait dans un seul fichier, et un test refuse un vocabulaire d'offre.
- Le texte « À propos » de Notion doit être changé en même temps que la mise en ligne, sinon les deux pages se contredisent.
- À rouvrir au passage en freelance, avec l'ADR 0002.
