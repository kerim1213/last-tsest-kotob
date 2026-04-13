import SectorPage, { SectorConfig } from "./SectorPage";
import { Sparkles } from "lucide-react";

const config: SectorConfig = {
  slug: "skincare",
  title: "مواد المستحضرات التجميلية",
  titleEn: "Skincare Materials",
  subtitle: "مواد أولية متخصصة لصناعة مستحضرات العناية بالبشرة والشعر — قواعد ومستحلبات وزيوت ومواد فعّالة",
  heroImage: "/sectors/cosmetics.jpg",
  icon: Sparkles,
  description: "نوفر مجموعة شاملة من المواد الأولية المتخصصة لصناعة مستحضرات العناية بالبشرة والشعر والجسم. موادنا تشمل القواعد الكريمية والمستحلبات والزيوت والمواد الفعّالة والمواد الحافظة، وكلها مطابقة للمعايير الدولية لصناعة التجميل.",
  highlights: [
    "فعّالات سطحية لطيفة للعناية الشخصية",
    "قواعد كريمية ومستحلبات عالية الجودة",
    "زيوت ومرطبات طبيعية وصناعية",
    "مواد مثخّنة ومثبّتة",
    "مواد حافظة آمنة",
  ],
  materials: [
    {
      group: "الفعّالات السطحية اللطيفة",
      items: [
        "تكسابون — Texapon (SLES)",
        "كمبالن — Comperlan (CDEA)",
        "بيتائي — Betaine",
        "فات الكحول — Fatty Alcohol",
        "نونيل فينول (إملجي) — Nonyl Phenol",
      ],
    },
    {
      group: "المرطبات والزيوت",
      items: [
        "غليسرين 99.7 — Glycerine 99.7",
        "بروبيلين غليكول — Propylene Glycol",
        "بولي إيثيلين غليكول (PEG) — Polyethylene Glycol",
        "زيت برافين — Paraffin Oil",
        "زبدة وسط (زيت نواة النخيل المهدرج) — Hydrogenated Palm Kernel Oil",
        "لانولين — Lanolin",
      ],
    },
    {
      group: "المثخّنات والمستحلبات",
      items: [
        "تيلوز (HPMC) — Tylose / HPMC",
        "CMC — Carboxymethyl Cellulose",
        "كاربومر — Carbomer",
        "سيتيل الكحول — Cetyl Alcohol",
        "ستيارات الغليكول — Glycol Stearate",
      ],
    },
    {
      group: "المواد الحافظة والمعقّمة",
      items: [
        "بارميتول — Parmetol",
        "بنزوات الصوديوم — Sodium Benzoate",
        "سوربات البوتاسيوم — Potassium Sorbate",
        "فورمالدهيد (فورمول) — Formaldehyde",
        "بول كوارت 7 — Polyquaternium 7",
      ],
    },
    {
      group: "مواد أخرى",
      items: [
        "سكرين الصوديوم — Sodium Saccharin",
        "EDTA ثنائي الصوديوم — EDTA Disodium",
        "إيزوبروبيل الكحول — Isopropyl Alcohol",
        "مقصب (مبيّض بصري) — Optical Brightener",
      ],
    },
  ],
  applications: [
    { title: "كريمات العناية بالبشرة", desc: "مواد أولية لإنتاج كريمات الترطيب والتبييض ومكافحة الشيخوخة بجودة عالية" },
    { title: "منتجات الشعر", desc: "مكونات للشامبو والبلسم وكريمات الشعر ومنتجات التصفيف بأداء متميز" },
    { title: "مستحضرات الجسم", desc: "مواد لإنتاج لوشن الجسم وزيوت التدليك وكريمات اليدين والأقدام" },
    { title: "منتجات العناية الشخصية", desc: "مكونات لمزيلات العرق والصابون السائل وغسولات الجسم والوجه" },
  ],
  waPhone: "963965151020",
  waPhone2: "963965151032",
  waPhone2Label: "قسم التجزئة",
  waMessage: "مرحباً، أريد الاستفسار عن مواد قطاع العناية بالبشرة",
};

export default function SkincareSetor() {
  return <SectorPage config={config} />;
}
