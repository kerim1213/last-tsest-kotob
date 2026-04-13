ALTER TABLE `categories` DROP INDEX `categories_name_unique`;--> statement-breakpoint
ALTER TABLE `categories` ADD `slug` varchar(120) NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `parentId` int;--> statement-breakpoint
ALTER TABLE `categories` ADD `isHidden` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `priceLocked` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `sortOrder` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `seoTitle` varchar(255);--> statement-breakpoint
ALTER TABLE `categories` ADD `seoDescription` text;--> statement-breakpoint
ALTER TABLE `categories` ADD `updatedAt` timestamp DEFAULT (now()) NOT NULL ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `products` ADD `categoryId` int;--> statement-breakpoint
ALTER TABLE `categories` ADD CONSTRAINT `categories_slug_unique` UNIQUE(`slug`);