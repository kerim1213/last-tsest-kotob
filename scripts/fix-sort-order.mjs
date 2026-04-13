/**
 * Fix script: Add sortOrder column to products table if it doesn't exist
 * This script runs before db:push to ensure the column exists
 */
import mysql from 'mysql2/promise';

const connectionString = process.env.DATABASE_URL || process.env.MYSQL_URL;

if (!connectionString) {
  console.log('[fix-sort-order] No DATABASE_URL found, skipping');
  process.exit(0);
}

async function fixSortOrder() {
  let connection;
  try {
    connection = await mysql.createConnection(connectionString);
    
    // Check if sortOrder column exists
    const [rows] = await connection.execute(`
      SELECT COUNT(*) as count 
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'products' 
      AND COLUMN_NAME = 'sortOrder'
    `);
    
    const exists = rows[0].count > 0;
    
    if (!exists) {
      console.log('[fix-sort-order] Adding sortOrder column to products table...');
      await connection.execute('ALTER TABLE `products` ADD COLUMN `sortOrder` int DEFAULT 0 NOT NULL');
      console.log('[fix-sort-order] sortOrder column added successfully!');
    } else {
      console.log('[fix-sort-order] sortOrder column already exists, skipping');
    }
    
    // Also check store_settings table
    const [storeRows] = await connection.execute(`
      SELECT COUNT(*) as count 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'store_settings'
    `);
    
    const storeExists = storeRows[0].count > 0;
    
    if (!storeExists) {
      console.log('[fix-sort-order] Creating store_settings table...');
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS \`store_settings\` (
          \`id\` int AUTO_INCREMENT NOT NULL,
          \`key\` varchar(100) NOT NULL,
          \`value\` text NOT NULL,
          \`updatedAt\` timestamp NOT NULL DEFAULT (now()),
          CONSTRAINT \`store_settings_id\` PRIMARY KEY(\`id\`),
          CONSTRAINT \`store_settings_key_unique\` UNIQUE(\`key\`)
        )
      `);
      console.log('[fix-sort-order] store_settings table created!');
    } else {
      console.log('[fix-sort-order] store_settings table already exists, skipping');
    }
    
  } catch (err) {
    console.error('[fix-sort-order] Error:', err.message);
    // Don't fail - let the app start anyway
  } finally {
    if (connection) await connection.end();
  }
}

fixSortOrder().then(() => process.exit(0)).catch(() => process.exit(0));
