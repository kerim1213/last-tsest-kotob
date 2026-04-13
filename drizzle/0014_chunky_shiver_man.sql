DROP TABLE `product_variants`;--> statement-breakpoint
DROP TABLE `search_logs`;--> statement-breakpoint
DROP TABLE `staff`;--> statement-breakpoint
DROP TABLE `staff_pending_emails`;--> statement-breakpoint
DROP TABLE `staff_permissions`;--> statement-breakpoint
ALTER TABLE `categories` DROP COLUMN `icon`;--> statement-breakpoint
ALTER TABLE `order_items` DROP COLUMN `orderType`;--> statement-breakpoint
ALTER TABLE `orders` DROP COLUMN `governorate`;--> statement-breakpoint
ALTER TABLE `orders` DROP COLUMN `shippingCompany`;--> statement-breakpoint
ALTER TABLE `orders` DROP COLUMN `paymentMethod`;--> statement-breakpoint
ALTER TABLE `orders` DROP COLUMN `orderType`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `wholesalePrice`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `unitsPerCase`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `unitType`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `wholesaleDiscount`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `weight`;