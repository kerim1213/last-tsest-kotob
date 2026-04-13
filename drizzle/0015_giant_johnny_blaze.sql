CREATE TABLE `product_variants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` int NOT NULL,
	`variantProductId` int NOT NULL,
	`variantLabel` varchar(100) NOT NULL,
	`variantValue` varchar(100) NOT NULL,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `product_variants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `search_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`keyword` varchar(255) NOT NULL,
	`resultsCount` int NOT NULL DEFAULT 0,
	`userId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `search_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `staff` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`displayName` varchar(255) NOT NULL,
	`phone` varchar(50),
	`isActive` int NOT NULL DEFAULT 1,
	`addedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `staff_id` PRIMARY KEY(`id`),
	CONSTRAINT `staff_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `staff_pending_emails` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`displayName` varchar(255) NOT NULL,
	`permissions` text NOT NULL,
	`addedBy` int NOT NULL,
	`activatedAt` timestamp,
	`activatedUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `staff_pending_emails_id` PRIMARY KEY(`id`),
	CONSTRAINT `staff_pending_emails_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `staff_permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`staffId` int NOT NULL,
	`permission` varchar(100) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `staff_permissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `categories` ADD `icon` varchar(50) DEFAULT 'Package2' NOT NULL;--> statement-breakpoint
ALTER TABLE `order_items` ADD `orderType` enum('retail','wholesale') DEFAULT 'retail' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `governorate` varchar(100);--> statement-breakpoint
ALTER TABLE `orders` ADD `shippingCompany` varchar(100);--> statement-breakpoint
ALTER TABLE `orders` ADD `paymentMethod` varchar(100);--> statement-breakpoint
ALTER TABLE `orders` ADD `orderType` enum('retail','wholesale') DEFAULT 'retail' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `wholesalePrice` decimal(10,2);--> statement-breakpoint
ALTER TABLE `products` ADD `unitsPerCase` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `products` ADD `unitType` varchar(50) DEFAULT 'قطعة';--> statement-breakpoint
ALTER TABLE `products` ADD `wholesaleDiscount` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `weight` decimal(8,3);