import mysql from 'mysql2/promise';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

// ===== Category IDs =====
const CAT_UBWAT = 60001;       // العبوات
const CAT_BLASTIK = 60004;     // عبوات بلاستيكية (فرعية)
const CAT_ZUJAJ = 60005;       // عبوات زجاجية (فرعية)
const CAT_MAWAD = 60002;       // المواد الأولية
const CAT_SIBAGHAT = 60003;    // الصباغات

// ===== 1. إضافة فلاتر لكل قسم =====
console.log('إضافة فلاتر الأقسام...');

const attributes = [
  // فلاتر العبوات (الرئيسي)
  { categoryId: CAT_UBWAT, name: 'الحجم', slug: 'hajm', type: 'select', unit: 'مل', sortOrder: 1 },
  { categoryId: CAT_UBWAT, name: 'المادة', slug: 'madda', type: 'select', unit: null, sortOrder: 2 },
  { categoryId: CAT_UBWAT, name: 'اللون', slug: 'lawn', type: 'select', unit: null, sortOrder: 3 },
  // فلاتر عبوات بلاستيكية
  { categoryId: CAT_BLASTIK, name: 'الحجم', slug: 'hajm', type: 'select', unit: 'مل', sortOrder: 1 },
  { categoryId: CAT_BLASTIK, name: 'نوع البلاستيك', slug: 'naw-blastik', type: 'select', unit: null, sortOrder: 2 },
  { categoryId: CAT_BLASTIK, name: 'الشكل', slug: 'shakl', type: 'select', unit: null, sortOrder: 3 },
  // فلاتر عبوات زجاجية
  { categoryId: CAT_ZUJAJ, name: 'الحجم', slug: 'hajm-zujaj', type: 'select', unit: 'مل', sortOrder: 1 },
  { categoryId: CAT_ZUJAJ, name: 'الشكل', slug: 'shakl-zujaj', type: 'select', unit: null, sortOrder: 2 },
  { categoryId: CAT_ZUJAJ, name: 'الغطاء', slug: 'ghita', type: 'select', unit: null, sortOrder: 3 },
  // فلاتر المواد الأولية
  { categoryId: CAT_MAWAD, name: 'النوع', slug: 'naw-mawad', type: 'select', unit: null, sortOrder: 1 },
  { categoryId: CAT_MAWAD, name: 'الوزن', slug: 'wazn', type: 'select', unit: 'كغ', sortOrder: 2 },
  { categoryId: CAT_MAWAD, name: 'الأصل', slug: 'asl', type: 'select', unit: null, sortOrder: 3 },
  // فلاتر الصباغات
  { categoryId: CAT_SIBAGHAT, name: 'اللون', slug: 'lawn-sibagha', type: 'select', unit: null, sortOrder: 1 },
  { categoryId: CAT_SIBAGHAT, name: 'التركيز', slug: 'tarkiz', type: 'select', unit: '%', sortOrder: 2 },
  { categoryId: CAT_SIBAGHAT, name: 'الاستخدام', slug: 'istikhdm', type: 'select', unit: null, sortOrder: 3 },
];

const attrIds = {};
for (const attr of attributes) {
  const [res] = await conn.execute(
    `INSERT INTO category_attributes (categoryId, name, slug, type, unit, isActive, sortOrder, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, 1, ?, NOW(), NOW())`,
    [attr.categoryId, attr.name, attr.slug, attr.type, attr.unit, attr.sortOrder]
  );
  const key = `${attr.categoryId}_${attr.name}`;
  attrIds[key] = res.insertId;
  console.log(`  ✓ فلتر: ${attr.name} للقسم ${attr.categoryId} (id=${res.insertId})`);
}

// ===== 2. إضافة المنتجات =====
console.log('\nإضافة المنتجات التجريبية...');

const products = [
  // ===== عبوات بلاستيكية (5 منتجات) =====
  {
    name: 'زجاجة بلاستيكية شفافة 100مل',
    description: 'زجاجة بلاستيكية شفافة مناسبة لمنتجات العناية الشخصية، مصنوعة من PET عالي الجودة',
    price: 250, wholesalePrice: 180, retailPrice: 250, unitsPerBox: 100,
    stock: 5000, categoryId: CAT_BLASTIK,
    attrs: { 'الحجم': '100', 'نوع البلاستيك': 'PET', 'الشكل': 'أسطواني' }
  },
  {
    name: 'زجاجة بلاستيكية مع مضخة 200مل',
    description: 'زجاجة بلاستيكية بيضاء مع مضخة ضغط، مثالية للشامبو والكريمات السائلة',
    price: 450, wholesalePrice: 320, retailPrice: 450, unitsPerBox: 50,
    stock: 3000, categoryId: CAT_BLASTIK,
    attrs: { 'الحجم': '200', 'نوع البلاستيك': 'HDPE', 'الشكل': 'مستطيل' }
  },
  {
    name: 'علبة كريم بلاستيكية 50مل',
    description: 'علبة كريم بلاستيكية بيضاء مع غطاء محكم، مناسبة للكريمات والمراهم',
    price: 180, wholesalePrice: 120, retailPrice: 180, unitsPerBox: 200,
    stock: 8000, categoryId: CAT_BLASTIK,
    attrs: { 'الحجم': '50', 'نوع البلاستيك': 'PP', 'الشكل': 'دائري' }
  },
  {
    name: 'زجاجة رذاذ بلاستيكية 150مل',
    description: 'زجاجة رذاذ بلاستيكية شفافة مع رأس رذاذ دقيق، مناسبة للعطور والمياه المعطرة',
    price: 380, wholesalePrice: 270, retailPrice: 380, unitsPerBox: 60,
    stock: 4000, categoryId: CAT_BLASTIK,
    attrs: { 'الحجم': '150', 'نوع البلاستيك': 'PET', 'الشكل': 'أسطواني' }
  },
  {
    name: 'أنبوب بلاستيكي مرن 75مل',
    description: 'أنبوب بلاستيكي مرن مناسب للكريمات والمعاجين، سهل الضغط والاستخدام',
    price: 220, wholesalePrice: 155, retailPrice: 220, unitsPerBox: 150,
    stock: 6000, categoryId: CAT_BLASTIK,
    attrs: { 'الحجم': '75', 'نوع البلاستيك': 'LDPE', 'الشكل': 'أنبوبي' }
  },

  // ===== عبوات زجاجية (5 منتجات) =====
  {
    name: 'زجاجة زجاجية فاخرة 50مل',
    description: 'زجاجة زجاجية شفافة فاخرة مع غطاء معدني ذهبي، مثالية للعطور الفاخرة',
    price: 850, wholesalePrice: 600, retailPrice: 850, unitsPerBox: 24,
    stock: 1200, categoryId: CAT_ZUJAJ,
    attrs: { 'الحجم': '50', 'الشكل': 'مستطيل', 'الغطاء': 'معدني ذهبي' }
  },
  {
    name: 'قارورة زجاجية مستديرة 100مل',
    description: 'قارورة زجاجية مستديرة شفافة مع غطاء بلاستيكي، مناسبة للعطور والزيوت',
    price: 650, wholesalePrice: 460, retailPrice: 650, unitsPerBox: 36,
    stock: 2000, categoryId: CAT_ZUJAJ,
    attrs: { 'الحجم': '100', 'الشكل': 'دائري', 'الغطاء': 'بلاستيكي' }
  },
  {
    name: 'زجاجة زجاجية مع رذاذ 30مل',
    description: 'زجاجة زجاجية صغيرة مع رأس رذاذ فضي، مثالية لعطور السفر',
    price: 480, wholesalePrice: 340, retailPrice: 480, unitsPerBox: 48,
    stock: 1500, categoryId: CAT_ZUJAJ,
    attrs: { 'الحجم': '30', 'الشكل': 'أسطواني', 'الغطاء': 'رذاذ فضي' }
  },
  {
    name: 'برطمان زجاجي واسع 200مل',
    description: 'برطمان زجاجي واسع الفتحة مع غطاء معدني، مناسب للكريمات والمعاجين الفاخرة',
    price: 920, wholesalePrice: 650, retailPrice: 920, unitsPerBox: 24,
    stock: 800, categoryId: CAT_ZUJAJ,
    attrs: { 'الحجم': '200', 'الشكل': 'دائري', 'الغطاء': 'معدني فضي' }
  },
  {
    name: 'زجاجة زجاجية مربعة 75مل',
    description: 'زجاجة زجاجية مربعة الشكل أنيقة مع غطاء بلاستيكي شفاف',
    price: 720, wholesalePrice: 510, retailPrice: 720, unitsPerBox: 30,
    stock: 1000, categoryId: CAT_ZUJAJ,
    attrs: { 'الحجم': '75', 'الشكل': 'مربع', 'الغطاء': 'بلاستيكي شفاف' }
  },

  // ===== المواد الأولية (5 منتجات) =====
  {
    name: 'زيت جوز الهند الخام',
    description: 'زيت جوز الهند الخام البكر، مناسب لصناعة الكريمات والمستحضرات الطبيعية',
    price: 12500, wholesalePrice: 9500, retailPrice: 12500, unitsPerBox: 1,
    stock: 200, categoryId: CAT_MAWAD,
    attrs: { 'النوع': 'زيت نباتي', 'الوزن': '25', 'الأصل': 'فلبيني' }
  },
  {
    name: 'شمع النحل الأبيض',
    description: 'شمع نحل أبيض مكرر عالي الجودة، أساسي في صناعة الكريمات والأحمر',
    price: 8500, wholesalePrice: 6200, retailPrice: 8500, unitsPerBox: 1,
    stock: 150, categoryId: CAT_MAWAD,
    attrs: { 'النوع': 'شمع', 'الوزن': '5', 'الأصل': 'صيني' }
  },
  {
    name: 'سيليكون ميكا (Dimethicone)',
    description: 'سيليكون ميكا سائل لإضفاء الملمس الحريري على منتجات العناية بالبشرة',
    price: 18000, wholesalePrice: 13500, retailPrice: 18000, unitsPerBox: 1,
    stock: 100, categoryId: CAT_MAWAD,
    attrs: { 'النوع': 'سيليكون', 'الوزن': '20', 'الأصل': 'أوروبي' }
  },
  {
    name: 'جلسرين نباتي',
    description: 'جلسرين نباتي نقي 99.7%، مرطب ممتاز لمنتجات العناية بالبشرة والشعر',
    price: 5500, wholesalePrice: 3800, retailPrice: 5500, unitsPerBox: 1,
    stock: 300, categoryId: CAT_MAWAD,
    attrs: { 'النوع': 'مرطب', 'الوزن': '25', 'الأصل': 'ماليزي' }
  },
  {
    name: 'حمض الستيريك',
    description: 'حمض الستيريك النباتي، يستخدم لتثخين الكريمات والمستحضرات',
    price: 7200, wholesalePrice: 5100, retailPrice: 7200, unitsPerBox: 1,
    stock: 120, categoryId: CAT_MAWAD,
    attrs: { 'النوع': 'حمض دهني', 'الوزن': '25', 'الأصل': 'إندونيسي' }
  },

  // ===== الصباغات (5 منتجات) =====
  {
    name: 'صبغة حمراء قرمزية',
    description: 'صبغة حمراء قرمزية عالية التركيز مناسبة لأحمر الشفاه والبلاشر',
    price: 3200, wholesalePrice: 2200, retailPrice: 3200, unitsPerBox: 1,
    stock: 500, categoryId: CAT_SIBAGHAT,
    attrs: { 'اللون': 'أحمر قرمزي', 'التركيز': '25', 'الاستخدام': 'أحمر شفاه' }
  },
  {
    name: 'صبغة بيج طبيعي',
    description: 'صبغة بيج طبيعي لصناعة الفاونديشن والكونسيلر بدرجات متعددة',
    price: 2800, wholesalePrice: 1950, retailPrice: 2800, unitsPerBox: 1,
    stock: 400, categoryId: CAT_SIBAGHAT,
    attrs: { 'اللون': 'بيج طبيعي', 'التركيز': '20', 'الاستخدام': 'فاونديشن' }
  },
  {
    name: 'صبغة بني شوكولاتة',
    description: 'صبغة بني شوكولاتة غامق لصناعة ظلال العيون والحواجب',
    price: 3500, wholesalePrice: 2450, retailPrice: 3500, unitsPerBox: 1,
    stock: 350, categoryId: CAT_SIBAGHAT,
    attrs: { 'اللون': 'بني شوكولاتة', 'التركيز': '30', 'الاستخدام': 'ظلال عيون' }
  },
  {
    name: 'صبغة وردي فاتح',
    description: 'صبغة وردي فاتح ناعم لصناعة البلاشر وظلال العيون الربيعية',
    price: 2600, wholesalePrice: 1800, retailPrice: 2600, unitsPerBox: 1,
    stock: 600, categoryId: CAT_SIBAGHAT,
    attrs: { 'اللون': 'وردي فاتح', 'التركيز': '15', 'الاستخدام': 'بلاشر' }
  },
  {
    name: 'صبغة أسود كثيف',
    description: 'صبغة سوداء كثيفة عالية التركيز لصناعة الكحل والماسكارا',
    price: 4100, wholesalePrice: 2900, retailPrice: 4100, unitsPerBox: 1,
    stock: 300, categoryId: CAT_SIBAGHAT,
    attrs: { 'اللون': 'أسود كثيف', 'التركيز': '40', 'الاستخدام': 'كحل وماسكارا' }
  },
];

for (const p of products) {
  // إضافة المنتج
  // جلب اسم الفئة
  const [catRows] = await conn.execute('SELECT name FROM categories WHERE id = ?', [p.categoryId]);
  const catName = catRows[0]?.name ?? '';
  const [res] = await conn.execute(
    `INSERT INTO products (name, description, price, wholesalePrice, unitsPerCase, stock, category, categoryId, isActive, sortOrder, discountPercent, wholesaleDiscount, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 0, NOW(), NOW())`,
    [p.name, p.description, p.price, p.wholesalePrice, p.unitsPerBox, p.stock, catName, p.categoryId]
  );
  const productId = res.insertId;
  console.log(`  ✓ منتج: ${p.name} (id=${productId})`);

  // إضافة قيم الفلاتر
  for (const [attrName, value] of Object.entries(p.attrs)) {
    // البحث عن الـ attributeId بالاسم والـ categoryId
    const [rows] = await conn.execute(
      'SELECT id FROM category_attributes WHERE categoryId = ? AND name = ?',
      [p.categoryId, attrName]
    );
    if (rows.length > 0) {
      const attrId = rows[0].id;
      await conn.execute(
        `INSERT INTO product_attribute_values (productId, attributeId, value, createdAt, updatedAt)
         VALUES (?, ?, ?, NOW(), NOW())
         ON DUPLICATE KEY UPDATE value = VALUES(value), updatedAt = NOW()`,
        [productId, attrId, value]
      );
      console.log(`    → ${attrName}: ${value}`);
    }
  }
}

await conn.end();
console.log('\n✅ تم إضافة جميع البيانات التجريبية بنجاح!');
