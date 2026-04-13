import SectorPage, { SectorConfig } from "./SectorPage";
import { Leaf } from "lucide-react";

const config: SectorConfig = {
  slug: "fertilizers",
  title: "الأسمدة الزراعية",
  titleEn: "Agricultural Fertilizers",
  subtitle: "مواد أولية متكاملة لصناعة الأسمدة الزراعية — سلفات معادن وأحماض ومواد معدنية متخصصة",
  heroImage: "/sectors/agricultural.jpg",
  icon: Leaf,
  description: "نوفر مجموعة متكاملة من المواد الأولية لصناعة الأسمدة الزراعية، من سلفات المعادن الأساسية إلى الأحماض الفوسفورية والمواد المعدنية المتخصصة. موادنا تلبي متطلبات مصنّعي الأسمدة الذين يسعون لإنتاج أسمدة عالية الكفاءة تدعم الإنتاجية الزراعية.",
  highlights: [
    "سلفات معادن بدرجات نقاء عالية",
    "أحماض فوسفورية بدرجتين: غذائية وصناعية",
    "مواد معدنية متخصصة لتحسين خصائص التربة",
    "مواد متوافقة مع معايير الجودة الزراعية",
    "توريد بكميات صغيرة وكبيرة حسب الحاجة",
  ],
  materials: [
    {
      group: "سلفات المعادن",
      items: [
        "سلفات الحديد 20% — Ferrous Sulfate 20%",
        "سلفات الحديد 30% — Ferrous Sulfate 30%",
        "سلفات الزنك — Zinc Sulfate",
        "سلفات المنغنيز — Manganese Sulfate",
        "سلفات المغنيسيوم — Magnesium Sulfate",
        "سلفات البوتاس — Potassium Sulfate",
        "سلفات النحاس — Copper Sulfate",
        "سلفات الأمونيوم — Ammonium Sulfate",
      ],
    },
    {
      group: "الأحماض والمواد الكيميائية",
      items: [
        "حمض البوريك — Boric Acid",
        "حمض الفوسفور 85% غذائي — Phosphoric Acid 85% Food Grade",
        "حمض الفوسفور صناعي — Phosphoric Acid Industrial",
        "هيدروكسيد البوتاسيوم — Potassium Hydroxide",
        "نترات البوتاسيوم — Potassium Nitrate",
        "كلوريد البوتاسيوم — Potassium Chloride",
      ],
    },
    {
      group: "المواد المعدنية والمضافة",
      items: [
        "بودرة تلك — Talc Powder",
        "أوكسيد السيليكون — Silicon Dioxide",
        "كلوريد الكالسيوم — Calcium Chloride",
        "كربونات الكالسيوم — Calcium Carbonate",
        "ميكرونترينت — Micronutrient Mix",
      ],
    },
  ],
  applications: [
    { title: "أسمدة المعادن الدقيقة", desc: "إنتاج أسمدة غنية بالحديد والزنك والمنغنيز لمعالجة نقص المعادن في التربة" },
    { title: "أسمدة الفوسفور والبوتاسيوم", desc: "تصنيع أسمدة فوسفورية وبوتاسية عالية الكفاءة لتعزيز نمو الجذور وتطوير المحاصيل" },
    { title: "محسّنات التربة", desc: "مواد لتحسين خصائص التربة وتعديل درجة حموضتها لزيادة الإنتاجية الزراعية" },
    { title: "الري بالتنقيط", desc: "مواد قابلة للذوبان في الماء مناسبة لأنظمة التسميد عبر الري بالتنقيط" },
  ],
  waPhone: "963965151029",
  waMessage: "مرحباً، أريد الاستفسار عن مواد قطاع الأسمدة الزراعية",
};

export default function AgriculturalSector() {
  return <SectorPage config={config} />;
}
