import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const products = [
  // Pumps - مضخات
  { name: "مضخة لوشن بلاستيك أبيض A69 سن 24", description: "مضخة لوشن بلاستيكية بيضاء عالية الجودة، مناسبة للزجاجات ذات فتحة 24 مم", price: "9.50", category: "pumps", stock: 500, unit: "قطعة" },
  { name: "مضخة لوشن بلاستيك أبيض A513 سن 28", description: "مضخة لوشن بلاستيكية بيضاء، مناسبة للزجاجات ذات فتحة 28 مم", price: "9.50", category: "pumps", stock: 500, unit: "قطعة" },
  { name: "مضخة لوشن بلاستيك أبيض A515 سن 28", description: "مضخة لوشن بلاستيكية بيضاء موديل A515، فتحة 28 مم", price: "9.50", category: "pumps", stock: 500, unit: "قطعة" },
  { name: "مضخة لوشن بلاستيك أسود B515 سن 28", description: "مضخة لوشن بلاستيكية سوداء أنيقة، فتحة 28 مم", price: "9.50", category: "pumps", stock: 300, unit: "قطعة" },
  { name: "مضخة لوشن بلاستيك أسود B70 سن 24", description: "مضخة لوشن بلاستيكية سوداء، فتحة 24 مم", price: "9.50", category: "pumps", stock: 300, unit: "قطعة" },
  { name: "مضخة لوشن بلاستيك أبيض A70 سن 24", description: "مضخة لوشن بلاستيكية بيضاء موديل A70، فتحة 24 مم", price: "9.50", category: "pumps", stock: 400, unit: "قطعة" },
  { name: "مضخة كريم بلاستيك أبيض A420 سن 24", description: "مضخة كريم بلاستيكية بيضاء للكريمات الثقيلة، فتحة 24 مم", price: "13.00", category: "pumps", stock: 300, unit: "قطعة" },
  { name: "مضخة كريم بلاستيك أسود B68 سن 24", description: "مضخة كريم بلاستيكية سوداء فاخرة، فتحة 24 مم", price: "17.00", category: "pumps", stock: 200, unit: "قطعة" },

  // Sprays - بخاخات
  { name: "بخاخ بلاستيك أسود B166 سن 20", description: "بخاخ بلاستيكي أسود للسوائل الخفيفة، فتحة 20 مم", price: "6.00", category: "sprays", stock: 600, unit: "قطعة" },
  { name: "بخاخ بلاستيك أبيض E166 سن 20", description: "بخاخ بلاستيكي أبيض للسوائل الخفيفة، فتحة 20 مم", price: "6.00", category: "sprays", stock: 600, unit: "قطعة" },
  { name: "بخاخ ويندكس بلاستيك أبيض A505", description: "بخاخ ويندكس بلاستيكي أبيض متعدد الاستخدامات", price: "13.00", category: "sprays", stock: 400, unit: "قطعة" },
  { name: "بخاخ بلاستيك أبيض A62 سن 24", description: "بخاخ بلاستيكي أبيض موديل A62، فتحة 24 مم", price: "6.50", category: "sprays", stock: 500, unit: "قطعة" },
  { name: "بخاخ بلاستيك أسود C62 سن 24", description: "بخاخ بلاستيكي أسود موديل C62، فتحة 24 مم", price: "6.50", category: "sprays", stock: 500, unit: "قطعة" },
  { name: "بخاخ بلاستيك أصفر B475 سن 18", description: "بخاخ بلاستيكي أصفر مميز، فتحة 18 مم", price: "5.00", category: "sprays", stock: 400, unit: "قطعة" },
  { name: "بخاخ بلاستيك أبيض A475 سن 18", description: "بخاخ بلاستيكي أبيض صغير، فتحة 18 مم", price: "5.00", category: "sprays", stock: 400, unit: "قطعة" },

  // Caps - أغطية
  { name: "غطاء بريس بلاستيك أسود سن 28", description: "غطاء بريس بلاستيكي أسود للزجاجات ذات فتحة 28 مم", price: "8.00", category: "caps", stock: 1000, unit: "قطعة" },
  { name: "غطاء بريس بلاستيك أسود سن 24", description: "غطاء بريس بلاستيكي أسود للزجاجات ذات فتحة 24 مم", price: "9.50", category: "caps", stock: 1000, unit: "قطعة" },
  { name: "غطاء بلاستيك أسود سن 69", description: "غطاء بلاستيكي أسود كبير للمطربانات، قطر 69 مم", price: "5.00", category: "caps", stock: 800, unit: "قطعة" },
  { name: "غطاء بلاستيك أسود سن 100", description: "غطاء بلاستيكي أسود كبير جداً، قطر 100 مم", price: "7.50", category: "caps", stock: 600, unit: "قطعة" },
  { name: "غطاء بلاستيك أسود سن 63", description: "غطاء بلاستيكي أسود متوسط، قطر 63 مم", price: "4.50", category: "caps", stock: 800, unit: "قطعة" },

  // Bottles - عبوات
  { name: "عبوة بلاستيك شفافة مخصورة 250 مل", description: "عبوة بلاستيكية شفافة بشكل مخصور أنيق، سعة 250 مل", price: "13.00", category: "bottles", stock: 500, unit: "قطعة" },
  { name: "عبوة بلاستيك حليبي 100 مل", description: "عبوة بلاستيكية بلون حليبي مميز، سعة 100 مل", price: "12.00", category: "bottles", stock: 600, unit: "قطعة" },
  { name: "عبوة لوشن شفافة 300 مل", description: "عبوة لوشن بلاستيكية شفافة، سعة 300 مل", price: "15.00", category: "bottles", stock: 400, unit: "قطعة" },
  { name: "عبوة شفافة مربعة 500 مل", description: "عبوة بلاستيكية شفافة بشكل مربع، سعة 500 مل", price: "16.00", category: "bottles", stock: 400, unit: "قطعة" },
  { name: "عبوة أديداس شفافة 200 مل", description: "عبوة بلاستيكية شفافة بتصميم رياضي، سعة 200 مل", price: "12.50", category: "bottles", stock: 300, unit: "قطعة" },
  { name: "عبوة بلاستيك شفافة 40 مل", description: "عبوة بلاستيكية شفافة صغيرة للعينات، سعة 40 مل", price: "10.10", category: "bottles", stock: 700, unit: "قطعة" },
  { name: "عبوة بلاستيك شفافة 500 مل", description: "عبوة بلاستيكية شفافة كبيرة، سعة 500 مل", price: "16.00", category: "bottles", stock: 400, unit: "قطعة" },
  { name: "عبوة بلاستيك شفافة 250 مل", description: "عبوة بلاستيكية شفافة متوسطة، سعة 250 مل", price: "14.50", category: "bottles", stock: 500, unit: "قطعة" },

  // Jars - مطربانات
  { name: "مطربان بلاستيك شفاف 1100 مل", description: "مطربان بلاستيكي شفاف كبير للكريمات والمنتجات السائبة، سعة 1100 مل", price: "25.00", category: "jars", stock: 300, unit: "قطعة" },
  { name: "مطربان شفاف مربع 670 مل", description: "مطربان بلاستيكي شفاف بشكل مربع أنيق، سعة 670 مل", price: "17.00", category: "jars", stock: 400, unit: "قطعة" },
];

async function seed() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  const db = drizzle(connection);

  console.log("🌱 Seeding products...");

  for (const product of products) {
    try {
      await connection.execute(
        `INSERT INTO products (name, description, price, category, stock, unit, isActive, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, 1, NOW(), NOW())
         ON DUPLICATE KEY UPDATE name=name`,
        [product.name, product.description, product.price, product.category, product.stock, product.unit]
      );
      console.log(`✅ ${product.name}`);
    } catch (err) {
      console.error(`❌ Error seeding ${product.name}:`, err.message);
    }
  }

  console.log(`\n✅ Seeded ${products.length} products successfully!`);
  await connection.end();
}

seed().catch(console.error);
