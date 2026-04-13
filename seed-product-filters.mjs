import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

const DB_URL = process.env.DATABASE_URL;
if (!DB_URL) { console.error("DATABASE_URL not found"); process.exit(1); }

const url = new URL(DB_URL);
const conn = await mysql.createConnection({
  host: url.hostname, port: Number(url.port) || 3306,
  user: url.username, password: url.password,
  database: url.pathname.replace("/", ""), ssl: { rejectUnauthorized: false },
});
console.log("Connected to DB");

// ─── Step 1: Get categories ────────────────────────────────────────────────
const [cats] = await conn.query(`SELECT id, slug FROM categories`);
const catIdBySlug = {};
cats.forEach(c => catIdBySlug[c.slug] = c.id);

// ─── Step 2: Define ALL attributes per category slug ──────────────────────
const attrDefs = {
  "al-ubwat": [
    { name: "اللون", slug: "color", type: "multiselect" },
    { name: "الحجم", slug: "hajm", type: "select", unit: "مل" },
    { name: "المادة", slug: "madda", type: "select" },
  ],
  "ubwat-blastikiya": [
    { name: "اللون", slug: "color", type: "multiselect" },
    { name: "الحجم", slug: "hajm", type: "select", unit: "مل" },
    { name: "نوع البلاستيك", slug: "plastic-type", type: "select" },
    { name: "الشكل", slug: "shape", type: "select" },
  ],
  "ubwat-zujajiya": [
    { name: "اللون", slug: "color", type: "multiselect" },
    { name: "الحجم", slug: "hajm", type: "select", unit: "مل" },
    { name: "الشكل", slug: "shape", type: "select" },
    { name: "يحتوي على غطاء", slug: "has-cap", type: "boolean" },
  ],
  "mawad-kimiyaiya": [
    { name: "الحالة", slug: "state", type: "select" },
    { name: "درجة النقاء", slug: "purity", type: "select" },
    { name: "الوزن", slug: "weight", type: "select", unit: "كغ" },
  ],
  "mawad-tabiiya": [
    { name: "المصدر", slug: "source", type: "select" },
    { name: "الحالة", slug: "state", type: "select" },
    { name: "الوزن", slug: "weight", type: "select", unit: "كغ" },
  ],
  "sibaghat-saila": [
    { name: "اللون", slug: "color", type: "multiselect" },
    { name: "الحجم", slug: "hajm", type: "select", unit: "لتر" },
    { name: "قابل للذوبان في الماء", slug: "water-soluble", type: "boolean" },
  ],
  "sibaghat-jafa": [
    { name: "اللون", slug: "color", type: "multiselect" },
    { name: "الوزن", slug: "weight", type: "select", unit: "كغ" },
    { name: "قابل للذوبان في الماء", slug: "water-soluble", type: "boolean" },
  ],
  "al-mawad-al-awliya": [
    { name: "الحالة", slug: "state", type: "select" },
    { name: "الوزن", slug: "weight", type: "select", unit: "كغ" },
  ],
  "al-sibaghat": [
    { name: "اللون", slug: "color", type: "multiselect" },
    { name: "قابل للذوبان في الماء", slug: "water-soluble", type: "boolean" },
  ],
};

// ─── Step 3: Insert missing attributes ────────────────────────────────────
const attrIdMap = {}; // "catSlug:attrSlug" -> id

for (const [catSlug, attrs] of Object.entries(attrDefs)) {
  const catId = catIdBySlug[catSlug];
  if (!catId) { console.log(`  SKIP: category not found: ${catSlug}`); continue; }

  for (let i = 0; i < attrs.length; i++) {
    const attr = attrs[i];
    // Check if already exists
    const [existing] = await conn.query(
      `SELECT id FROM category_attributes WHERE categoryId = ? AND slug = ? LIMIT 1`,
      [catId, attr.slug]
    );
    let attrId;
    if (existing.length > 0) {
      attrId = existing[0].id;
    } else {
      const [res] = await conn.query(
        `INSERT INTO category_attributes (categoryId, name, slug, type, unit, sortOrder, isActive, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, 1, NOW(), NOW())`,
        [catId, attr.name, attr.slug, attr.type, attr.unit ?? null, i]
      );
      attrId = res.insertId;
      console.log(`  + Added attr [${catSlug}] ${attr.name} (id=${attrId})`);
    }
    attrIdMap[`${catSlug}:${attr.slug}`] = attrId;
  }
}

// ─── Step 4: Demo values per attribute slug ────────────────────────────────
const demoValues = {
  color:           ["أبيض", "أزرق", "أخضر", "أحمر", "شفاف", "أسود", "بيج", "برتقالي", "بنفسجي"],
  hajm:            ["50", "100", "150", "200", "250", "500", "750", "1000", "2000"],
  madda:           ["PET", "HDPE", "PP", "PVC", "زجاج"],
  "plastic-type":  ["PET", "HDPE", "PP", "PVC", "LDPE"],
  shape:           ["دائري", "مربع", "مستطيل", "بيضاوي", "أسطواني", "أنبوبي"],
  "has-cap":       ["نعم", "لا"],
  state:           ["سائل", "صلب", "مسحوق", "حبيبات", "هلامي"],
  purity:          ["99%", "98%", "95%", "90%", "85%"],
  weight:          ["0.5", "1", "5", "10", "25", "50"],
  source:          ["نباتي", "حيواني", "معدني", "اصطناعي"],
  "water-soluble": ["نعم", "لا"],
};

const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ─── Step 5: Get all products ──────────────────────────────────────────────
const [products] = await conn.query(
  `SELECT p.id, p.name, c.slug as catSlug
   FROM products p
   JOIN categories c ON p.categoryId = c.id
   WHERE p.isActive = 1`
);

let inserted = 0;
let updated = 0;
let skipped = 0;

for (const prod of products) {
  const attrs = attrDefs[prod.catSlug];
  if (!attrs) { skipped++; continue; }

  for (const attr of attrs) {
    const attrId = attrIdMap[`${prod.catSlug}:${attr.slug}`];
    if (!attrId) continue;

    const vals = demoValues[attr.slug];
    if (!vals) continue;

    let value;
    if (attr.type === "multiselect") {
      const v1 = getRandom(vals);
      const v2 = getRandom(vals);
      value = v1 === v2 ? v1 : `${v1},${v2}`;
    } else {
      value = getRandom(vals);
    }

    const [existing] = await conn.query(
      `SELECT id FROM product_attribute_values WHERE productId = ? AND attributeId = ? LIMIT 1`,
      [prod.id, attrId]
    );

    if (existing.length > 0) {
      await conn.query(
        `UPDATE product_attribute_values SET value = ?, updatedAt = NOW() WHERE productId = ? AND attributeId = ?`,
        [value, prod.id, attrId]
      );
      updated++;
    } else {
      await conn.query(
        `INSERT INTO product_attribute_values (productId, attributeId, value, createdAt, updatedAt) VALUES (?, ?, ?, NOW(), NOW())`,
        [prod.id, attrId, value]
      );
      inserted++;
    }
  }
}

console.log(`\nDone! Inserted: ${inserted}, Updated: ${updated}, Skipped products: ${skipped}`);

const [count] = await conn.query(`SELECT COUNT(*) as total FROM product_attribute_values`);
console.log(`Total product_attribute_values in DB: ${count[0].total}`);

// Verify - show per-category coverage
const [coverage] = await conn.query(`
  SELECT c.name as catName, COUNT(DISTINCT p.id) as products,
         COUNT(DISTINCT pav.productId) as withFilters
  FROM categories c
  JOIN products p ON p.categoryId = c.id AND p.isActive = 1
  LEFT JOIN product_attribute_values pav ON pav.productId = p.id
  GROUP BY c.id, c.name
  ORDER BY c.name
`);
console.log("\nFilter coverage per category:");
coverage.forEach(r => console.log(` - ${r.catName}: ${r.withFilters}/${r.products} products have filters`));

await conn.end();
