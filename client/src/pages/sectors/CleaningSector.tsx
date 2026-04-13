import SectorPage, { SectorConfig } from "./SectorPage";
import { Droplets } from "lucide-react";

const config: SectorConfig = {
  slug: "cleaning",
  title: "مواد التنظيف",
  titleEn: "Cleaning Products",
  subtitle: "مواد أولية متكاملة لصناعة المنظفات — فعّالات سطحية وأحماض ومواد قلوية ومواد حافظة",
  heroImage: "/sectors/cleaning.jpg",
  icon: Droplets,
  description: "نوفر مجموعة شاملة من المواد الأولية لصناعة المنظفات والمطهّرات، من الفعّالات السطحية والأحماض إلى المواد القلوية والمواد الحافظة. موادنا تخدم مصنّعي منظفات الغسيل والجلي والمطهّرات والمنظفات الصناعية.",
  highlights: [
    "فعّالات سطحية متنوعة",
    "مواد قلوية وحمضية",
    "مواد مثخّنة ومستحلبة",
    "مواد حافظة ومعقّمة",
    "مواد مبيّضة ومطهّرة",
  ],
  materials: [
    {
      group: "الفعّالات السطحية",
      items: [
        "حمض السيفونيك (زفتة) — Sulfonic Acid",
        "تكسابون — Texapon (SLES)",
        "كمبالن — Comperlan (CDEA)",
        "بيتائي — Betaine",
        "نونيل فينول (إملجي) — Nonyl Phenol",
        "فات الكحول — Fatty Alcohol",
      ],
    },
    {
      group: "المواد القلوية والحمضية",
      items: [
        "هيدروكسيد الصوديوم (كوستيك) — Sodium Hydroxide",
        "حمض كلور الماء — Hydrochloric Acid",
        "هيبوكلوريد الكالسيوم — Calcium Hypochlorite",
        "هيبوكلوريد الصوديوم — Sodium Hypochlorite",
      ],
    },
    {
      group: "المثخّنات والمستحلبات",
      items: [
        "تيلوز (تركيز عالٍ) — Tylose / HPMC",
        "غليسرين — Glycerine",
        "CMC — Carboxymethyl Cellulose",
        "سيليكات الصوديوم — Sodium Silicate",
        "كربونات الصوديوم — Sodium Carbonate",
        "سلفات الصوديوم — Sodium Sulfate",
      ],
    },
    {
      group: "المواد الحافظة والمعقّمة",
      items: [
        "فورمالدهيد (فورمول) — Formaldehyde",
        "بارميتول — Parmetol",
        "بول كوارت 7 (بلسم جامد) — Polyquaternium 7",
        "ببوات الصوديوم — Sodium Perborate",
        "مقصب — Optical Brightener",
      ],
    },
    {
      group: "مواد أخرى",
      items: [
        "إيزوبروبيل الكحول — Isopropyl Alcohol",
      ],
    },
  ],
  applications: [
    { title: "منظفات الغسيل", desc: "مواد أولية لإنتاج مسحوق ومسائل الغسيل بقدرة تنظيف عالية ورغوة مثالية" },
    { title: "منظفات الأسطح والأرضيات", desc: "فعّالات سطحية ومواد قلوية لإنتاج منظفات الأسطح والأرضيات المنزلية والصناعية" },
    { title: "المطهّرات والمعقّمات", desc: "مواد مبيّضة ومعقّمة لإنتاج المطهّرات المنزلية والصناعية والطبية" },
    { title: "منظفات الصحون والمطابخ", desc: "فعّالات سطحية لطيفة وفعّالة لإنتاج سائل الجلي ومنظفات المطبخ" },
  ],
  waPhone: "963965151008",
  waMessage: "مرحباً، أريد الاستفسار عن مواد قطاع مواد التنظيف",
};

export default function CleaningSector() {
  return <SectorPage config={config} />;
}
