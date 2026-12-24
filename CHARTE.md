# Charte graphique Paul Girardeau

Identité de la marque Paul Girardeau : vitrine publique du site, documents, présentations et, plus tard, contrats. Trois mots la guident et tranchent les hésitations : **rigoureuse, claire, accessible**. Elle doit paraître sérieuse et se décliner partout : web clair et sombre, Word, PowerPoint, impression noir et blanc. Sur le site, la vitrine publique s'affiche toujours en clair, même si l'appareil du visiteur est en mode sombre (choix du 20/12/2026, plus lisible) ; le mode sombre reste réservé à l'espace privé.

Source unique : les couleurs vivent dans `charte/jetons.css`. Ce document les recopie pour la lecture, et un test automatique (`charte/charte.test.ts`) échoue si les deux divergent. Pour changer une couleur, modifier les deux, jamais l'un sans l'autre.

L'espace privé (rubrique Radar Data Assurance) garde son identité « éphéméride de bureau » décrite dans `DESIGN.md` : mêmes couleurs, typographie différente (ADR 0003).

## Couleurs

Trois familles, pas plus. Toujours à plat : **jamais de dégradé**.

### Couleur de marque : le bleu de Prusse

| Nom | Jeton | Valeur | Usage |
| --- | --- | --- | --- |
| Bleu de Prusse foncé | `--charte-prusse-900` | `#0f2c61` | Titres, nom de la marque sur fond clair |
| Bleu de Prusse | `--charte-prusse-700` | `#163a7a` | La signature : monogramme, liens, bandeaux, accents |
| Bleu moyen | `--charte-prusse-400` | `#6f8bc0` | Graphiques et traits sur fond clair ; couleur de marque en mode sombre |
| Bleu très pâle | `--charte-prusse-50` | `#e3eaf7` | Fonds d'encadrés, lignes alternées de tableaux |

### Neutres

| Nom | Jeton | Valeur | Usage |
| --- | --- | --- | --- |
| Encre | `--charte-encre` | `#14203a` | Texte courant ; fond du mode sombre |
| Gris | `--charte-gris` | `#5f6a84` | Textes secondaires, légendes |
| Filet | `--charte-filet` | `#dce1eb` | Traits de séparation, bordures |
| Blanc | `--charte-blanc` | `#ffffff` | Fond, texte sur bleu de Prusse |

### Signal

| Nom | Jeton | Valeur | Usage |
| --- | --- | --- | --- |
| Vermillon | `--charte-vermillon` | `#c8321c` | Alerte, échéance, point critique. Rare, jamais décoratif, jamais dans le monogramme |

Règle de proportion : bleu et neutres font 95 % de chaque support ; le vermillon reste l'exception, c'est ce qui lui donne sa force.

### Associations lisibles

Vérifiées par le test (norme WCAG AA, 4,5:1 pour le texte courant) :

- encre, gris ou bleu de Prusse sur blanc ;
- blanc sur bleu de Prusse ;
- bleu de Prusse foncé ou encre sur bleu très pâle ;
- vermillon sur blanc ;
- bleu moyen sur encre (mode sombre).

À éviter : le gris sur le bleu très pâle (4,48:1, juste sous le seuil) et le bleu moyen sur blanc pour du texte (3,4:1, suffisant seulement pour un graphique ou un trait).

## Typographie

Une seule famille : **IBM Plex Sans** (licence libre OFL, Google Fonts, installable sous Windows et macOS).

- Titres : Plex Sans semi-gras (600). Texte : Plex Sans normal (400). Pas d'italique décorative, pas de capitales sur plus de quelques mots.
- Sur la vitrine, Plex est la seule police chargée, dates et chiffres compris. Le titre de chaque page a une taille unique (composant `TitrePage`) : 36 px sur mobile, 46 px au-delà, bleu de Prusse foncé.
- Rien sous 12 px.
- Variantes de la même famille, si besoin : IBM Plex Serif pour un document plus littéraire, IBM Plex Mono pour du code ou des données.
- Police de secours : **Arial**, pour les fichiers Word et PowerPoint modifiables envoyés à des tiers qui n'auraient pas Plex. Les PDF embarquent la police.

Choix provisoire, à confirmer sur les premières maquettes : changer de police ne touche à rien d'autre dans la charte.

## Monogramme

« PG » en Plex Sans semi-gras, blanc, dans un carré bleu de Prusse aux coins légèrement arrondis.

- Fichiers : `charte/monogramme-pg.svg` (vectoriel, lettres converties en tracés, aucune police requise) et `charte/monogramme-pg.png` (512 × 512).
- Usages : icône d'onglet du navigateur, photo de profil, pied de page de présentation, image d'aperçu des articles sur les réseaux.
- Ailleurs, le nom « Paul Girardeau » s'écrit simplement en Plex Sans semi-gras, bleu de Prusse foncé. Ce n'est pas un logo à dessiner.
- Interdits : déformer, recolorer (hors version blanche sur fond bleu), ajouter une ombre, un contour ou un symbole.

## Ce que la charte refuse

- Les clichés de l'IA : dégradés, néon, réseaux de neurones lumineux, fonds noirs futuristes.
- Les clichés du conseil : bleu marine générique, photos d'illustration de poignées de main ou de réunions.
- Les effets : ombres portées marquées, flous, animations gratuites, émojis dans les titres.

Le mouvement est permis quand il explique quelque chose : la carte du Parcours se déploie du centre vers les domaines puis les compétences, et un terrain trace son chemin. Un seul moment animé par page, aucun si le visiteur a réduit les animations.

## Déclinaisons

| Support | État |
| --- | --- |
| Vitrine publique du site | À venir (étape 2 : structure de la vitrine) |
| Modèle Word | Plus tard, à partir de ces valeurs |
| Modèle PowerPoint | Plus tard, à partir de ces valeurs |
