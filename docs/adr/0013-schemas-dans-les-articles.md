# Les schémas des articles sont dessinés par le site, placés depuis Notion

Un schéma livré comme simple image est illisible sur téléphone et muet pour un lecteur d'écran. Un schéma écrit dans le code ne peut pas être placé par Paul dans son article.

**Décision** : le schéma est un composant du site (`components/schemas/`). Dans Notion, on insère l'image `https://paul-girardeau.vercel.app/schemas/<nom>.png` à l'endroit voulu ; le site reconnaît l'adresse (`lib/schemas.ts`) et affiche le composant. La légende reste celle de l'image dans Notion.

**Conséquences** :
- Déplacer, légender ou retirer un schéma se fait dans Notion. En dessiner un nouveau demande du code.
- L'image sert d'aperçu dans Notion et de visuel à partager. Elle est une capture du composant : la refaire quand le composant change.
- Seules les images déclarées dans `SCHEMAS` sont publiques. Une adresse inconnue s'affiche comme une image ordinaire.
