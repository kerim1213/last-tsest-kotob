import SectorPage, { SectorConfig } from "./SectorPage";
import { Scissors } from "lucide-react";

const config: SectorConfig = {
  slug: "textile",
  title: "الصناعات النسيجية",
  titleEn: "Textile Industries",
  subtitle: "مواد أولية متخصصة للصناعات النسيجية — أحماض ومواد تبييض ومعالجة الأقمشة",
  heroImage: "/sectors/textile.jpg",
  icon: Scissors,
  description: "نوفر مجموعة متكاملة من المواد الأولية المتخصصة لصناعة المنسوجات والأقمشة، من مواد التبييض والتنظيف إلى الأحماض الصناعية ومطرّيات الأقمشة. موادنا تلبي احتياجات مصانع الغزل والنسيج والصباغة والتجهيز.",
  highlights: [
    "مواد تبييض عالية الكفاءة",
    "أحماض صناعية متخصصة",
    "مواد معالجة وتثبيت",
    "مطرّيات أقمشة كاتيونية عالية الجودة",
    "مواد اختزال للصباغة",
  ],
  materials: [
    {
      group: "مواد التبييض والأكسدة",
      items: [
        "ماء أوكسجين — Hydrogen Peroxide",
        "هيبوكلوريد الصوديوم — Sodium Hypochlorite",
        "هيبوكلوريد الكالسيوم — Calcium Hypochlorite",
      ],
    },
    {
      group: "الأحماض الصناعية",
      items: [
        "حمض الخل — Acetic Acid",
        "حمض الفورميك (النمل) — Formic Acid",
        "حمض الكبريت — Sulfuric Acid",
        "حمض كلور الماء — Hydrochloric Acid",
        "حمض سلفونيك — Sulfonic Acid",
      ],
    },
    {
      group: "مواد القلوية والمعالجة",
      items: [
        "هيدروكسيد الصوديوم — Sodium Hydroxide",
        "كربونات الصوديوم — Sodium Carbonate",
        "سلفات الصوديوم — Sodium Sulfate",
        "ميتا بيسلفيت الصوديوم — Sodium Metabisulfite",
      ],
    },
    {
      group: "مواد الصباغة والتثبيت",
      items: [
        "هيدروسلفيت الصوديوم — Sodium Hydrosulfite",
        "EDTA — EDTA",
        "مطرّي أقمشة كاتيوني — Cationic Fabric Softener",
      ],
    },
  ],
  applications: [
    { title: "تبييض الأقمشة", desc: "مواد تبييض فعّالة لإزالة الشوائب وتحقيق بياض ناصع للأقمشة القطنية والصناعية" },
    { title: "صباغة المنسوجات", desc: "أحماض ومواد مساعدة لتثبيت الأصبغة على الأقمشة بألوان ثابتة ومقاومة للغسيل" },
    { title: "تجهيز الأقمشة", desc: "مواد لمعالجة الأقمشة وتحسين ملمسها ومقاومتها للتجعّد والانكماش" },
    { title: "غزل الخيوط", desc: "مواد مساعدة في عمليات الغزل والنسيج لتحسين جودة الخيوط وسهولة المعالجة" },
  ],
  waPhone: "963965151031",
  waMessage: "مرحباً، أريد الاستفسار عن مواد قطاع الصناعات النسيجية",
};

export default function TextileSector() {
  return <SectorPage config={config} />;
}
