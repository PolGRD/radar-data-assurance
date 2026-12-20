# 0009. Frise tenue à jour par le collecteur, dates saisies par Paul

Date : 20 décembre 2026. Statut : acceptée. Complète l'ADR 0005, dont la dernière conséquence (« échéances tenues à la main ») est remplacée.

## Contexte

Paul veut que la frise réglementaire se mette à jour sans son intervention. Deux choses vieillissent : le statut (« À venir » reste affiché après la date) et la date elle-même quand un texte européen est modifié (l'omnibus numérique a reporté plusieurs étapes de l'AI Act) ou qu'une proposition est adoptée (DSP3, RSP1).

La base CELLAR de l'Office des publications de l'UE répond en SPARQL, sans clé ni coût, à la question « quels actes modifient ou adoptent ce texte ? ». Elle ne dit pas quelle étape change : une échéance correspond souvent à un article précis (six étapes de l'AI Act pour un seul règlement), et cet article n'est pas dans les métadonnées. Lire le texte pour en extraire la date demanderait une IA, exclue en phase 1.

## Décision

- Le collecteur quotidien (`collecteur/echeances.py`) passe « À venir » et « Reportée » à « En vigueur » le jour de l'échéance. Publié dans l'heure, sans validation.
- Il interroge CELLAR pour chaque texte européen cité en « Source officielle » (ELI ou CELEX). Un acte inconnu jusque-là passe les échéances liées à « À vérifier » (« Date estimée » sur la vitrine) et remplit leur champ « Alerte ». Le jour même, un e-mail part à l'adresse du digest (Resend, mêmes secrets) avec le lien vers la ligne Notion à corriger ; l'alerte est rappelée dans le digest du lundi. Le premier passage mémorise les actes existants dans « Actes connus » sans alerter.
- Le code ne change jamais une date. Paul corrige la date et le statut ; l'alerte s'efface d'elle-même quand l'échéance quitte « À vérifier ».
- Si CELLAR ne répond pas, les statuts du jour passent quand même et la surveillance attend le lendemain ; une panne de cette étape ne bloque pas la collecte RSS.

## Conséquences

- Une échéance sans source EUR-Lex (texte français, page de l'ACPR, actualité de la Commission) n'a que la mise à jour du statut. Pour la surveiller, mettre en source l'adresse EUR-Lex du texte.
- Une échéance « En vigueur » touchée par un nouvel acte repasse « À vérifier » : c'est voulu, un acte modificatif peut aussi supprimer ou décaler une obligation déjà applicable.
- À rouvrir si les alertes deviennent trop nombreuses pour être traitées à la main (par exemple corrections mineures signalées comme modifications), ou si une IA est autorisée et peut lire l'article qui fixe la date.
