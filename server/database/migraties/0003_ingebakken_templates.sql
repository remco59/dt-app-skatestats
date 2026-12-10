INSERT INTO `training` (`naam`, `omschrijving`, `is_template`, `gedeeld`) VALUES
('Duurtraining', 'Rustig tempo. Je moet nog kunnen praten.', 1, 1),
('Intervallen 400 m', 'Op tempo, let op je houding.', 1, 1),
('Sprint', 'Voluit, met genoeg rust ertussen.', 1, 1);--> statement-breakpoint
INSERT INTO `trainingsonderdeel` (`training_id`, `volgnummer`, `naam`, `herhalingen`, `afstand_m`, `duur_s`, `rust_s`)
SELECT t.`id`, o.* FROM `training` t JOIN (
  SELECT 1 AS `nr`, 'Opwarmen' AS `naam`, NULL AS `h`, NULL AS `m`, 600 AS `d`, NULL AS `r`
  UNION ALL SELECT 2, 'Rustig doorrijden', NULL, NULL, 1800, NULL
  UNION ALL SELECT 3, 'Uitrijden', NULL, NULL, 600, NULL
) o WHERE t.`naam` = 'Duurtraining' AND t.`eigenaar_id` IS NULL;--> statement-breakpoint
INSERT INTO `trainingsonderdeel` (`training_id`, `volgnummer`, `naam`, `herhalingen`, `afstand_m`, `duur_s`, `rust_s`)
SELECT t.`id`, o.* FROM `training` t JOIN (
  SELECT 1 AS `nr`, 'Opwarmen' AS `naam`, NULL AS `h`, NULL AS `m`, 600 AS `d`, NULL AS `r`
  UNION ALL SELECT 2, 'Tempo', 8, 400, NULL, 120
  UNION ALL SELECT 3, 'Uitrijden', NULL, NULL, 600, NULL
) o WHERE t.`naam` = 'Intervallen 400 m' AND t.`eigenaar_id` IS NULL;--> statement-breakpoint
INSERT INTO `trainingsonderdeel` (`training_id`, `volgnummer`, `naam`, `herhalingen`, `afstand_m`, `duur_s`, `rust_s`)
SELECT t.`id`, o.* FROM `training` t JOIN (
  SELECT 1 AS `nr`, 'Opwarmen' AS `naam`, NULL AS `h`, NULL AS `m`, 600 AS `d`, NULL AS `r`
  UNION ALL SELECT 2, 'Starts', 4, 50, NULL, 120
  UNION ALL SELECT 3, 'Sprint', 6, 100, NULL, 180
  UNION ALL SELECT 4, 'Uitrijden', NULL, NULL, 600, NULL
) o WHERE t.`naam` = 'Sprint' AND t.`eigenaar_id` IS NULL;
