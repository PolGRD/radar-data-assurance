# 0008. Missions racontées et clients nommés sur le Parcours, sous validation

Date : 20 décembre 2026. Statut : acceptée. Étend l'ADR 0004 ; assouplit la règle « Aucune donnée client » de CLAUDE.md.

## Contexte

La carte du Parcours ne donnait, pour une compétence, que son domaine et son niveau. Paul veut la relier à du concret : ses missions, des clients quand c'est permis, et la profondeur de son second cerveau. Les champs riches des missions (pitch, rôle, résultats, livrables) peuvent nommer un client ou l'employeur : ils restent privés (ADR 0004).

## Décision

- Les textes publics sont rédigés à part, dans des champs dédiés : « Résumé public » sur une mission, « Description publique » sur une compétence. Ils ne sortent que si la case « Résumé validé » ou « Description validée » est cochée. Une mission n'apparaît dans le panneau que si son résumé est validé ; sa durée sort avec elle.
- Un client n'est nommé que sous double verrou : Citabilité « Nommable » **et** champ « Client public » rempli. Le nom affiché est celui de ce champ, jamais le titre de la mission.
- Le filet des termes sensibles (ADR 0006) s'applique toujours après. Pour qu'un client nommé s'affiche, Paul retire aussi son nom de `TERMES_SENSIBLES` : trois gestes volontaires au total.
- Les preuves d'une compétence (certifications, formations) sortent de la même façon, case « Preuves validées » cochée. Format : une preuve par ligne, « Intitulé (Organisme, date) », suivie si besoin de « : lien ». Seul un lien https devient cliquable.
- Les articles publiés se rattachent aux compétences par une relation « Compétences » dans la base Articles. Seuls le titre et l'adresse d'un article « Publié » à date passée sont repris.
- Les brouillons de résumés et de descriptions peuvent être rédigés par Claude à partir des notes privées ; ils restent invisibles tant que Paul n'a pas coché la validation.

## Conséquences

- Publier une mission ou une description se fait dans Notion, sans toucher au code.
- Nommer un client engage Paul vis-à-vis de son employeur et du client : la charte de prise de parole de l'employeur et l'accord du client se vérifient avant de cocher « Nommable ».
- Réouverture : si un texte validé laisse un jour passer un nom non voulu, on revient à des résumés sans texte libre (secteur, type, durée seulement).
