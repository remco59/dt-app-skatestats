CREATE TABLE `doel` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`schaatser_id` integer NOT NULL,
	`afstand` integer NOT NULL,
	`doeltijd` integer NOT NULL,
	`einddatum` text NOT NULL,
	`aangemaakt_op` integer NOT NULL,
	FOREIGN KEY (`schaatser_id`) REFERENCES `schaatser`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `gebruiker` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gebruikersnaam` text NOT NULL,
	`voornaam` text NOT NULL,
	`achternaam` text NOT NULL,
	`email` text NOT NULL,
	`email_geverifieerd` integer DEFAULT false NOT NULL,
	`wachtwoord_hash` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `gebruiker_gebruikersnaam_unique` ON `gebruiker` (`gebruikersnaam`);--> statement-breakpoint
CREATE UNIQUE INDEX `gebruiker_email_unique` ON `gebruiker` (`email`);--> statement-breakpoint
CREATE TABLE `koppeling` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`trainer_id` integer NOT NULL,
	`schaatser_id` integer NOT NULL,
	`startdatum` text NOT NULL,
	`status` text DEFAULT 'actief' NOT NULL,
	FOREIGN KEY (`trainer_id`) REFERENCES `trainer`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`schaatser_id`) REFERENCES `schaatser`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "koppeling_niet_zichzelf" CHECK(trainer_id <> schaatser_id)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `koppeling_een_actief` ON `koppeling` (`trainer_id`,`schaatser_id`) WHERE status = 'actief';--> statement-breakpoint
CREATE TABLE `mailtoken` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gebruiker_id` integer NOT NULL,
	`type` text NOT NULL,
	`token` text NOT NULL,
	`verloopt_op` integer NOT NULL,
	`gebruikt_op` integer,
	FOREIGN KEY (`gebruiker_id`) REFERENCES `gebruiker`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `mailtoken_token_unique` ON `mailtoken` (`token`);--> statement-breakpoint
CREATE TABLE `profielinstelling` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`schaatser_id` integer NOT NULL,
	`onderdeel` text NOT NULL,
	`openbaar` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`schaatser_id`) REFERENCES `schaatser`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `profielinstelling_uniek` ON `profielinstelling` (`schaatser_id`,`onderdeel`);--> statement-breakpoint
CREATE TABLE `realistisch_doel` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`schaatser_id` integer NOT NULL,
	`doel_id` integer,
	`afstand` integer NOT NULL,
	`berekend_tot` text NOT NULL,
	`realistische_tijd` integer NOT NULL,
	`berekend_op` integer NOT NULL,
	FOREIGN KEY (`schaatser_id`) REFERENCES `schaatser`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`doel_id`) REFERENCES `doel`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `rit` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`schaatser_id` integer NOT NULL,
	`aangemaakt_door` integer NOT NULL,
	`naam` text NOT NULL,
	`datum` text NOT NULL,
	`afstand` integer NOT NULL,
	`locatie` text,
	`bron` text NOT NULL,
	`status` text NOT NULL,
	`eindtijd` integer,
	`ssr_wedstrijd_id` integer,
	`ssr_rit_id` integer,
	`mogelijk_zelfde_als_id` integer,
	FOREIGN KEY (`schaatser_id`) REFERENCES `schaatser`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`aangemaakt_door`) REFERENCES `gebruiker`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`mogelijk_zelfde_als_id`) REFERENCES `rit`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "rit_eindtijd_bij_gereden" CHECK((status = 'gereden') = (eindtijd is not null))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `rit_ssr_uniek` ON `rit` (`schaatser_id`,`ssr_wedstrijd_id`,`ssr_rit_id`);--> statement-breakpoint
CREATE INDEX `rit_schaatser_datum` ON `rit` (`schaatser_id`,`datum`);--> statement-breakpoint
CREATE TABLE `schaatser` (
	`gebruiker_id` integer PRIMARY KEY NOT NULL,
	`ssr_skater_id` text,
	`geboortedatum` text NOT NULL,
	`land` text,
	FOREIGN KEY (`gebruiker_id`) REFERENCES `gebruiker`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `supporter` (
	`gebruiker_id` integer PRIMARY KEY NOT NULL,
	FOREIGN KEY (`gebruiker_id`) REFERENCES `gebruiker`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `trainer` (
	`gebruiker_id` integer PRIMARY KEY NOT NULL,
	FOREIGN KEY (`gebruiker_id`) REFERENCES `gebruiker`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `training` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`eigenaar_id` integer,
	`naam` text NOT NULL,
	`omschrijving` text DEFAULT '' NOT NULL,
	`is_template` integer DEFAULT false NOT NULL,
	`gedeeld` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`eigenaar_id`) REFERENCES `gebruiker`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `trainingsonderdeel` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`training_id` integer NOT NULL,
	`volgnummer` integer NOT NULL,
	`naam` text NOT NULL,
	`herhalingen` integer,
	`afstand_m` integer,
	`duur_s` integer,
	`rust_s` integer,
	FOREIGN KEY (`training_id`) REFERENCES `training`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "onderdeel_afstand_of_duur" CHECK(afstand_m is null or duur_s is null)
);
--> statement-breakpoint
CREATE TABLE `trainingstoewijzing` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`training_id` integer NOT NULL,
	`schaatser_id` integer NOT NULL,
	`datum` text NOT NULL,
	`tijd` text,
	`status` text DEFAULT 'open' NOT NULL,
	`afgevinkt_op` integer,
	FOREIGN KEY (`training_id`) REFERENCES `training`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`schaatser_id`) REFERENCES `schaatser`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `toewijzing_schaatser_datum` ON `trainingstoewijzing` (`schaatser_id`,`datum`);--> statement-breakpoint
CREATE TABLE `tussentijd` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`rit_id` integer NOT NULL,
	`volgnummer` integer NOT NULL,
	`tijd` integer NOT NULL,
	FOREIGN KEY (`rit_id`) REFERENCES `rit`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tussentijd_uniek` ON `tussentijd` (`rit_id`,`volgnummer`);--> statement-breakpoint
CREATE TABLE `uitnodiging` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`trainer_id` integer NOT NULL,
	`token` text NOT NULL,
	`aangemaakt_op` integer NOT NULL,
	`verloopt_op` integer NOT NULL,
	`gebruikt_op` integer,
	`ingetrokken_op` integer,
	`geweigerd_op` integer,
	`schaatser_id` integer,
	FOREIGN KEY (`trainer_id`) REFERENCES `trainer`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`schaatser_id`) REFERENCES `schaatser`(`gebruiker_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uitnodiging_token_unique` ON `uitnodiging` (`token`);--> statement-breakpoint
CREATE TABLE `volgt` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`volger_id` integer NOT NULL,
	`schaatser_id` integer NOT NULL,
	FOREIGN KEY (`volger_id`) REFERENCES `supporter`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`schaatser_id`) REFERENCES `schaatser`(`gebruiker_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `volgt_uniek` ON `volgt` (`volger_id`,`schaatser_id`);