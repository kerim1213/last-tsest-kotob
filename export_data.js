const mysql = require('mysql2/promise');
const fs = require('fs');

function escapeValue(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return val.toString();
  if (typeof val === 'boolean') return val ? '1' : '0';
  if (val instanceof Date) return "'" + val.toISOString().slice(0,19).replace('T',' ') + "'";
  const str = String(val);
  return "'" + str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r') + "'";
}

async function exportTable(conn, tableName, columns) {
  const colList = columns ? columns.join(', ') : '*';
  const [rows] = await conn.execute('SELECT ' + colList + ' FROM `' + tableName + '`');
  if (rows.length === 0) return '-- ' + tableName + ': empty\n\n';
  
  const cols = Object.keys(rows[0]);
  let sql = '-- ' + tableName + ' (' + rows.length + ' rows)\n';
  sql += 'DELETE FROM `' + tableName + '`;\n';
  for (const row of rows) {
    sql += 'INSERT INTO `' + tableName + '` (' + cols.map(c => '`'+c+'`').join(', ') + ') VALUES (' + cols.map(c => escapeValue(row[c])).join(', ') + ');\n';
  }
  sql += '\n';
  return sql;
}

async function main() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  let sql = '-- KOTOB Store Full Database Export\n';
  sql += '-- Generated: ' + new Date().toISOString() + '\n\n';
  sql += 'SET FOREIGN_KEY_CHECKS = 0;\n';
  sql += 'SET NAMES utf8mb4;\n\n';
  
  // Categories first
  sql += await exportTable(conn, 'categories');
  
  // Products without base64 imageUrl (too large)
  sql += await exportTable(conn, 'products', [
    'id', 'name', 'description', 'price', 'category', 'stock', 'unit', 
    'isActive', 'createdAt', 'updatedAt', 'discountPercent', 'wholesalePrice', 
    'unitsPerCase', 'unitType', 'wholesaleDiscount', 'weight'
  ]);
  
  // Product images (base64 - check size)
  const [imgCheck] = await conn.execute('SELECT COUNT(*) as cnt, SUM(LENGTH(imageUrl)) as totalSize FROM product_images');
  console.log('Product images:', imgCheck[0].cnt, 'total size:', Math.round(imgCheck[0].totalSize/1024/1024), 'MB');
  
  const [prodImgCheck] = await conn.execute('SELECT COUNT(*) as cnt, SUM(LENGTH(imageUrl)) as totalSize FROM products WHERE imageUrl IS NOT NULL');
  console.log('Products imageUrl:', prodImgCheck[0].cnt, 'total size:', Math.round(prodImgCheck[0].totalSize/1024/1024), 'MB');
  
  // Export product_images
  sql += await exportTable(conn, 'product_images');
  
  // Product variants
  sql += await exportTable(conn, 'product_variants');
  
  // Users (without sensitive data - just structure)
  sql += await exportTable(conn, 'users');
  
  // Orders
  sql += await exportTable(conn, 'orders');
  
  // Order items
  sql += await exportTable(conn, 'order_items');
  
  sql += 'SET FOREIGN_KEY_CHECKS = 1;\n';
  
  fs.writeFileSync('/tmp/kotob_data.sql', sql);
  const size = fs.statSync('/tmp/kotob_data.sql').size;
  console.log('Data SQL written:', Math.round(size/1024/1024), 'MB');
  
  await conn.end();
}
main().catch(console.error);
