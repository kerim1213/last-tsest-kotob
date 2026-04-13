import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { Lock, X, Loader2, CheckCircle, User, Building2, Phone, MapPin, Briefcase, FileText } from "lucide-react";

interface PriceActivationModalProps {
  onClose: () => void;
}

const SYRIAN_GOVERNORATES = [
  "دمشق", "ريف دمشق", "حلب", "حمص", "حماة", "اللاذقية", "طرطوس",
  "إدلب", "دير الزور", "الرقة", "الحسكة", "درعا", "السويداء", "القنيطرة"
];

function validateSyrianPhone(phone: string): boolean {
  // Accepts: +963XXXXXXXXX (12 digits after +963) or 09XXXXXXXX (10 digits)
  const intl = /^\+963[0-9]{9}$/;
  const local = /^09[0-9]{8}$/;
  return intl.test(phone.trim()) || local.test(phone.trim());
}

export default function PriceActivationModal({ onClose }: PriceActivationModalProps) {
  const { user } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [form, setForm] = useState({
    fullName: user?.name || "",
    companyName: "",
    phone: "",
    city: "",
    businessType: "",
    notes: "",
  });

  const submitMutation = trpc.priceAccess.submitRequest.useMutation({
    onSuccess: () => {
      setSubmitted(true);
    },
    onError: (e) => toast.error(e.message || "حدث خطأ، حاول مرة أخرى"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.companyName.trim() || !form.phone.trim() || !form.city) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    if (!validateSyrianPhone(form.phone)) {
      setPhoneError("صيغة غير صحيحة — أدخل مثل: +963968089148 أو 09XXXXXXXX");
      return;
    }
    setPhoneError("");
    submitMutation.mutate({
      fullName: form.fullName.trim(),
      companyName: form.companyName.trim(),
      phone: form.phone.trim(),
      city: form.city.trim() || undefined,
      businessType: form.businessType.trim() || undefined,
      notes: form.notes.trim() || undefined,
      userId: user?.id ?? null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-5 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-white font-bold text-lg">طلب تفعيل الأسعار</h2>
                <p className="text-orange-100 text-xs mt-0.5">أرسل معلوماتك للحصول على الموافقة</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {submitted ? (
          /* Success state */
          <div className="p-8 text-center flex-1 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-gray-900 font-bold text-lg mb-2">تم إرسال طلبك بنجاح!</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              سيتم مراجعة طلبك من قِبل الإدارة وإخطارك بالموافقة في أقرب وقت ممكن.
            </p>
            <button
              onClick={onClose}
              className="mt-6 px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors"
            >
              حسناً
            </button>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
            <div className="p-5 space-y-4">
              {/* Full name */}
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1.5">
                  <User className="w-3.5 h-3.5 inline ml-1" />
                  الاسم الكامل <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="أدخل اسمك الكامل"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 text-sm transition-colors"
                  required
                />
              </div>

              {/* Company name */}
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1.5">
                  <Building2 className="w-3.5 h-3.5 inline ml-1" />
                  اسم الشركة / المحل <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="اسم شركتك أو محلك التجاري"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 text-sm transition-colors"
                  required
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1.5">
                  <Phone className="w-3.5 h-3.5 inline ml-1" />
                  رقم الهاتف <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => { setForm({ ...form, phone: e.target.value }); setPhoneError(""); }}
                  placeholder="+963968089148"
                  dir="ltr"
                  className={`w-full border rounded-xl px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 text-sm transition-colors text-left ${
                    phoneError ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-orange-400 focus:ring-orange-100"
                  }`}
                  required
                />
                {phoneError && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠</span> {phoneError}
                  </p>
                )}
              </div>

              {/* City + Business type */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1.5">
                    <MapPin className="w-3.5 h-3.5 inline ml-1" />
                    المحافظة <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 text-sm transition-colors bg-white"
                    required
                  >
                    <option value="">اختر المحافظة...</option>
                    {SYRIAN_GOVERNORATES.map(gov => (
                      <option key={gov} value={gov}>{gov}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1.5">
                    <Briefcase className="w-3.5 h-3.5 inline ml-1" />
                    مجال العمل
                  </label>
                  <input
                    type="text"
                    value={form.businessType}
                    onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                    placeholder="مصنع منتجات تجميل..."
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 text-sm transition-colors"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1.5">
                  <FileText className="w-3.5 h-3.5 inline ml-1" />
                  ملاحظات إضافية
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="أي معلومات إضافية تريد إضافتها..."
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 text-sm transition-colors resize-none"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="p-5 pt-0 flex-shrink-0">
              <button
                type="submit"
                disabled={submitMutation.isPending}
                className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-200"
              >
                {submitMutation.isPending ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> جاري الإرسال...</>
                ) : (
                  <><Lock className="w-5 h-5" /> إرسال الطلب</>
                )}
              </button>
              <p className="text-gray-400 text-xs text-center mt-3">
                سيتم مراجعة طلبك خلال 24-48 ساعة
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
