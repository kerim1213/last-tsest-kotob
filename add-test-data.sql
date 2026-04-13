-- ====================================
-- إصلاح الأعمدة الناقصة في جدول categories
-- ====================================
-- نتجاهل الأخطاء إذا كان العمود موجوداً مسبقاً
ALTER TABLE categories ADD COLUMN slug VARCHAR(120) NULL;
ALTER TABLE categories ADD COLUMN imageUrl VARCHAR(500) NULL;
ALTER TABLE categories ADD COLUMN parentId INT NULL;
ALTER TABLE categories ADD COLUMN isHidden INT NOT NULL DEFAULT 0;
ALTER TABLE categories ADD COLUMN priceLocked INT NOT NULL DEFAULT 0;
ALTER TABLE categories ADD COLUMN sortOrder INT NOT NULL DEFAULT 0;
ALTER TABLE categories ADD COLUMN seoTitle VARCHAR(255) NULL;
ALTER TABLE categories ADD COLUMN seoDescription TEXT NULL;
ALTER TABLE categories ADD COLUMN createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE categories ADD COLUMN updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- تحديث slug للفئات الموجودة
UPDATE categories SET slug = CONCAT('cat-', id) WHERE slug IS NULL OR slug = '';

-- ====================================
-- إضافة 3 فئات تجريبية
-- ====================================
INSERT INTO categories (name, slug, icon, sortOrder) VALUES
('مواد تنظيف', 'cleaning-materials', 'SprayCan', 10),
('زيوت عطرية', 'essential-oils', 'Droplets', 11),
('مواد تغليف', 'packaging-materials', 'Package', 12);

SET @cat_cleaning = (SELECT id FROM categories WHERE slug = 'cleaning-materials');
SET @cat_oils = (SELECT id FROM categories WHERE slug = 'essential-oils');
SET @cat_packaging = (SELECT id FROM categories WHERE slug = 'packaging-materials');

-- ====================================
-- 10 منتجات لقسم مواد التنظيف
-- ====================================
INSERT INTO products (name, price, category, categoryId, stock, unit, description, isNew) VALUES
('صابون سائل متعدد الاستخدامات 5 لتر', '45.00', 'مواد تنظيف', @cat_cleaning, 200, 'قطعة', 'صابون سائل مركّز للاستخدام المنزلي والصناعي', 1),
('مبيّض كلور 3.5 لتر', '28.00', 'مواد تنظيف', @cat_cleaning, 150, 'قطعة', 'مبيّض قوي لتعقيم وتنظيف الأسطح', 0),
('معطّر أرضيات لافندر 2 لتر', '35.00', 'مواد تنظيف', @cat_cleaning, 180, 'قطعة', 'معطّر ومنظّف أرضيات برائحة اللافندر', 1),
('سائل جلي صحون 1 لتر', '15.00', 'مواد تنظيف', @cat_cleaning, 300, 'قطعة', 'سائل جلي مركّز لغسل الأواني', 0),
('منظّف زجاج بخاخ 750 مل', '22.00', 'مواد تنظيف', @cat_cleaning, 250, 'قطعة', 'منظّف زجاج شفاف بدون خطوط', 0),
('مزيل دهون صناعي 5 لتر', '65.00', 'مواد تنظيف', @cat_cleaning, 100, 'قطعة', 'مزيل دهون قوي للمطابخ والمصانع', 1),
('منظّف سجاد ومفروشات 3 لتر', '55.00', 'مواد تنظيف', @cat_cleaning, 120, 'قطعة', 'منظّف عميق للسجاد والمفروشات', 0),
('سائل تعقيم متعدد الأسطح 1 لتر', '30.00', 'مواد تنظيف', @cat_cleaning, 200, 'قطعة', 'سائل تعقيم يقضي على 99.9% من الجراثيم', 1),
('صابون يد سائل 500 مل', '12.00', 'مواد تنظيف', @cat_cleaning, 400, 'قطعة', 'صابون يد معطّر ومرطّب', 0),
('منظّف حمامات مركّز 1 لتر', '25.00', 'مواد تنظيف', @cat_cleaning, 180, 'قطعة', 'منظّف ومزيل ترسّبات للحمامات', 0);

-- ====================================
-- 10 منتجات لقسم الزيوت العطرية
-- ====================================
INSERT INTO products (name, price, category, categoryId, stock, unit, description, isNew) VALUES
('زيت لافندر طبيعي 100 مل', '85.00', 'زيوت عطرية', @cat_oils, 80, 'قطعة', 'زيت لافندر نقي 100% للعلاج بالروائح', 1),
('زيت شجرة الشاي 50 مل', '70.00', 'زيوت عطرية', @cat_oils, 90, 'قطعة', 'زيت شجرة الشاي مضاد للبكتيريا', 1),
('زيت نعناع أساسي 100 مل', '60.00', 'زيوت عطرية', @cat_oils, 100, 'قطعة', 'زيت نعناع منعش للاستخدامات المتعددة', 0),
('زيت ورد دمشقي 30 مل', '150.00', 'زيوت عطرية', @cat_oils, 40, 'قطعة', 'زيت ورد فاخر مستخلص طبيعياً', 1),
('زيت يوكاليبتوس 100 مل', '55.00', 'زيوت عطرية', @cat_oils, 120, 'قطعة', 'زيت يوكاليبتوس لتنقية الهواء', 0),
('زيت ليمون أساسي 100 مل', '50.00', 'زيوت عطرية', @cat_oils, 130, 'قطعة', 'زيت ليمون منشّط ومعطّر طبيعي', 0),
('زيت بابونج ألماني 50 مل', '120.00', 'زيوت عطرية', @cat_oils, 50, 'قطعة', 'زيت بابونج مهدّئ للبشرة والأعصاب', 1),
('زيت إكليل الجبل 100 مل', '65.00', 'زيوت عطرية', @cat_oils, 95, 'قطعة', 'زيت روزماري لتعزيز التركيز', 0),
('زيت خزامى بري 100 مل', '75.00', 'زيوت عطرية', @cat_oils, 70, 'قطعة', 'زيت خزامى بري عالي الجودة', 0),
('مجموعة زيوت أساسية 6 قطع', '250.00', 'زيوت عطرية', @cat_oils, 60, 'مجموعة', 'مجموعة متنوعة من 6 زيوت أساسية', 1);

-- ====================================
-- 10 منتجات لقسم مواد التغليف
-- ====================================
INSERT INTO products (name, price, category, categoryId, stock, unit, description, isNew) VALUES
('أكياس تغليف شفافة 100 قطعة', '18.00', 'مواد تغليف', @cat_packaging, 500, 'علبة', 'أكياس بلاستيكية شفافة متعددة الأحجام', 0),
('ورق تغليف كرافت بني 10 متر', '25.00', 'مواد تغليف', @cat_packaging, 200, 'رول', 'ورق كرافت قوي للتغليف والشحن', 1),
('صناديق كرتون مقوّى 30x20x15', '8.00', 'مواد تغليف', @cat_packaging, 1000, 'قطعة', 'صندوق كرتون مقوّى للشحن والتخزين', 0),
('شريط لاصق تغليف شفاف 100 متر', '10.00', 'مواد تغليف', @cat_packaging, 800, 'قطعة', 'شريط لاصق قوي للتغليف', 0),
('فقاعات هواء حماية 50 متر', '35.00', 'مواد تغليف', @cat_packaging, 150, 'رول', 'غلاف فقاعات هوائية لحماية المنتجات الهشة', 1),
('أكياس زيبلوك محكمة 50 قطعة', '22.00', 'مواد تغليف', @cat_packaging, 300, 'علبة', 'أكياس محكمة الإغلاق لحفظ المنتجات', 0),
('ستيكرات تحذيرية (هش) 100 قطعة', '15.00', 'مواد تغليف', @cat_packaging, 400, 'علبة', 'ملصقات تحذيرية للشحنات الحساسة', 0),
('فوم تغليف أبيض 2 متر', '12.00', 'مواد تغليف', @cat_packaging, 250, 'قطعة', 'فوم حماية للأغراض الحساسة', 0),
('أشرطة ربط بلاستيكية 100 قطعة', '20.00', 'مواد تغليف', @cat_packaging, 350, 'علبة', 'أشرطة تثبيت بلاستيكية متينة', 1),
('حقائب شحن بريدية 50 قطعة', '30.00', 'مواد تغليف', @cat_packaging, 200, 'علبة', 'حقائب بريدية مقاومة للماء للشحن', 0);

SELECT '✅ تم بنجاح!' AS result;
