ALTER TABLE `category_attributes` ADD `isNew` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `payment_companies` ADD `isNew` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `price_approvals` ADD `isNew` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `shipping_companies` ADD `isNew` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `staff` ADD `isNew` int DEFAULT 0 NOT NULL;