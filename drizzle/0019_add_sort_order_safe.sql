-- Safe migration: Add sortOrder column if it doesn't exist
-- Uses a stored procedure to check column existence first (MySQL compatible)
DROP PROCEDURE IF EXISTS add_sort_order_column;
--> statement-breakpoint
CREATE PROCEDURE add_sort_order_column()
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'products'
    AND COLUMN_NAME = 'sortOrder'
  ) THEN
    ALTER TABLE `products` ADD COLUMN `sortOrder` int DEFAULT 0 NOT NULL;
  END IF;
END;
--> statement-breakpoint
CALL add_sort_order_column();
--> statement-breakpoint
DROP PROCEDURE IF EXISTS add_sort_order_column;
