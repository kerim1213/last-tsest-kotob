CREATE TABLE IF NOT EXISTS `store_settings` (
`id` int AUTO_INCREMENT NOT NULL,
`key` varchar(100) NOT NULL,
`value` text NOT NULL,
`updatedAt` timestamp NOT NULL DEFAULT (now()),
CONSTRAINT `store_settings_id` PRIMARY KEY(`id`),
CONSTRAINT `store_settings_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
ALTER TABLE `products` ADD COLUMN `sortOrder` int DEFAULT 0 NOT NULL;
