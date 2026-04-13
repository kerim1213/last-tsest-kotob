import SectorPage, { SectorConfig } from "./SectorPage";
import { Flower2 } from "lucide-react";

const config: SectorConfig = {
  slug: "fragrances",
  title: "العطور والمركبات العطرية",
  titleEn: "Fragrances",
  subtitle: "مواد عطرية ومركبات متخصصة لصناعة العطور ومستحضرات التجميل والمنظفات المعطّرة",
  heroImage: "/sectors/fragrances.jpg",
  icon: Flower2,
  description: "نوفر تشكيلة متنوعة من المواد العطرية والمركبات المتخصصة لصناعة العطور ومستحضرات التجميل والمنظفات المعطّرة. تشمل موادنا الزيوت العطرية الطبيعية والمركبات العطرية الصناعية والمثبّتات، وجميعها مطابقة لمعايير الجودة الدولية.",
  highlights: [
    "زيوت عطرية طبيعية متنوعة",
    "مركبات عطرية صناعية عالية الجودة",
    "مثبّتات عطرية طويلة الأمد",
    "عطور جاهزة للمنظفات ومستحضرات التجميل",
    "تركيبات مخصصة حسب الطلب",
  ],
  materials: [],
  applications: [],
  waPhone: "963965151022",
  waMessage: "مرحباً، أريد الاستفسار عن العطور والمركبات العطرية",
};

export default function FragrancesSector() {
  return <SectorPage config={config} />;
}
