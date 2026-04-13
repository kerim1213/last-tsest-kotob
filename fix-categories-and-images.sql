-- ====================================
-- 1) ربط المنتجات القديمة بفئاتها عبر categoryId
-- ====================================
UPDATE products SET categoryId = 2 WHERE category = 'عبوات' AND categoryId IS NULL;
UPDATE products SET categoryId = 3 WHERE category = 'مضخات' AND categoryId IS NULL;
UPDATE products SET categoryId = 4 WHERE category = 'بخاخات' AND categoryId IS NULL;
UPDATE products SET categoryId = 5 WHERE category = 'أغطية' AND categoryId IS NULL;
UPDATE products SET categoryId = 6 WHERE category = 'مطربانات' AND categoryId IS NULL;

-- ====================================
-- 2) إضافة صور لمنتجات مواد التنظيف
-- ====================================
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=400&h=400&fit=crop' WHERE name = 'صابون سائل متعدد الاستخدامات 5 لتر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&h=400&fit=crop' WHERE name = 'مبيّض كلور 3.5 لتر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1556227702-d1e4e7b5c232?w=400&h=400&fit=crop' WHERE name = 'معطّر أرضيات لافندر 2 لتر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=400&h=400&fit=crop' WHERE name = 'سائل جلي صحون 1 لتر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1528740561666-dc2479dc08ab?w=400&h=400&fit=crop' WHERE name = 'منظّف زجاج بخاخ 750 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=400&fit=crop' WHERE name = 'مزيل دهون صناعي 5 لتر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=400&fit=crop' WHERE name = 'منظّف سجاد ومفروشات 3 لتر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=400&h=400&fit=crop' WHERE name = 'سائل تعقيم متعدد الأسطح 1 لتر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?w=400&h=400&fit=crop' WHERE name = 'صابون يد سائل 500 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=400&h=400&fit=crop' WHERE name = 'منظّف حمامات مركّز 1 لتر';

-- ====================================
-- 3) إضافة صور لمنتجات الزيوت العطرية
-- ====================================
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop' WHERE name = 'زيت لافندر طبيعي 100 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1547793548-7a0e7dfdb24f?w=400&h=400&fit=crop' WHERE name = 'زيت شجرة الشاي 50 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=400&h=400&fit=crop' WHERE name = 'زيت نعناع أساسي 100 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1596465324204-c39b0a1d1a29?w=400&h=400&fit=crop' WHERE name = 'زيت ورد دمشقي 30 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?w=400&h=400&fit=crop' WHERE name = 'زيت يوكاليبتوس 100 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop' WHERE name = 'زيت ليمون أساسي 100 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1608181831718-2501a03c0fec?w=400&h=400&fit=crop' WHERE name = 'زيت بابونج ألماني 50 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1599056467743-56dab5ef1807?w=400&h=400&fit=crop' WHERE name = 'زيت إكليل الجبل 100 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=400&h=400&fit=crop' WHERE name = 'زيت خزامى بري 100 مل';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=400&fit=crop' WHERE name = 'مجموعة زيوت أساسية 6 قطع';

-- ====================================
-- 4) إضافة صور لمنتجات مواد التغليف
-- ====================================
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1605732562742-3023a888e56e?w=400&h=400&fit=crop' WHERE name = 'أكياس تغليف شفافة 100 قطعة';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&h=400&fit=crop' WHERE name = 'ورق تغليف كرافت بني 10 متر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?w=400&h=400&fit=crop' WHERE name = 'صناديق كرتون مقوّى 30x20x15';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&h=400&fit=crop' WHERE name = 'شريط لاصق تغليف شفاف 100 متر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1590247813693-5541d1c573a8?w=400&h=400&fit=crop' WHERE name = 'فقاعات هواء حماية 50 متر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop' WHERE name = 'أكياس زيبلوك محكمة 50 قطعة';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=400&h=400&fit=crop' WHERE name = 'ستيكرات تحذيرية هش 100 قطعة';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1603105037880-880cd4edfb0d?w=400&h=400&fit=crop' WHERE name = 'فوم تغليف أبيض 2 متر';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=400&fit=crop' WHERE name = 'أشرطة ربط بلاستيكية 100 قطعة';
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400&h=400&fit=crop' WHERE name = 'حقائب شحن بريدية 50 قطعة';

-- ====================================
-- 5) إضافة صور للمنتجات القديمة التي بدون صور
-- ====================================
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop' WHERE category = 'عبوات' AND (imageUrl IS NULL OR imageUrl = '') AND id = (SELECT * FROM (SELECT MIN(id) FROM products WHERE category = 'عبوات' AND (imageUrl IS NULL OR imageUrl = '')) t);
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=400&h=400&fit=crop' WHERE category = 'مضخات' AND (imageUrl IS NULL OR imageUrl = '') AND id = (SELECT * FROM (SELECT MIN(id) FROM products WHERE category = 'مضخات' AND (imageUrl IS NULL OR imageUrl = '')) t);
UPDATE products SET imageUrl = 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=400&fit=crop' WHERE category = 'بخاخات' AND (imageUrl IS NULL OR imageUrl = '') AND id = (SELECT * FROM (SELECT MIN(id) FROM products WHERE category = 'بخاخات' AND (imageUrl IS NULL OR imageUrl = '')) t);

-- تقرير النتائج
SELECT
  category,
  categoryId,
  COUNT(*) AS total,
  SUM(CASE WHEN imageUrl IS NOT NULL AND imageUrl != '' THEN 1 ELSE 0 END) AS with_image
FROM products
GROUP BY category, categoryId
ORDER BY categoryId;
