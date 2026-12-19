# 0004. Parcours lu dans le second cerveau, par liste blanche

Date : 19 décembre 2026. Statut : acceptée. Applique la conséquence « filtre explicite » de l'ADR 0002.

## Contexte

La page publique `/parcours` présente une carte : domaines, compétences et terrains où elles ont été exercées. Ces informations existent déjà dans le second cerveau Notion, dans les bases Compétences et Références de mission, tenues à jour pour les appels d'offres. Ces bases contiennent aussi des champs privés : titres de mission, périodes, cadre, rôle, résultats, commentaires. Certains nomment un employeur ou un client en toutes lettres.

## Décision

- Le site lit directement ces deux bases. Il n'y a pas de base « Terrains » séparée : une seule source à tenir à jour.
- L'intégration « Radar site » a accès en lecture aux deux bases. Elle ne voit pas le reste du second cerveau.
- `lib/parcours.ts` ne lit qu'une liste blanche de champs. Pour les compétences : nom, catégorie (le domaine) et niveau, et seulement si « Mise en avant AO » vaut « Cœur d'offre » ou « Complémentaire ». Pour les missions : secteur (le terrain), type de client, expertises et compétences liées. Une mission « Interne uniquement » ou sans secteur est ignorée.
- Un test fait échouer la livraison si une valeur d'un champ privé apparaît dans la carte.

## Conséquences

- Paul publie ou retire une compétence en changeant « Mise en avant AO » dans Notion, sans toucher au code.
- La clé de l'intégration peut techniquement lire les champs privés de ces deux bases. Le code ne les lit pas ; c'est le compromis accepté contre une deuxième source à maintenir.
- Un nouveau champ à afficher s'ajoute dans `lib/parcours.ts` et dans son test, après vérification qu'il ne peut nommer personne.
