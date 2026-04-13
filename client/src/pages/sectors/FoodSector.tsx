import SectorPage, { SectorConfig } from "./SectorPage";
import { UtensilsCrossed } from "lucide-react";

const config: SectorConfig = {
  slug: "food",
  title: "الإضافات الغذائية",
  titleEn: "Food Additives",
  subtitle: "مواد أولية معتمدة لصناعة الإضافات الغذائية — مواد حافظة ومحلّيات ومستحلبات ومحسّنات",
  heroImage: "/sectors/food.jpg",
  icon: UtensilsCrossed,
  description: "نوفر مجموعة شاملة من المواد الأولية المعتمدة للاستخدام الغذائي، من المواد الحافظة والمحلّيات إلى الأحماض الغذائية والمستحلبات. جميع موادنا تلتزم بمعايير السلامة الغذائية الدولية وتخدم مصنّعي الإضافات والمكوّنات الغذائية.",
  highlights: [
    "مواد حافظة معتمدة غذائياً",
    "أحماض غذائية",
    "محلّيات ومواد تحلية",
    "مستحلبات ومثبّتات",
    "مواد رافعة للعجين",
  ],
  materials: [
    {
      group: "مواد حافظة ومضادات أكسدة",
      items: [
        "بنزوات الصوديوم — Sodium Benzoate",
        "سوربات البوتاسيوم — Potassium Sorbate",
        "EDTA ثنائي الصوديوم — EDTA Disodium",
      ],
    },
    {
      group: "الأحماض الغذائية",
      items: [
        "حمض الخل — Acetic Acid",
        "حمض الفوسفور 85% غذائي — Phosphoric Acid 85% Food Grade",
        "صوديوم أسيد بيروفوسفات — Sodium Acid Pyrophosphate",
      ],
    },
    {
      group: "المحلّيات والمواد المُحسِّنة",
      items: [
        "سكرين الصوديوم — Sodium Saccharin",
        "سوربيتول 70% — Sorbitol 70%",
        "غليسرين 99.7 — Glycerine 99.7",
        "زبدة وسط (زيت نواة النخيل المهدرج) — Hydrogenated Palm Kernel Oil",
        "بروبيلين غليكول — Propylene Glycol",
        "زيت برافين — Paraffin Oil",
      ],
    },
    {
      group: "المثبّتات والمستحلبات",
      items: [
        "كربوكسي ميتيل سيللوز (CMC) — Sodium CMC",
        "كلوريد الكالسيوم — Calcium Chloride",
        "بوراكس — Borax",
      ],
    },
    {
      group: "مواد رافعة وقلوية",
      items: [
        "كوستيك (هيدروكسيد الصوديوم) — Caustic Soda",
        "كربونات الصوديوم — Sodium Carbonate",
        "بيكربونات الصوديوم — Sodium Bicarbonate",
        "بيكربونات الأمونيوم — Ammonium Bicarbonate",
      ],
    },
    {
      group: "مواد أخرى",
      items: [
        "ماء أوكسجين — Hydrogen Peroxide",
        "حمض الآزوت — Nitric Acid",
      ],
    },
  ],
  applications: [
    { title: "صناعة المخبوزات", desc: "مواد رافعة ومثبّتات لإنتاج الخبز والمعجنات بجودة عالية وقوام مثالي" },
    { title: "صناعة المشروبات", desc: "أحماض غذائية ومواد حافظة لإنتاج المشروبات الغازية والعصائر" },
    { title: "صناعة الألبان والمنتجات الغذائية", desc: "مستحلبات ومثبّتات لإنتاج الجبن والمنتجات الألبانية المعالجة" },
    { title: "صناعة الحلويات", desc: "محلّيات ومواد تحسين لإنتاج الحلويات والشوكولاتة والمربّيات" },
  ],
  waPhone: "963965151001",
  waMessage: "مرحباً، أريد الاستفسار عن مواد قطاع الغذائية والمشروبات",
};

export default function FoodSector() {
  return <SectorPage config={config} />;
}
