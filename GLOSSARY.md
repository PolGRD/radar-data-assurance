# Radar Data Assurance

Site personnel de Paul Girardeau : une vitrine professionnelle publique et un espace de veille privé, alimentés par Notion.

## Langage

**Marque** :
L'identité Paul Girardeau (nom, monogramme PG, charte) sous laquelle paraissent la vitrine et les documents.
_Éviter_ : logo, branding

**Vitrine** :
La partie publique du site : accueil, articles, parcours, calendrier réglementaire, mentions légales.
_Éviter_ : blog public, site vitrine, landing

**Espace privé** :
La partie protégée par mot de passe : tableau de bord, veille, calendrier, règles, relecture.
_Éviter_ : back-office (Notion est le back-office), admin

**Rubrique Radar Data Assurance** :
La veille et ses analyses, présentées comme une rubrique de la marque.
_Éviter_ : le Radar (seul), le blog

**Charte** :
L'ensemble des règles visuelles de la marque, décrit dans `CHARTE.md`.
_Éviter_ : design system, identité visuelle (au sens de document)

**Parcours** :
La page de la vitrine (`/parcours`) qui présente le profil professionnel sous forme de carte, sans employeur ni clients nommés (sauf double verrou, ADR 0008). Ses **domaines** sont les catégories de compétences ; ses **terrains** sont les secteurs des missions. Un **résumé public** raconte une mission sans nommer le client ; il n'est publié que validé.
_Éviter_ : CV, à propos

**Calendrier réglementaire** :
La frise publique des échéances (`/calendrier-reglementaire`), avec les seuls impacts « Validé ». Le **calendrier** tout court désigne la frise privée (`/calendrier`), qui ajoute règles de gestion et veille. Ses **acteurs concernés** (assureurs, banques, grandes entreprises, ETI, PME, TPE) alimentent le filtre « Vous êtes ». Une **alerte** signale qu'un acte européen a modifié ou adopté le texte d'une échéance : elle la passe « À vérifier » jusqu'à ce que Paul corrige la date (ADR 0009). Une **fiche pratique** est un impact destiné aux entreprises (acteur PME, TPE, ETI ou grande entreprise) : qui est concerné, outils touchés, que faire, quoi demander à son prestataire, risque si rien n'est fait.
_Éviter_ : agenda, roadmap

**Diagnostic** :
Page publique qui transforme quelques réponses sur une entreprise en trois premières actions et un mail à son prestataire. Il s'appuie sur les fiches pratiques de la base Impacts.
_Éviter_ : audit, conseil juridique

**Questionnaire IA** :
Second outil de la vitrine, « Votre IA et vos données » : sept questions au plus sur les usages, les données copiées et la dépendance aux fournisseurs. Il porte sur ce que l'entreprise décide ; le diagnostic, sur ce que la loi demande.
_Éviter_ : test de souveraineté, audit IA

**Déclencheur** :
Situation d'une entreprise (« Vente en ligne », « Chatbot client ») qui fait sortir une fiche pratique dans le diagnostic. Colonne « Déclencheurs » de la base Impacts ; vide, la fiche n'y apparaît jamais.

**Schéma** :
Dessin explicatif d'un article, affiché par le site à la place de l'image `/schemas/<nom>.png` insérée dans Notion (ADR 0013).
_Éviter_ : infographie, illustration
