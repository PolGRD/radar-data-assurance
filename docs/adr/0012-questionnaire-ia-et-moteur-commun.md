# 0012. Questionnaire IA et moteur commun

Date : 22 décembre 2026. Statut : proposée, en aperçu privé. Complète les ADR 0002, 0010 et 0011.

## Contexte

Le site se partage en deux volets : ce que la loi demande (diagnostic, calendrier) et ce que l'entreprise décide pour l'IA. Paul veut éveiller les dirigeants de PME à l'IA utilisée sans cadre par leurs salariés, aux données qui sortent et à la dépendance envers des fournisseurs étrangers.

## Décision

- Un seul questionnaire en trois parties (usages, données, dépendance), plutôt qu'un test de souveraineté à part : les questions demandent des faits, le résultat montre la dépendance.
- Moteur commun : `lib/questionnaire.ts` et `components/Questionnaire.tsx` ne connaissent aucun sujet. Le diagnostic réglementaire et le questionnaire IA les utilisent tous les deux.
- Les règles sont dans `lib/diagnosticIa.ts` : l'ordre du tableau est l'ordre de priorité, une action ne sort qu'avec une raison tirée des réponses, trois premières actions au plus.
- « Je ne sais pas » donne une action, jamais un reproche. Un fournisseur américain n'est pas un problème en soi : l'action ne sort qu'avec des données sensibles.
- Les affirmations juridiques viennent des pages de la CNIL citées à l'écran.

## Conséquences

- Les textes des actions sont dans le code pendant l'aperçu, ce qui déroge à la règle « Notion, seul back-office ». À trancher avant la mise en ligne : les déplacer dans Notion si Paul veut les modifier lui-même.
- « Louer ou héberger son IA » viendra après, pour les entreprises qui ont des données à garder chez elles ou un volume régulier.
