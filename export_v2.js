const mysql = require('mysql2/promise');
const fs = require('fs');

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  // Parse the URL to extract components
  const url = new URL(dbUrl);
  
  const conn = await mysql.createConnection({
    host: url.hostname,
    port: parseInt(url.port) || 3306,
    user: url.username,
    password: url.password,
    database: url.pathname.slice(1),
    charset: 'utf8mb4',
    ssl: { rejectUnauthorized: false }
  });
  
  const [tables] = await conn.execute('SHOW TABLES');
  console.log('Tables:', tables.length);
  
  let sql = '-- KOTOB Store Database Export\n';
  sql += '-- Generated: ' + new Date().toISOString() + '\n';
  sql += '/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;\n';
  sql += '/*!40101 SET NAMES utf8mb4 */;\n';
  sql += 'SET FOREIGN_KEY_CHECKS = 0;\n\n';
  
  const tableNames = tables.map(t => Object.values(t)[0]);
  
  for (const tableName of tableNames) {
    console.log('Exporting table:', tableName);
    
    // Get CREATE TABLE
    const [create] = await conn.execute('SHOW CREATE TABLE `' + tableName + '`');
    const createSQL = Object.values(create[0])[1];
    sql += 'DROP TABLE IF EXISTS `' + tableName + '`;\n';
    sql += createSQL + ';\n\n';
    
    // Get data
    const [rows] = await conn.execute('SELECT * FROM `' + tableName + '`');
    if (rows.length > 0) {
      const cols = Object.keys(rows[0]).map(c => '`' + c + '`').join(', ');
      sql += 'INSERT INTO `' + tableName + '` (' + cols + ') VALUES\n';
      const values = rows.map(row => {
        const vals = Object.values(row).map(v => {
          if (v === null) return 'NULL';
          if (typeof v === 'number' || typeof v === 'bigint') return v.toString();
          if (v instanceof Date) return "'" + v.toISOString().slice(0,19).replace('T',' ') + "'";
          // Escape string - handle binary/base64 data
          const str = v.toString();
          const escaped = str
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'")
            .replace(/\n/g, '\\n')
            .replace(/\r/g, '\\r')
            .replace(/\0/g, '\\0');
          return "'" + escaped + "'";
        });
        return '(' + vals.join(', ') + ')';
      });
      sql += values.join(',\n') + ';\n\n';
    }
  }
  
  sql += 'SET FOREIGN_KEY_CHECKS = 1;\n';
  
  fs.writeFileSync('/tmp/kotob_export_v2.sql', sql, 'utf8');
  console.log('Done! Lines:', sql.split('\n').length);
  console.log('Size:', (sql.length / 1024).toFixed(1) + 'KB');
  await conn.end();
}

main().catch(console.error);
