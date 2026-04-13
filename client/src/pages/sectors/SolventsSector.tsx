import SectorPage, { SectorConfig } from "./SectorPage";
import { FlaskConical } from "lucide-react";

const config: SectorConfig = {
  slug: "solvents",
  title: "المذيبات الصناعية",
  titleEn: "Industrial Solvents",
  subtitle: "مذيبات صناعية عالية النقاء لمختلف التطبيقات الكيميائية والصناعية",
  heroImage: "/sectors/solvents.jpg",
  icon: FlaskConical,
  description: "نوفر مجموعة واسعة من المذيبات الصناعية عالية النقاء المستخدمة في مختلف القطاعات الصناعية. تشمل تشكيلتنا المذيبات العضوية والكحولات والمذيبات البترولية والمذيبات المتخصصة، وجميعها تلبي معايير الجودة الصناعية الدولية.",
  highlights: [
    "مذيبات عضوية عالية النقاء",
    "كحولات صناعية بدرجات متعددة",
    "مذيبات بترولية متخصصة",
    "مذيبات آمنة وصديقة للبيئة",
    "توريد بكميات مفرق وجملة",
  ],
  materials: [],
  applications: [],
  waPhone: "963965151002",
  waMessage: "مرحباً، أريد الاستفسار عن المذيبات الصناعية",
};

export default function SolventsSector() {
  return <SectorPage config={config} />;
}
