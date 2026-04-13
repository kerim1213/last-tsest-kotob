ALTER TABLE `product_images` MODIFY COLUMN `imageUrl` mediumtext NOT NULL;--> statement-breakpoint
ALTER TABLE `products` MODIFY COLUMN `imageUrl` mediumtext;