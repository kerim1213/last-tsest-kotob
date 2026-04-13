import { useState } from "react";
import { trpc } from "@/lib/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Save, RotateCcw, ChevronDown, ChevronUp, FileText, Star, BarChart3, Phone, AlignLeft, Share2 } from "lucide-react";

// Section metadata for display
const SECTION_META: Record<string, {
  label: string;
  icon: React.ReactNode;
  fields: { key: string; label: string; hint?: string; multiline?: boolean }[];
}> = {
  hero: {
    label: "قسم الهيرو (الصفحة الرئيسية)",
    icon: <Star className="w-5 h-5" />,
    fields: [
      { key: "headline_line1", label: "العنوان — السطر الأول", hint: "مثال: موردك الموثوق" },
      { key: "headline_line2", label: "العنوان — السطر الثاني (بلون مميز)", hint: "مثال: للمواد الأولية — سيظهر بلون مميز تلقائياً" },
      { key: "subheadline", label: "النص الوصفي", hint: "الجملة التوضيحية تحت العنوان", multiline: true },
    ],
  },
  about: {
    label: "قسم من نحن (الصفحة الرئيسية)",
    icon: <FileText className="w-5 h-5" />,
    fields: [
      { key: "title", label: "العنوان الرئيسي", hint: "مثال: KOTOB GROUP" },
      { key: "subtitle", label: "العنوان الفرعي (بلون مميز)", hint: "مثال: للمواد الأولية الصناعية" },
      { key: "body", label: "نص الوصف", hint: "وصف الشركة", multiline: true },
    ],
  },
  stats: {
    label: "شريط الإحصائيات (الصفحة الرئيسية)",
    icon: <BarChart3 className="w-5 h-5" />,
    fields: [
      { key: "stat1_value", label: "الإحصاء 1 — الرقم", hint: "مثال: 2005" },
      { key: "stat1_label", label: "الإحصاء 1 — التسمية", hint: "مثال: سنة التأسيس" },
      { key: "stat2_value", label: "الإحصاء 2 — الرقم", hint: "مثال: +10" },
      { key: "stat2_label", label: "الإحصاء 2 — التسمية", hint: "مثال: أقسام متخصصة" },
      { key: "stat3_value", label: "الإحصاء 3 — الرقم", hint: "مثال: +500" },
      { key: "stat3_label", label: "الإحصاء 3 — التسمية", hint: "مثال: منتج متاح" },
      { key: "stat4_value", label: "الإحصاء 4 — الرقم", hint: "مثال: 20+" },
      { key: "stat4_label", label: "الإحصاء 4 — التسمية", hint: "مثال: سنة خبرة" },
    ],
  },
  contact: {
    label: "صفحة التواصل — العناوين",
    icon: <Phone className="w-5 h-5" />,
    fields: [
      { key: "hero_badge", label: "نص الشارة العلوية", hint: "مثال: تواصل معنا" },
      { key: "hero_title", label: "العنوان الرئيسي", hint: "مثال: نحن هنا لخدمتك" },
      { key: "hero_subtitle", label: "النص الوصفي", multiline: true },
      { key: "address_city", label: "المدينة", hint: "مثال: سوريا — دمشق" },
      { key: "address_detail", label: "تفاصيل العنوان", hint: "مثال: منطقة الصناعة — دوار البيطرة — برج الحرية" },
      { key: "maps_url", label: "رابط خرائط Google", hint: "مثال: https://maps.app.goo.gl/..." },
      { key: "email", label: "البريد الإلكتروني", hint: "مثال: info@kotob-group.com" },
      { key: "email_note", label: "ملاحظة البريد", hint: "مثال: للاستفسارات والمراسلات الرسمية" },
      { key: "whatsapp_cta_title", label: "عنوان بطاقة واتساب", hint: "مثال: تواصل معنا عبر واتساب" },
      { key: "whatsapp_cta_subtitle", label: "وصف بطاقة واتساب", hint: "مثال: للاستفسارات السريعة وطلبات عروض الأسعار" },
      { key: "whatsapp_cta_url", label: "رابط واتساب للبطاقة", hint: "مثال: https://wa.me/963965151032" },
    ],
  },
  contact_phones: {
    label: "صفحة التواصل — الأرقام الرئيسية",
    icon: <Phone className="w-5 h-5" />,
    fields: [
      { key: "phone1_label", label: "الرقم 1 — التسمية", hint: "مثال: الرقم الرئيسي" },
      { key: "phone1_number", label: "الرقم 1 — الرقم", hint: "مثال: +963 965 151 032" },
      { key: "phone1_href", label: "الرقم 1 — رابط الاتصال", hint: "مثال: tel:+963965151032" },
      { key: "phone1_whatsapp", label: "الرقم 1 — رابط واتساب", hint: "مثال: https://wa.me/963965151032" },
      { key: "phone2_label", label: "الرقم 2 — التسمية", hint: "مثال: الرقم الثانوي" },
      { key: "phone2_number", label: "الرقم 2 — الرقم", hint: "مثال: +963 965 151 022" },
      { key: "phone2_href", label: "الرقم 2 — رابط الاتصال", hint: "مثال: tel:+963965151022" },
      { key: "phone2_whatsapp", label: "الرقم 2 — رابط واتساب", hint: "مثال: https://wa.me/963965151022" },
      { key: "phone3_label", label: "الرقم 3 — التسمية", hint: "مثال: الهاتف الأرضي" },
      { key: "phone3_number", label: "الرقم 3 — الرقم", hint: "مثال: +963 11 543 0716" },
      { key: "phone3_href", label: "الرقم 3 — رابط الاتصال", hint: "مثال: tel:+963115430716" },
    ],
  },
  contact_sectors: {
    label: "صفحة التواصل — أرقام الأقسام",
    icon: <Phone className="w-5 h-5" />,
    fields: [
      { key: "sector1_name", label: "القسم 1 — الاسم", hint: "مثال: الإضافات الغذائية" },
      { key: "sector1_number", label: "القسم 1 — الرقم", hint: "مثال: +963 965 151 001" },
      { key: "sector1_phone", label: "القسم 1 — الرقم بدون +", hint: "مثال: 963965151001" },
      { key: "sector2_name", label: "القسم 2 — الاسم", hint: "مثال: المذيبات الصناعية" },
      { key: "sector2_number", label: "القسم 2 — الرقم", hint: "مثال: +963 965 151 002" },
      { key: "sector2_phone", label: "القسم 2 — الرقم بدون +", hint: "مثال: 963965151002" },
      { key: "sector3_name", label: "القسم 3 — الاسم", hint: "مثال: مواد التنظيف" },
      { key: "sector3_number", label: "القسم 3 — الرقم", hint: "مثال: +963 965 151 008" },
      { key: "sector3_phone", label: "القسم 3 — الرقم بدون +", hint: "مثال: 963965151008" },
      { key: "sector4_name", label: "القسم 4 — الاسم", hint: "مثال: خامات التجميل" },
      { key: "sector4_number", label: "القسم 4 — الرقم", hint: "مثال: +963 965 151 020" },
      { key: "sector4_phone", label: "القسم 4 — الرقم بدون +", hint: "مثال: 963965151020" },
      { key: "sector5_name", label: "القسم 5 — الاسم", hint: "مثال: العطور والمركبات العطرية" },
      { key: "sector5_number", label: "القسم 5 — الرقم", hint: "مثال: +963 965 151 022" },
      { key: "sector5_phone", label: "القسم 5 — الرقم بدون +", hint: "مثال: 963965151022" },
      { key: "sector6_name", label: "القسم 6 — الاسم", hint: "مثال: الأسمدة الزراعية / البيطرية" },
      { key: "sector6_number", label: "القسم 6 — الرقم", hint: "مثال: +963 965 151 029" },
      { key: "sector6_phone", label: "القسم 6 — الرقم بدون +", hint: "مثال: 963965151029" },
      { key: "sector7_name", label: "القسم 7 — الاسم", hint: "مثال: الصناعات النسيجية" },
      { key: "sector7_number", label: "القسم 7 — الرقم", hint: "مثال: +963 965 151 031" },
      { key: "sector7_phone", label: "القسم 7 — الرقم بدون +", hint: "مثال: 963965151031" },
      { key: "sector8_name", label: "القسم 8 — الاسم", hint: "مثال: مواد العناية بالبشرة (تجزئة)" },
      { key: "sector8_number", label: "القسم 8 — الرقم", hint: "مثال: +963 965 151 032" },
      { key: "sector8_phone", label: "القسم 8 — الرقم بدون +", hint: "مثال: 963965151032" },
      { key: "sector9_name", label: "القسم 9 — الاسم", hint: "مثال: المستحضرات الصيدلانية" },
      { key: "sector9_number", label: "القسم 9 — الرقم", hint: "مثال: +963 965 151 033" },
      { key: "sector9_phone", label: "القسم 9 — الرقم بدون +", hint: "مثال: 963965151033" },
      { key: "sector10_name", label: "القسم 10 — الاسم", hint: "مثال: الأصبغة والملونات" },
      { key: "sector10_number", label: "القسم 10 — الرقم", hint: "مثال: +963 965 151 044" },
      { key: "sector10_phone", label: "القسم 10 — الرقم بدون +", hint: "مثال: 963965151044" },
      { key: "sector11_name", label: "القسم 11 — الاسم", hint: "مثال: العبوات والتغليف" },
      { key: "sector11_number", label: "القسم 11 — الرقم", hint: "مثال: +963 965 151 045" },
      { key: "sector11_phone", label: "القسم 11 — الرقم بدون +", hint: "مثال: 963965151045" },
    ],
  },
  social: {
    label: "روابط التواصل الاجتماعي وواتساب",
    icon: <Share2 className="w-5 h-5" />,
    fields: [
      { key: "facebook_url", label: "رابط فيسبوك (الهيدر والتذييل)", hint: "مثال: https://www.facebook.com/kotob.cosmetic" },
      { key: "instagram_url", label: "رابط إنستغرام (الهيدر والتذييل)", hint: "مثال: https://www.instagram.com/kotobcosmetic" },
      { key: "whatsapp_float_url", label: "رابط زر واتساب العائم", hint: "مثال: https://wa.me/963965151032" },
      { key: "whatsapp_float_number", label: "رقم واتساب العائم (بدون +)", hint: "مثال: 963965151032" },
    ],
  },
  footer: {
    label: "التذييل (Footer)",
    icon: <AlignLeft className="w-5 h-5" />,
    fields: [
      { key: "description", label: "وصف الشركة", hint: "النص الظاهر تحت الشعار", multiline: true },
      { key: "address", label: "العنوان", hint: "مثال: دمشق - الصناعة - دوار البيطرة - برج الحرية" },
      { key: "phone", label: "رقم الهاتف", hint: "مثال: +963 965 151 032" },
      { key: "phone_href", label: "رابط الهاتف/واتساب", hint: "مثال: https://wa.me/963965151032" },
      { key: "facebook_url", label: "رابط فيسبوك", hint: "مثال: https://www.facebook.com/kotob.cosmetic" },
      { key: "instagram_url", label: "رابط إنستغرام", hint: "مثال: https://www.instagram.com/kotobcosmetic" },
      { key: "copyright", label: "نص حقوق النشر", hint: "مثال: KOTOB Store — جميع الحقوق محفوظة" },
    ],
  },
};

function SectionEditor({
  sectionKey,
  meta,
  initialData,
  defaults,
}: {
  sectionKey: string;
  meta: typeof SECTION_META[string];
  initialData: Record<string, string>;
  defaults: Record<string, string>;
}) {
  const [expanded, setExpanded] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>(initialData);
  const [isDirty, setIsDirty] = useState(false);

  const updateMutation = trpc.content.updateSection.useMutation({
    onSuccess: () => {
      toast.success(`تم تحديث ${meta.label} بنجاح`);
      setIsDirty(false);
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const handleChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const handleSave = () => {
    updateMutation.mutate({ section: sectionKey, data: formData });
  };

  const handleReset = () => {
    setFormData({ ...initialData, ...defaults });
    setIsDirty(true);
  };

  return (
    <div className="border border-white/10 rounded-xl overflow-hidden bg-white/5">
      {/* Header */}
      <button
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/5 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <span className="text-blue-400">{meta.icon}</span>
          <span className="font-semibold text-white text-base">{meta.label}</span>
          {isDirty && (
            <span className="text-xs bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full">
              تعديلات غير محفوظة
            </span>
          )}
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-white/50" />
        ) : (
          <ChevronDown className="w-4 h-4 text-white/50" />
        )}
      </button>

      {/* Fields */}
      {expanded && (
        <div className="px-5 pb-5 pt-2 border-t border-white/10">
          <div className="grid grid-cols-1 gap-4 mt-3">
            {meta.fields.map(field => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-white/80 mb-1">
                  {field.label}
                </label>
                {field.hint && (
                  <p className="text-xs text-white/40 mb-1">{field.hint}</p>
                )}
                {field.multiline ? (
                  <Textarea
                    value={formData[field.key] ?? ""}
                    onChange={e => handleChange(field.key, e.target.value)}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30 resize-none"
                    rows={3}
                    dir="rtl"
                  />
                ) : (
                  <Input
                    value={formData[field.key] ?? ""}
                    onChange={e => handleChange(field.key, e.target.value)}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                    dir="rtl"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-5 justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="border-white/20 text-white/70 hover:text-white bg-transparent"
            >
              <RotateCcw className="w-4 h-4 ml-2" />
              استعادة الافتراضي
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!isDirty || updateMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Save className="w-4 h-4 ml-2" />
              {updateMutation.isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminContentManager() {
  const { data: allContent, isLoading } = trpc.content.getAll.useQuery();
  const { data: defaults } = trpc.content.getDefaults.useQuery();

  return (
    <AdminLayout>
      <div className="p-6 max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-1">إدارة محتوى الموقع</h1>
          <p className="text-white/50 text-sm">
            عدّل النصوص الظاهرة في الموقع. التصميم والألوان لن تتأثر أبداً.
          </p>
        </div>

        {/* Notice */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-6 text-sm text-blue-300">
          <strong>ملاحظة:</strong> التصميم والألوان ثابتة — فقط غيّر النصوص. إذا تركت أي حقل فارغاً سيظهر النص الافتراضي.
        </div>

        {/* Sections */}
        {isLoading ? (
          <div className="text-white/50 text-center py-12">جاري التحميل...</div>
        ) : (
          <div className="flex flex-col gap-4">
            {Object.entries(SECTION_META).map(([key, meta]) => (
              <SectionEditor
                key={key}
                sectionKey={key}
                meta={meta}
                initialData={allContent?.[key] ?? {}}
                defaults={defaults?.[key] ?? {}}
              />
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
