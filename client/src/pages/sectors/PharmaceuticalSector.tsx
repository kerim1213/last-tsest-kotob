import SectorPage, { SectorConfig } from "./SectorPage";
import { Pill } from "lucide-react";

const config: SectorConfig = {
  slug: "pharmaceutical",
  title: "المستحضرات الصيدلانية",
  titleEn: "Pharmaceutical Products",
  subtitle: "مواد أولية متخصصة للصناعات الصيدلانية — سواغات دوائية وأحماض أمينية ومواد تعبئة وتغليف",
  heroImage: "/sectors/pharmaceutical.jpg",
  icon: Pill,
  description: "نوفر مجموعة متكاملة من المواد الأولية والسواغات الدوائية المتخصصة للصناعات الصيدلانية. موادنا تلتزم بمعايير الجودة الدوائية الدولية وتخدم مصنّعي الأدوية والمكملات الغذائية والمستحضرات الصيدلانية.",
  highlights: [
    "سواغات دوائية عالية النقاء",
    "مواد تحلية دوائية",
    "مواد تعبئة وتغليف دوائية",
    "مواد حافظة ومضادة للأكسدة دوائية",
    "مواد مساعدة للتصنيع الدوائي",
  ],
  materials: [
    {
      group: "السواغات الدوائية الأساسية",
      items: [
        "لاكتوز — Lactose",
        "نشا — Starch",
        "سيلولوز مكروكريستالي — Microcrystalline Cellulose (MCC)",
        "HPMC — Hydroxypropyl Methylcellulose",
        "CMC — Carboxymethyl Cellulose",
        "بودرة تلك — Talc Powder",
        "ثاني أكسيد السيليكون — Silicon Dioxide",
      ],
    },
    {
      group: "المواد المحلّية والمحسّنة",
      items: [
        "سكرين الصوديوم — Sodium Saccharin",
        "سوربيتول 70% — Sorbitol 70%",
        "غليسرين 99.7 — Glycerine 99.7",
        "بروبيلين غليكول — Propylene Glycol",
        "بولي إيثيلين غليكول (PEG) — Polyethylene Glycol",
      ],
    },
    {
      group: "المواد الحافظة والمضادة للأكسدة",
      items: [
        "بنزوات الصوديوم — Sodium Benzoate",
        "سوربات البوتاسيوم — Potassium Sorbate",
        "EDTA ثنائي الصوديوم — EDTA Disodium",
        "بارميتول — Parmetol",
      ],
    },
    {
      group: "مواد التعبئة والتغليف الدوائية",
      items: [
        "جيلاتين — Gelatin",
        "كبسولات جيلاتينية — Gelatin Capsules",
        "شمع كارنوبا — Carnauba Wax",
        "زيت برافين — Paraffin Oil",
      ],
    },
    {
      group: "مواد كيميائية دوائية أخرى",
      items: [
        "حمض البوريك — Boric Acid",
        "كلوريد الكالسيوم — Calcium Chloride",
        "حمض الفوسفور 85% غذائي — Phosphoric Acid 85% Food Grade",
        "ماء أوكسجين — Hydrogen Peroxide",
      ],
    },
  ],
  applications: [
    { title: "أقراص ومساحيق دوائية", desc: "سواغات ومواد رابطة لإنتاج الأقراص والكبسولات والمساحيق الدوائية بمعايير الجودة الدولية" },
    { title: "محاليل دوائية سائلة", desc: "مواد مذيبة ومحسّنة للطعم لإنتاج الشرابات والمحاليل الدوائية السائلة" },
    { title: "مراهم وكريمات دوائية", desc: "قواعد دوائية ومستحلبات لإنتاج المراهم والكريمات والجيلات الدوائية الموضعية" },
    { title: "مكملات غذائية", desc: "مواد أولية لإنتاج المكملات الغذائية والفيتامينات والمعادن بمعايير السلامة الغذائية" },
  ],
  waPhone: "963965151033",
  waMessage: "مرحباً، أريد الاستفسار عن مواد قطاع المستحضرات الصيدلانية",
};

export default function PharmaceuticalSector() {
  return <SectorPage config={config} />;
}
