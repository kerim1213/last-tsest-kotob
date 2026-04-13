import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Truck, CreditCard, Plus, Trash2, Eye, EyeOff, Upload, X, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// ─────────────────────────────────────────────
// Shipping Companies Section
// ─────────────────────────────────────────────
function ShippingSection() {
  const [newName, setNewName] = useState("");
  const utils = trpc.useUtils();

  const { data: companies = [], isLoading } = trpc.shippingCompanies.listAdmin.useQuery();

  const addMutation = trpc.shippingCompanies.add.useMutation({
    onSuccess: () => {
      toast.success("تمت إضافة شركة الشحن");
      setNewName("");
      utils.shippingCompanies.listAdmin.invalidate();
      utils.shippingCompanies.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.shippingCompanies.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف شركة الشحن");
      utils.shippingCompanies.listAdmin.invalidate();
      utils.shippingCompanies.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleMutation = trpc.shippingCompanies.toggle.useMutation({
    onSuccess: () => {
      utils.shippingCompanies.listAdmin.invalidate();
      utils.shippingCompanies.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) return;
    addMutation.mutate({ name });
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center">
          <Truck className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h2 className="text-white font-bold text-lg">شركات الشحن</h2>
          <p className="text-gray-500 text-sm">تظهر في صفحة إتمام الطلب</p>
        </div>
      </div>

      {/* Add new */}
      <div className="flex gap-2 mb-5">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="اسم شركة الشحن..."
          className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
          dir="rtl"
        />
        <Button
          onClick={handleAdd}
          disabled={addMutation.isPending || !newName.trim()}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          إضافة
        </Button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">جاري التحميل...</div>
      ) : companies.length === 0 ? (
        <div className="text-center py-8 text-gray-500">لا توجد شركات شحن بعد</div>
      ) : (
        <div className="space-y-2">
          {companies.map((company) => (
            <div
              key={company.id}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-colors ${
                company.isActive
                  ? "bg-gray-800 border-gray-700"
                  : "bg-gray-800/40 border-gray-700/40 opacity-60"
              }`}
            >
              <span className={`font-medium ${company.isActive ? "text-white" : "text-gray-500"}`}>
                {company.name}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleMutation.mutate({ id: company.id, isActive: company.isActive ? 0 : 1 })}
                  disabled={toggleMutation.isPending}
                  title={company.isActive ? "إخفاء" : "إظهار"}
                  className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                >
                  {company.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => {
                    if (confirm(`هل تريد حذف "${company.name}"؟`)) {
                      deleteMutation.mutate({ id: company.id });
                    }
                  }}
                  disabled={deleteMutation.isPending}
                  className="p-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Payment Companies Section
// ─────────────────────────────────────────────
function PaymentSection() {
  const [newName, setNewName] = useState("");
  const utils = trpc.useUtils();

  const { data: companies = [], isLoading } = trpc.paymentCompanies.listAdmin.useQuery();

  const addMutation = trpc.paymentCompanies.add.useMutation({
    onSuccess: () => {
      toast.success("تمت إضافة شركة التحويل");
      setNewName("");
      utils.paymentCompanies.listAdmin.invalidate();
      utils.paymentCompanies.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.paymentCompanies.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف شركة التحويل");
      utils.paymentCompanies.listAdmin.invalidate();
      utils.paymentCompanies.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleMutation = trpc.paymentCompanies.toggle.useMutation({
    onSuccess: () => {
      utils.paymentCompanies.listAdmin.invalidate();
      utils.paymentCompanies.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) return;
    addMutation.mutate({ name });
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-green-600/20 rounded-xl flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-green-400" />
        </div>
        <div>
          <h2 className="text-white font-bold text-lg">شركات التحويل</h2>
          <p className="text-gray-500 text-sm">تظهر في خيارات الدفع بالتحويل</p>
        </div>
      </div>

      {/* Add new */}
      <div className="flex gap-2 mb-5">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="اسم شركة التحويل..."
          className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
          dir="rtl"
        />
        <Button
          onClick={handleAdd}
          disabled={addMutation.isPending || !newName.trim()}
          className="bg-green-600 hover:bg-green-700 text-white gap-2 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          إضافة
        </Button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">جاري التحميل...</div>
      ) : companies.length === 0 ? (
        <div className="text-center py-8 text-gray-500">لا توجد شركات تحويل بعد</div>
      ) : (
        <div className="space-y-2">
          {companies.map((company) => (
            <div
              key={company.id}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-colors ${
                company.isActive
                  ? "bg-gray-800 border-gray-700"
                  : "bg-gray-800/40 border-gray-700/40 opacity-60"
              }`}
            >
              <span className={`font-medium ${company.isActive ? "text-white" : "text-gray-500"}`}>
                {company.name}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleMutation.mutate({ id: company.id, isActive: company.isActive ? 0 : 1 })}
                  disabled={toggleMutation.isPending}
                  title={company.isActive ? "إخفاء" : "إظهار"}
                  className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                >
                  {company.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => {
                    if (confirm(`هل تريد حذف "${company.name}"؟`)) {
                      deleteMutation.mutate({ id: company.id });
                    }
                  }}
                  disabled={deleteMutation.isPending}
                  className="p-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Sham Cash Barcode Section
// ─────────────────────────────────────────────
function ShamCashBarcodeSection() {
  const utils = trpc.useUtils();
  const [uploading, setUploading] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [codeSaved, setCodeSaved] = useState(false);

  const { data: currentUrl } = trpc.settings.get.useQuery({ key: "sham_cash_barcode_url" });
  const { data: currentCode } = trpc.settings.get.useQuery({ key: "sham_cash_code" });
  const { data: enabledData } = trpc.settings.get.useQuery({ key: "sham_cash_enabled" });
  const isEnabled = enabledData?.value !== "false"; // default: enabled
  const setSettingMutation = trpc.settings.set.useMutation({
    onSuccess: () => {
      toast.success("تم الحفظ بنجاح");
      utils.settings.get.invalidate({ key: "sham_cash_barcode_url" });
      utils.settings.get.invalidate({ key: "sham_cash_code" });
      utils.settings.get.invalidate({ key: "sham_cash_enabled" });
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleEnabled = () => {
    const newVal = isEnabled ? "false" : "true";
    setSettingMutation.mutate({ key: "sham_cash_enabled", value: newVal });
  };

  const handleSaveCode = () => {
    const code = codeInput.trim();
    if (!code) return;
    setSettingMutation.mutate({ key: "sham_cash_code", value: code }, {
      onSuccess: () => { setCodeInput(""); setCodeSaved(true); setTimeout(() => setCodeSaved(false), 2000); }
    });
  };

  const handleDeleteCode = () => {
    if (confirm("هل تريد حذف الكود الرقمي;")) {
      setSettingMutation.mutate({ key: "sham_cash_code", value: "" });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("يرجى اختيار ملف صورة");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم الصورة يجب أن يكون أقل من 5 ميغابايت");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("فشل رفع الصورة");
      const data = await response.json();
      const url = data.imageUrl || data.url;
      if (!url) throw new Error("لم يتم الحصول على رابط الصورة");
      await setSettingMutation.mutateAsync({ key: "sham_cash_barcode_url", value: url });
    } catch (err: any) {
      toast.error(err.message || "فشل رفع الصورة");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemove = () => {
    if (confirm("هل تريد حذف صورة الباركود؟")) {
      setSettingMutation.mutate({ key: "sham_cash_barcode_url", value: "" });
    }
  };

  const barcodeUrl = currentUrl?.value || "";
  const savedCode = currentCode?.value || "";

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600/20 rounded-xl flex items-center justify-center">
            <Image className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">بيانات شام كاش</h2>
            <p className="text-gray-500 text-sm">صورة الباركود والكود الرقمي يظهران للعميل عند اختيار شام كاش</p>
          </div>
        </div>
        {/* زر التفعيل/الإيقاف */}
        <button
          onClick={toggleEnabled}
          disabled={setSettingMutation.isPending}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
            isEnabled
              ? "bg-green-600/20 border-green-500 text-green-400 hover:bg-green-600/30"
              : "bg-red-600/20 border-red-500 text-red-400 hover:bg-red-600/30"
          }`}
        >
          <span className="text-base">{isEnabled ? "✅" : "⛔"}</span>
          <span>{isEnabled ? "مفعّل" : "معطّل"}</span>
        </button>
      </div>
      {!isEnabled && (
        <div className="mb-4 bg-red-900/20 border border-red-800 rounded-xl px-4 py-3 text-red-400 text-sm font-medium">
          ⛔ شام كاش معطل حالياً — لن يظهر الزر للعملاء في صفحة الدفع
        </div>
      )}

      {/* الكود الرقمي */}
      <div className="mb-6">
        <p className="text-gray-400 text-sm font-medium mb-2">الكود الرقمي (اختياري)</p>
        {savedCode ? (
          <div className="flex items-center gap-3 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3">
            <span className="font-mono text-purple-300 font-bold tracking-wider flex-1 select-all">{savedCode}</span>
            <button
              onClick={handleDeleteCode}
              className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors"
              title="حذف الكود"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Input
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSaveCode()}
              placeholder="أدخل الكود الرقمي..."
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 font-mono"
              dir="ltr"
            />
            <Button
              onClick={handleSaveCode}
              disabled={setSettingMutation.isPending || !codeInput.trim()}
              className="bg-purple-600 hover:bg-purple-700 text-white flex-shrink-0"
            >
              {codeSaved ? "✓" : "حفظ"}
            </Button>
          </div>
        )}
      </div>

      {barcodeUrl ? (
        <div className="space-y-4">
          <div className="relative inline-block">
            <img
              src={barcodeUrl}
              alt="باركود شام كاش"
              className="max-w-xs w-full rounded-xl border border-gray-700 bg-white p-2"
            />
            <button
              onClick={handleRemove}
              className="absolute top-2 left-2 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 transition-colors"
              title="حذف الباركود"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <label className="cursor-pointer">
            <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
            <div className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm font-medium">
              <Upload className="w-4 h-4" />
              تغيير الصورة
            </div>
          </label>
        </div>
      ) : (
        <label className="cursor-pointer block">
          <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
          <div className="border-2 border-dashed border-gray-700 hover:border-purple-500 rounded-xl p-10 text-center transition-colors">
            {uploading ? (
              <div className="space-y-3">
                <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-gray-400 text-sm">جاري الرفع...</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-14 h-14 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto">
                  <Upload className="w-7 h-7 text-purple-400" />
                </div>
                <p className="text-white font-medium">ارفع صورة الباركود</p>
                <p className="text-gray-500 text-sm">PNG, JPG حتى 5 ميغابايت</p>
              </div>
            )}
          </div>
        </label>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────
export default function AdminShippingSettings() {
  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto" dir="rtl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">إعدادات الشحن والدفع</h1>
          <p className="text-gray-400 mt-1">إدارة شركات الشحن والتحويل وباركود شام كاش</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ShippingSection />
          <PaymentSection />
        </div>

        <div className="mt-6">
          <ShamCashBarcodeSection />
        </div>
      </div>
    </AdminLayout>
  );
}
