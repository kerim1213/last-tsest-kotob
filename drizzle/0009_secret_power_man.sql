CREATE TABLE `search_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`keyword` varchar(255) NOT NULL,
	`resultsCount` int NOT NULL DEFAULT 0,
	`userId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `search_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `order_items` ADD `orderType` enum('retail','wholesale') DEFAULT 'retail' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `governorate` varchar(100);--> statement-breakpoint
ALTER TABLE `orders` ADD `shippingCompany` varchar(100);--> statement-breakpoint
ALTER TABLE `orders` ADD `paymentMethod` varchar(100);--> statement-breakpoint
ALTER TABLE `orders` ADD `orderType` enum('retail','wholesale') DEFAULT 'retail' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `wholesalePrice` decimal(10,2);--> statement-breakpoint
ALTER TABLE `products` ADD `unitsPerCase` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `products` ADD `unitType` varchar(50) DEFAULT 'قطعة';--> statement-breakpoint
ALTER TABLE `products` ADD `weight` decimal(8,3);