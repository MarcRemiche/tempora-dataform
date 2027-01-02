// Lot 1b (19/12/2026, demande de Marc « fais tout ») : copie d'essai de reporting dans reporting_dev, chaque matin.
// La préproduction tempora-reporting-dev lit reporting_dev (BQ_DATASET=reporting_dev) : on y teste sans toucher aux vrais
// chiffres. Les copies sont recréées à chaque passage (07 h) : une modification faite dans la préproduction ne dure qu'un jour.
// Plan : claude/App_reporting_phase1_Dataform_plan_15-12.md (projet Claude « Budget Tempora »).

const SOURCE = "tempora-finance.reporting";

// Tables de reporting (toutes, sauf sauvegardes et journaux techniques « _… »), liste du 19/12/2026.
const TABLES = [
  "anomalies_billetterie_t", "anomalies_compta_choix", "anomalies_compta_exceptions", "anomalies_compta_t",
  "app_droits", "bilan_plat_t", "bwm_budget_mensuel", "bwm_budget_tiers", "controle_bilan_t", "controle_bnb_t",
  "export_bilan_t", "export_detail_t", "export_encours_t", "export_pnl_t", "pnl_ecritures_t", "pnl_plat_t",
  "provenance_utick", "provenance_utick_communes", "rafraichi_le", "recreatex", "recreatex_lyon",
  "recreatex_maillol", "ref_categories_bilan", "ref_categories_billets", "ref_categories_pnl",
  "ref_categories_tarifs", "ref_comptes_bilan", "ref_comptes_bilan_journal", "ref_comptes_pnl",
  "ref_comptes_pnl_journal", "ref_correspondance_forecast", "ref_correspondance_forecast_journal",
  "ref_departements_fr", "ref_destinataires_anomalies", "ref_destinataires_journal", "ref_entites",
  "ref_hors_personnes", "ref_projets_dates", "ref_structure_pnl", "ref_tableaux_pnl", "ref_tarifs",
  "ref_tarifs_journal", "strasbourg_historique_prod", "t_budget_detail", "t_budget_detail_versions",
  "t_budget_sites", "t_budget_versions", "t_bwm_alertes", "t_bwm_atterrissage", "t_bwm_bistrot_mensuel",
  "t_bwm_couts_detail", "t_bwm_couts_mensuel", "t_bwm_synthese", "t_dash_commercial", "t_map_annee_mensualisee",
  "t_map_comptes_bilan", "t_map_comptes_pnl", "t_map_evenements", "t_map_lieux", "t_map_regroupement_bilan",
  "t_map_regroupement_pnl", "t_pnl_photos", "t_pnl_photos_lignes", "t_pnl_photos_registre",
  "t_pos_articles_jour", "t_pos_jour", "t_site_jour", "t_site_kpi", "t_site_tableaux_refs",
  "t_site_texte_periode", "tim_burton_tt_historique", "tim_burton_tt_jour", "utick_commandes_boverie_t",
  "vivaticket_maillol",
];

// Vues de reporting lues par l'app : copiées en tables (figées au moment de la copie), liste du 19/12/2026.
const VUES = [
  "anomalies", "anomalies_billetterie", "anomalies_compta", "anomalies_compta_analytique", "anomalies_compta_brut",
  "anomalies_compta_plans", "bilan_plat", "bwm_alertes", "bwm_atterrissage", "bwm_synthese", "bwm_v_chap_postes",
  "bwm_v_chap_synthese", "dash_commercial", "data_frequentation", "map_comptes_bilan", "map_comptes_pnl",
  "pnl_base", "pnl_ecritures", "pnl_plat", "pos_jour", "provenance", "site_jour", "site_refs",
];

TABLES.concat(VUES).forEach(nom => {
  publish(nom, {
    type: "table",
    schema: "reporting_dev",
    tags: ["copie_dev"],
    description: `Copie d'essai de ${SOURCE}.${nom} pour la préproduction (lot 1b). Recréée chaque matin ; ne pas modifier à la main.`,
  }).query(() => `SELECT * FROM \`${SOURCE}.${nom}\``);
});

// Fonction appelée par l'app : renvoi vers la fonction de reporting (même résultat, une seule définition à tenir à jour).
operate("fonction_rubrique_pnl_dev", {tags: ["copie_dev"]}).queries(
  "CREATE OR REPLACE FUNCTION `tempora-finance.reporting_dev.rubrique_pnl`(cat STRING) AS " +
  "(`tempora-finance.reporting.rubrique_pnl`(cat))");

// Contrôle : chaque table copiée a le même nombre de lignes que l'original (vues exclues : elles peuvent dépendre de l'heure).
// Dataform refuse tout le passage si une action a plus de 50 dépendances (limite Google) : le contrôle est donc
// découpé en groupes de 40 tables (copie_dev_complete_1, _2…). Ne pas les réunir.
const TAILLE_GROUPE = 40;
for (let debut = 0; debut < TABLES.length; debut += TAILLE_GROUPE) {
  const groupe = TABLES.slice(debut, debut + TAILLE_GROUPE);
  assert(`copie_dev_complete_${debut / TAILLE_GROUPE + 1}`, {tags: ["copie_dev"], description: "Lot 1b : la copie d'essai reporting_dev a autant de lignes que reporting, table par table."})
    .dependencies(groupe)
    .query(ctx => groupe.map(t =>
      `SELECT '${t}' AS table_copiee, (SELECT COUNT(*) FROM \`${SOURCE}.${t}\`) AS lignes_reporting, ` +
      `(SELECT COUNT(*) FROM ${ctx.ref("reporting_dev", t)}) AS lignes_dev`).join("\nUNION ALL\n")
      .replace(/^/, "SELECT * FROM (\n") + "\n) WHERE lignes_reporting != lignes_dev");
}
