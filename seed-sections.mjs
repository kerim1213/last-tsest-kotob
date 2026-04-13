import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const sections = [
  {
    slug: 'mawad-adwiya-sawaghat',
    pageTitle: 'مواد الأدوية والسواغات',
    heroTitle: 'مواد الأدوية والسواغات',
    heroSubtitle: 'KOTOB EXCIPIENTS MATERIALS — قطب للمواد الأولية للصناعات الدوائية والسواغات',
    description: `تُعدّ Kotob Group المورد المتخصص للمواد الأولية المستخدمة في صناعة الأدوية والسواغات الصيدلانية. نوفّر طيفاً واسعاً من المواد الخاملة (Excipients) المستخدمة في تصنيع الأقراص والكبسولات والمحاليل الصيدلانية، وذلك وفق أعلى معايير الجودة الدولية.

تشمل تشكيلتنا: مواد الحشو والترابط (Binders & Fillers)، مواد التفكك (Disintegrants)، مواد التزليق (Lubricants)، مواد التغليف (Coating agents)، والمذيبات الصيدلانية المعتمدة. كما نوفّر المواد الفعّالة الخاملة المستخدمة في تركيبات الأدوية الموضعية والسائلة.

نعمل بشكل مباشر مع شركات الأدوية والمصانع الصيدلانية لتأمين احتياجاتها من المواد الأولية بكميات مرنة وتسعير منظم، مع ضمان الاستمرارية في التوريد.`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/CMTUyRLURdYEOjWE.webp',
    categorySlug: 'al-mawad-al-awliya',
    isVisible: true,
    sortOrder: 1,
    seoTitle: 'مواد الأدوية والسواغات الصيدلانية | Kotob Group',
    seoDescription: 'مواد أولية للصناعات الدوائية والسواغات الصيدلانية بجودة عالية. Kotob Group المورد الموثوق منذ 2005.',
  },
  {
    slug: 'mawad-baytariya',
    pageTitle: 'المواد البيطرية',
    heroTitle: 'المواد البيطرية',
    heroSubtitle: 'KOTOB VETERINARY MATERIALS — قطب للمواد الأولية للصناعات الدوائية البيطرية',
    description: `تقدّم Kotob Group خدمات توريد متخصصة للمواد الأولية المستخدمة في صناعة الأدوية البيطرية واللقاحات الحيوانية. نوفّر مجموعة متكاملة من المواد الفعّالة والسواغات المعتمدة لصناعة المستحضرات البيطرية بمختلف أشكالها.

تشمل تشكيلتنا: المضادات الحيوية البيطرية الخاملة، مواد الحشو والترابط للأقراص البيطرية، المواد الفعّالة للمحاليل الحقنية، إضافات الأعلاف الطبية، ومواد التعقيم والتطهير البيطرية.

نخدم مصانع الأدوية البيطرية والشركات المتخصصة في رعاية الحيوانات، ونضمن توفير المواد بمواصفات دقيقة تلبّي متطلبات الجهات التنظيمية البيطرية.`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/VWCVEoFOnbUaRjDW.webp',
    categorySlug: 'al-mawad-al-awliya',
    isVisible: true,
    sortOrder: 2,
    seoTitle: 'المواد البيطرية الأولية | Kotob Group',
    seoDescription: 'مواد أولية للصناعات الدوائية البيطرية واللقاحات الحيوانية. Kotob Group المورد الموثوق.',
  },
  {
    slug: 'mawad-ziraiya',
    pageTitle: 'المواد الزراعية',
    heroTitle: 'المواد الزراعية',
    heroSubtitle: 'KOTOB AGRICULTURAL MATERIALS — قطب للمواد الأولية للصناعات الزراعية',
    description: `تُوفّر Kotob Group مجموعة متكاملة من المواد الأولية والمدخلات الزراعية المستخدمة في تصنيع الأسمدة والمبيدات والمنشطات الزراعية. نخدم شركات تصنيع المبيدات الحشرية والفطرية والأعشاب، فضلاً عن مصانع الأسمدة المركّبة.

تشمل تشكيلتنا: المواد الفعّالة للمبيدات، المذيبات الزراعية، مواد الإضافة والتحسين (Adjuvants)، المواد الناقلة للأسمدة، ومواد التغليف الحيوي. كما نوفّر المواد الخام اللازمة لتصنيع الأسمدة المائية والمحاليل المركّزة.

نعمل مع شركات القطاع الزراعي لتأمين احتياجاتها بكميات مرنة تناسب الإنتاج الموسمي، مع الحفاظ على مخزون مستمر طوال العام.`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/xBBxSXhCQjAgsUjf.webp',
    categorySlug: 'al-mawad-al-awliya',
    isVisible: true,
    sortOrder: 3,
    seoTitle: 'المواد الزراعية الأولية | Kotob Group',
    seoDescription: 'مواد أولية للصناعات الزراعية والأسمدة والمبيدات. Kotob Group المورد الموثوق منذ 2005.',
  },
  {
    slug: 'mawad-munazifat',
    pageTitle: 'المواد الأولية للمنظفات',
    heroTitle: 'المواد الأولية للمنظفات',
    heroSubtitle: 'KOTOB FOR DETERGENTS INDUSTRIES — قطب للمواد الأولية لصناعة المنظفات',
    description: `تُعدّ Kotob Group المورد الرئيسي للمواد الأولية المستخدمة في صناعة المنظفات والمواد التنظيفية بمختلف أنواعها. نوفّر طيفاً شاملاً من المواد الفعّالة السطحية (Surfactants) والمواد المساعدة اللازمة لتصنيع منظفات الغسيل والجلي والتنظيف الصناعي.

تشمل تشكيلتنا: LABSA، SLES، SLS، Cocamidopropyl Betaine، Sodium Tripolyphosphate، Zeolites، Enzymes، مواد التبييض الضوئي، والعطور الصناعية للمنظفات. كما نوفّر مواد التكثيف والتغليظ، ومواد الحفاظ على الجودة.

نخدم مصانع المنظفات المنزلية والصناعية، ونضمن توفير المواد بمواصفات ثابتة وكميات مرنة تلبّي متطلبات خطوط الإنتاج المختلفة.`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/nGSiQbpGPHADEwyG.webp',
    categorySlug: 'al-mawad-al-awliya',
    isVisible: true,
    sortOrder: 4,
    seoTitle: 'مواد أولية لصناعة المنظفات | Kotob Group',
    seoDescription: 'LABSA، SLES، SLS وكافة المواد الأولية لصناعة المنظفات. Kotob Group المورد الموثوق.',
  },
  {
    slug: 'asbigha-mawlwnat',
    pageTitle: 'الأصبغة والمولونات',
    heroTitle: 'الأصبغة والمولونات',
    heroSubtitle: 'KOTOB DYES & PIGMENTS — قطب للأصبغة والمولونات الصناعية',
    description: `تُقدّم Kotob Group تشكيلة واسعة من الأصبغة والمولونات الصناعية المستخدمة في صناعة الدهانات والبلاستيك والمنسوجات والمستحضرات التجميلية. نوفّر ألوان عالية الثبات والتركيز تلبّي متطلبات الصناعات المختلفة.

تشمل تشكيلتنا: أصبغة عضوية وغير عضوية، مولونات قابلة للذوبان في الزيت والماء، أكاسيد الحديد الملوّنة، ثاني أكسيد الثيتانيوم، الكربون الأسود، وأصبغة الفلوريسنت. كما نوفّر مولونات خاصة للصناعات الغذائية والدوائية المعتمدة.

نخدم مصانع الدهانات والبلاستيك والمنسوجات وصناعة الورق، ونضمن ثبات اللون وتوافق المواد مع متطلبات كل صناعة.`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/qfYAHaMLjpBygmTZ.webp',
    categorySlug: 'al-sibaghat',
    isVisible: true,
    sortOrder: 5,
    seoTitle: 'الأصبغة والمولونات الصناعية | Kotob Group',
    seoDescription: 'أصبغة ومولونات صناعية عالية الجودة للدهانات والبلاستيك والمنسوجات. Kotob Group.',
  },
  {
    slug: 'mustahdaraat-tajmil',
    pageTitle: 'مستحضرات التجميل',
    heroTitle: 'مستحضرات التجميل',
    heroSubtitle: 'KOTOB COSMETIC MATERIALS — قطب للمواد الأولية للصناعات التجميلية',
    description: `تُوفّر Kotob Group مجموعة شاملة من المواد الأولية المستخدمة في صناعة مستحضرات التجميل والعناية الشخصية. نخدم شركات التجميل والمصانع المتخصصة بتأمين المواد الفعّالة والقواعد والمواد المساعدة اللازمة لتركيبات التجميل المتنوعة.

تشمل تشكيلتنا: الزيوت والشموع الطبيعية والاصطناعية، المستحلبات والمثبّتات، المواد الفعّالة للعناية بالبشرة (Actives)، مواد الترطيب والتنعيم، الحفّاظات المعتمدة، ومواد الأساس للكريمات والمستحلبات. كما نوفّر المواد الخاصة بمستحضرات الشعر والعطور.

نعمل مع مصانع التجميل الكبرى والشركات الناشئة على حدٍّ سواء، ونضمن توفير مواد عالية الجودة بمواصفات دولية معتمدة.`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/ECNzGCSPaQCtoMwt.webp',
    categorySlug: 'al-mawad-al-awliya',
    isVisible: true,
    sortOrder: 6,
    seoTitle: 'مواد أولية لمستحضرات التجميل | Kotob Group',
    seoDescription: 'مواد أولية عالية الجودة لصناعة مستحضرات التجميل والعناية الشخصية. Kotob Group.',
  },
  {
    slug: 'zuyut-utur',
    pageTitle: 'الزيوت والعطور',
    heroTitle: 'الزيوت والعطور',
    heroSubtitle: 'KOTOB INDUSTRIAL PERFUMES — قطب للعطور الصناعية والزيوت العطرية',
    description: `تُعدّ Kotob Group المورد المتخصص للزيوت العطرية والعطور الصناعية المستخدمة في صناعة المنظفات والمستحضرات التجميلية والمعطّرات المنزلية. نوفّر تشكيلة واسعة من الزيوت العطرية عالية التركيز والجودة.

تشمل تشكيلتنا: زيوت عطرية للمنظفات والمنعّمات، عطور صناعية للمستحضرات التجميلية، زيوت أساسية طبيعية (Essential Oils)، مركّبات عطرية للمعطّرات الهوائية، وزيوت خاصة للصناعات الغذائية. كما نوفّر مواد التثبيت العطري (Fixatives) والمذيبات المناسبة.

نخدم مصانع المنظفات والتجميل والمعطّرات، ونضمن ثبات الرائحة وجودة التركيبة وفق المعايير الدولية لصناعة العطور.`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/VegFldkuSppsUVfw.webp',
    categorySlug: 'al-mawad-al-awliya',
    isVisible: true,
    sortOrder: 7,
    seoTitle: 'الزيوت والعطور الصناعية | Kotob Group',
    seoDescription: 'زيوت عطرية وعطور صناعية للمنظفات والتجميل. Kotob Group المورد الموثوق منذ 2005.',
  },
  {
    slug: 'mustlzmat-tabiya-taghlif',
    pageTitle: 'مستلزمات التعبئة والتغليف',
    heroTitle: 'مستلزمات التعبئة والتغليف',
    heroSubtitle: 'KOTOB PACKAGING SOLUTIONS — قطب لمستلزمات التعبئة والتغليف',
    description: `تُوفّر Kotob Group تشكيلة متكاملة من مستلزمات التعبئة والتغليف للصناعات الكيميائية والتجميلية والغذائية والدوائية. نُعدّ المورد الشامل الذي يتيح للعملاء الحصول على المواد الأولية ومستلزمات التغليف من مصدر واحد.

تشمل تشكيلتنا: زجاجات وعبوات بلاستيكية بمختلف الأحجام والأشكال، عبوات زجاجية للمستحضرات التجميلية والدوائية، أغطية وسدادات متنوعة، أنابيب وعبوات الضغط، مضخات الرذاذ والموزّعات، والعبوات المعدنية. كما نوفّر مواد التغليف الثانوي والتعبئة الجماعية.

نخدم مصانع التجميل والأدوية والمنظفات والمواد الغذائية، ونضمن توفير العبوات بمواصفات دقيقة تلبّي متطلبات كل صناعة.`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/nPqiLDFygkkDuzMU.webp',
    categorySlug: 'al-ubwat',
    isVisible: true,
    sortOrder: 8,
    seoTitle: 'مستلزمات التعبئة والتغليف | Kotob Group',
    seoDescription: 'عبوات بلاستيكية وزجاجية ومستلزمات التغليف للصناعات المختلفة. Kotob Group.',
  },
  {
    slug: 'mawad-tajzia-tullab',
    pageTitle: 'المواد بالتجزئة للطلاب',
    heroTitle: 'المواد بالتجزئة للطلاب',
    heroSubtitle: 'KOTOB RETAIL — قطب للمواد الكيميائية بالتجزئة للطلاب والباحثين',
    description: `تُقدّم Kotob Group خدمة متخصصة لبيع المواد الكيميائية والمستلزمات المخبرية بالتجزئة للطلاب والباحثين وأصحاب المشاريع الصغيرة. نُدرك أهمية توفير المواد بكميات صغيرة مناسبة للاستخدام الأكاديمي والبحثي.

تشمل تشكيلتنا: مواد كيميائية للمختبرات بكميات صغيرة، مواد أولية لمشاريع التخرج والبحث العلمي، مستلزمات التجارب الكيميائية، مواد التجميل الأساسية لمشاريع الطلاب، ومواد صناعة الصابون والشموع للهواة. كما نوفّر الإرشاد والتوجيه للطلاب حول استخدام المواد بأمان.

نخدم طلاب الجامعات والمعاهد التقنية وأصحاب المشاريع الصغيرة، ونضمن توفير المواد بجودة عالية وكميات مرنة تناسب الاحتياجات الفردية.`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/pZWDkRAaIyLRVDHs.webp',
    categorySlug: 'al-mawad-al-awliya',
    isVisible: true,
    sortOrder: 9,
    seoTitle: 'مواد كيميائية بالتجزئة للطلاب | Kotob Group',
    seoDescription: 'مواد كيميائية بالتجزئة للطلاب والباحثين وأصحاب المشاريع الصغيرة. Kotob Group.',
  },
  {
    slug: 'idafat-ghazaiya',
    pageTitle: 'الإضافات الغذائية',
    heroTitle: 'الإضافات الغذائية',
    heroSubtitle: 'KOTOB FOOD ADDITIVES — قطب للإضافات الغذائية والمواد الأولية الغذائية',
    description: `تُوفّر Kotob Group تشكيلة متخصصة من الإضافات الغذائية والمواد الأولية المستخدمة في الصناعات الغذائية. نُعدّ المورد الموثوق لشركات تصنيع الأغذية والمشروبات التي تبحث عن مواد عالية الجودة بمواصفات غذائية معتمدة.

تشمل تشكيلتنا: مواد الحفظ الغذائية المعتمدة (Preservatives)، مواد التكثيف والجلنة (Thickeners & Gelling agents)، الألوان الغذائية الطبيعية والاصطناعية، مُحسّنات النكهة والرائحة، المستحلبات الغذائية، مواد التحلية البديلة، والمواد المضادة للتكتّل. كما نوفّر الفيتامينات والمعادن المستخدمة في تحصين الأغذية.

نخدم مصانع الأغذية والمشروبات والحلويات، ونضمن توافق جميع موادنا مع معايير سلامة الغذاء الدولية (HACCP, ISO 22000).`,
    heroImageUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/108749648/nOUcVMotZYNgjTvg.webp',
    categorySlug: 'al-mawad-al-awliya',
    isVisible: true,
    sortOrder: 10,
    seoTitle: 'الإضافات الغذائية والمواد الأولية الغذائية | Kotob Group',
    seoDescription: 'إضافات غذائية معتمدة ومواد أولية للصناعات الغذائية. Kotob Group المورد الموثوق.',
  },
];

async function main() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  // Get category IDs by slug
  const [categories] = await conn.query('SELECT id, slug FROM categories');
  const catMap = {};
  categories.forEach(c => { catMap[c.slug] = c.id; });
  
  console.log('Available categories:', Object.keys(catMap));
  
  // Check existing section pages
  const [existing] = await conn.query('SELECT slug FROM section_pages');
  const existingSlugs = new Set(existing.map(r => r.slug));
  
  for (const section of sections) {
    if (existingSlugs.has(section.slug)) {
      // Update existing
      await conn.query(
        `UPDATE section_pages SET pageTitle=?, heroTitle=?, heroSubtitle=?, description=?, heroImageUrl=?, categoryId=?, isVisible=?, sortOrder=?, seoTitle=?, seoDescription=?, updatedAt=NOW()
         WHERE slug=?`,
        [section.pageTitle, section.heroTitle, section.heroSubtitle, section.description, section.heroImageUrl, catMap[section.categorySlug] || null, section.isVisible ? 1 : 0, section.sortOrder, section.seoTitle, section.seoDescription, section.slug]
      );
      console.log(`🔄 Updated: ${section.pageTitle}`);
      continue;
    }
    
    await conn.query(
      `INSERT INTO section_pages (slug, pageTitle, heroTitle, heroSubtitle, description, heroImageUrl, categoryId, isVisible, sortOrder, seoTitle, seoDescription, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [section.slug, section.pageTitle, section.heroTitle, section.heroSubtitle, section.description, section.heroImageUrl, catMap[section.categorySlug] || null, section.isVisible ? 1 : 0, section.sortOrder, section.seoTitle, section.seoDescription]
    );
    console.log(`✅ Created: ${section.pageTitle}`);
  }
  
  await conn.end();
  console.log('\nDone! Total sections:', sections.length);
}

main().catch(console.error);
