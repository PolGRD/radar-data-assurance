# 0010. Diagnostic réglementaire pour PME et ETI

Date : 22 décembre 2026. Statut : acceptée. Complète les ADR 0002 et 0005.

## Contexte

Le calendrier dit quand un texte s'applique, pas par où commencer. Paul veut un outil d'appel pour les dirigeants de PME et d'ETI, sans passer en activité commerciale (ADR 0002), sans API IA et sans coût.

## Décision

- Une page publique `/diagnostic` pose jusqu'à sept questions, puis donne trois premières actions, un mail au prestataire, et les suites (« Ensuite », « À préparer », « À votre avantage »).
- Le lien entre une réponse et une fiche vit dans Notion, base Impacts : « Déclencheurs », « Nature » (obligation ou droit), « Ordre » (départage). Les questions, elles, sont dans `lib/diagnostic.ts` : un nouveau déclencheur demande une nouvelle réponse, donc du code.
- Classement : obligations en vigueur, puis à moins de douze mois, puis au-delà ; à urgence égale, l'effort le plus faible ; puis « Ordre ». Une action par sujet tant qu'il y a au moins trois sujets. Une date à confirmer n'entre jamais dans les trois.
- La page publique lit les jalons de `construireFrisePublique` : seules les fiches « Validé » reliées à une échéance datée sortent. L'aperçu privé `/relecture/diagnostic` montre aussi les fiches « À relire ».
- Une question dont aucune fiche en ligne ne dépend n'est pas posée, et la page annonce les sujets couverts.
- Les réponses restent dans la page : ni envoi, ni enregistrement, ni mesure d'usage.
- Ni offre, ni prise de contact : la fin de page présente l'auteur et renvoie au Parcours et aux articles.

## Conséquences

- Valider une fiche suffit à enrichir le diagnostic, dans l'heure.
- La taille en salariés est une approximation (la loi regarde aussi le chiffre d'affaires et le bilan) : le résultat dit « probablement concerné ».
- Une obligation en vigueur mais lourde passe devant une obligation proche et plus simple. À rouvrir si les premiers utilisateurs jugent cet ordre contre-intuitif.
- Sans mesure d'usage, seul le retour direct des lecteurs dira si l'outil sert.
