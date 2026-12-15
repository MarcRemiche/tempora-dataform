# tempora-dataform

Calculs et contrôles de nuit du reporting Tempora (BigQuery `tempora-finance`), exécutés par Google Cloud Dataform.

Plan et décisions : projet Claude « Budget Tempora », `claude/App_reporting_phase1_Dataform_plan_15-12.md`.

## Règles (mêmes que le dépôt `tempora-reporting`)
- Jamais de modification directe de `main` : une branche courte par sujet, puis une PR validée par Marc.
- Le compte d'exécution `dataform-runner` lit la production (`odoo_raw`, `reporting`, `base`) et n'écrit que dans `reporting_dev`.
- Aucune lecture de la paie (`rh_paie_be`, `rh_paie_fr`), aucune écriture dans Odoo.
- Aucun secret dans le dépôt.
