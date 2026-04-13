import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { ShoppingBag, User, Phone, MapPin, FileText, CheckCircle, MessageCircle, ArrowRight, Download, Truck, CreditCard, Package, Copy } from "lucide-react";
import { generateInvoicePDF } from "@/lib/generateInvoicePDF";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

// المحافظات السورية
const SYRIAN_GOVERNORATES = [
  "دمشق", "ريف دمشق", "حلب", "حمص", "حماة", "اللاذقية", "طرطوس",
  "إدلب", "دير الزور", "الرقة", "الحسكة", "درعا", "السويداء", "القنيطرة"
];

const PICKUP_OPTION = "استلام من مقر المجموعة";
const CASH_ON_DELIVERY = "دفع نقداً عند الاستلام";
const SHAM_CASH = "شام كاش";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const [, navigate] = useLocation();
  const { user } = useAuth();

  // جلب شركات الشحن والتحويل من قاعدة البيانات
  const { data: shippingCompaniesData = [] } = trpc.shippingCompanies.list.useQuery();
  const { data: paymentCompaniesData = [] } = trpc.paymentCompanies.list.useQuery();
  const { data: shamCashBarcodeData } = trpc.settings.get.useQuery({ key: "sham_cash_barcode_url" });
  const shamCashBarcodeUrl = shamCashBarcodeData?.value || "";
  const { data: shamCashCodeData } = trpc.settings.get.useQuery({ key: "sham_cash_code" });
  const shamCashCode = shamCashCodeData?.value || "";
  const { data: shamCashEnabledData } = trpc.settings.get.useQuery({ key: "sham_cash_enabled" });
  const shamCashEnabled = shamCashEnabledData?.value !== "false"; // default: enabled
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    governorate: "",
    address: "",
    shippingCompany: "",
    paymentMethod: "",
    orderType: "retail" as "retail" | "wholesale",
    notes: "",
  });
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // التحقق من رقم الهاتف السوري: 9 أرقام تبدأ بـ 9 بدون صفر
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // إذا بدأ بـ +963 أو 00963 نحذف اللاحقة الدولية فقط
    let val = raw.replace(/^\+963/, "").replace(/^00963/, "");
    // نحذف أي رمز غير رقمي
    val = val.replace(/[^0-9]/g, "");
    // إذا بدأ بصفر نحذفه ونبين تحذير
    if (val.startsWith("0")) {
      setPhoneError("اكتب الرقم بدون صفر ويبدأ بـ 9 — مثال: 9XXXXXXXX");
      val = val.replace(/^0+/, "");
    } else {
      setPhoneError(null);
    }
    // حد أقصى 9 أرقام
    val = val.slice(0, 9);
    setForm({ ...form, phone: val });
  };

  // الرقم الكامل للإرسال
  const fullPhone = form.phone ? "+963" + form.phone : "";
  const [submitted, setSubmitted] = useState<{ orderId: number; orderNumber: string; whatsappLink: string; orderData?: any } | null>(null);
  const [downloadingPDF, setDownloadingPDF] = useState(false);

  const createOrder = trpc.orders.create.useMutation({
    onSuccess: (data) => {
      setSubmitted({
        ...data,
        orderData: {
          orderNumber: data.orderNumber,
          customerName: form.customerName.trim(),
          phone: fullPhone,
          governorate: form.governorate,
          address: form.address.trim(),
          shippingCompany: form.shippingCompany,
          paymentMethod: form.paymentMethod,
          orderType: form.orderType,
          notes: form.notes.trim() || null,
          total: total.toFixed(2),
          status: 'pending',
          createdAt: new Date(),
          items: items.map((item) => ({
            productName: item.name,
            quantity: item.quantity,
            price: item.price.toFixed(2),
            subtotal: (item.price * item.quantity).toFixed(2),
            purchaseType: item.purchaseType ?? 'retail',
            unitsPerCase: item.unitsPerCase ?? null,
            unitType: item.unitType ?? null,
          })),
        }
      });
      clearCart();
    },
    onError: (err) => {
      toast.error("حدث خطأ أثناء إرسال الطلب", { description: err.message });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const addressRequired = form.shippingCompany !== PICKUP_OPTION;
    if (!form.customerName.trim() || !form.phone.trim() || (addressRequired && !form.address.trim())) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    // تحقق من صحة رقم الهاتف
    if (form.phone.length !== 9 || !form.phone.startsWith("9")) {
      toast.error("رقم الهاتف غير صحيح", { description: "يجب أن يكون الرقم 9 أرقام ويبدأ بـ 9 بدون صفر — مثال: 965151032" });
      return;
    }
    if (items.length === 0) {
      toast.error("السلة فارغة");
      return;
    }

    if (!form.shippingCompany) {
      toast.error("يرجى اختيار طريقة الشحن أو الاستلام");
      return;
    }
    if (!form.paymentMethod) {
      toast.error("يرجى اختيار طريقة الدفع");
      return;
    }
    // المحافظة مطلوبة فقط عند الشحن (ليس عند الاستلام من المقر)
    if (form.shippingCompany !== PICKUP_OPTION && !form.governorate) {
      toast.error("يرجى اختيار المحافظة");
      return;
    }

    createOrder.mutate({
      customerName: form.customerName.trim(),
      phone: fullPhone,
      address: form.address.trim(),
      governorate: form.governorate,
      shippingCompany: form.shippingCompany,
      paymentMethod: form.paymentMethod,
      orderType: form.orderType,
      notes: form.notes.trim() || undefined,
      items: items.map((item) => ({
        productId: item.id,
        productName: item.name,
        quantity: item.quantity,
        price: item.price.toFixed(2),
        subtotal: (item.price * item.quantity).toFixed(2),
        orderType: item.purchaseType ?? 'retail',
      })),
      total: total.toFixed(2),
      origin: window.location.origin, // Pass origin for full invoice URL
    });
  };

  // Success screen
  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-foreground mb-2">تم استلام طلبك!</h1>
            <p className="text-muted-foreground">رقم الطلب: <span className="font-bold text-primary">{submitted.orderNumber}</span></p>
          </div>
          {/* ملاحظة التحويل */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-right">
            <p className="text-amber-800 font-bold text-sm mb-1">💳 معلومات الدفع</p>
            <p className="text-amber-700 text-sm">سنزودك باسم المستلم للتحويل عبر واتساب قريباً.</p>
          </div>
          <div className="bg-muted/50 rounded-2xl p-5 border border-border space-y-3">
            <p className="text-sm text-muted-foreground">
              سيتم التواصل معك قريباً لتأكيد الطلب. يمكنك إرسال الفاتورة مباشرة عبر واتساب:
            </p>
            <a
              href={submitted.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-xl transition-colors w-full"
            >
              <MessageCircle className="w-5 h-5" />
              إرسال الفاتورة عبر واتساب
            </a>
            <button
              onClick={async () => {
                if (!submitted.orderData) return;
                setDownloadingPDF(true);
                try {
                  await generateInvoicePDF(submitted.orderData);
                } catch (e) {
                  toast.error('فشل تحميل الفاتورة');
                } finally {
                  setDownloadingPDF(false);
                }
              }}
              disabled={downloadingPDF}
              className="flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary font-semibold py-2.5 px-6 rounded-xl transition-colors w-full text-sm border border-primary/20 disabled:opacity-50"
            >
              {downloadingPDF ? <div className="w-4 h-4 border-2 border-primary/50 border-t-primary rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
              {downloadingPDF ? 'جاري التحميل...' : 'تحميل الفاتورة PDF'}
            </button>
          </div>
          <Button
            onClick={() => navigate("/shop")}
            variant="outline"
            className="w-full gap-2"
          >
            <ArrowRight className="w-4 h-4" />
            العودة للمتجر
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
        <div className="text-center space-y-4">
          <ShoppingBag className="w-16 h-16 text-muted-foreground/30 mx-auto" />
          <p className="text-muted-foreground font-medium text-lg">السلة فارغة</p>
          <Button onClick={() => navigate("/")} className="gap-2">
            <ArrowRight className="w-4 h-4" />
            تصفح المنتجات
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4" dir="rtl">
      <div className="container mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <button onClick={() => navigate("/shop")} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm mb-4">
            <ArrowRight className="w-4 h-4" />
            العودة للمتجر
          </button>
          <h1 className="text-3xl font-black text-foreground">إتمام الطلب</h1>
        </div>

        {/* Login Banner - اختياري الآن */}
        {!user && (
          <div className="mb-6 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-2xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-blue-800 dark:text-blue-300 text-sm">هل عندك حساب سابقاً؟</p>
              <p className="text-blue-600 dark:text-blue-400 text-xs mt-0.5">سجّل دخولك لمتابعة جميع طلباتك السابقة — أو أكمل طلبك مباشرة بدون تسجيل</p>
            </div>
            <a
              href={getLoginUrl("/checkout")}
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition-colors flex-shrink-0"
            >
              دخول
            </a>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-card rounded-2xl border border-border p-6 space-y-5">
                <h2 className="font-bold text-lg text-foreground flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" />
                  معلومات العميل
                </h2>

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-semibold">الاسم الكامل *</Label>
                  <Input
                    id="name"
                    placeholder="أدخل اسمك الكامل"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="rounded-xl h-11"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-semibold flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    رقم الهاتف *
                  </Label>
                  <div className="flex items-center gap-0 rounded-xl h-11 border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-0">
                    <span className="px-3 text-sm font-bold text-muted-foreground bg-muted border-l border-input h-full flex items-center select-none" dir="ltr">
                      +963
                    </span>
                    <input
                      id="phone"
                      type="tel"
                      inputMode="numeric"
                      placeholder="9XXXXXXXX"
                      value={form.phone}
                      onChange={handlePhoneChange}
                      className="flex-1 h-full px-3 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                      dir="ltr"
                      maxLength={9}
                      required
                    />
                    {form.phone.length === 9 && form.phone.startsWith("9") && (
                      <span className="px-2 text-green-500">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                    )}
                  </div>
                  {phoneError && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {phoneError}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">اكتب 9 أرقام تبدأ بـ 9 بدون صفر — سيتم إضافة +963 تلقائياً</p>
                </div>

                {/* المحافظة - تظهر فقط عند الشحن */}
                {form.shippingCompany !== PICKUP_OPTION && (
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      المحافظة *
                    </Label>
                    <select
                      value={form.governorate}
                      onChange={(e) => setForm({ ...form, governorate: e.target.value })}
                      className="w-full h-11 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">اختر المحافظة...</option>
                      {SYRIAN_GOVERNORATES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* العنوان - يتغير حسب طريقة الشحن */}
                <div className="space-y-2">
                  <Label htmlFor="address" className="text-sm font-semibold">
                    {form.shippingCompany === PICKUP_OPTION ? "ملاحظات إضافية (اختياري)" : "العنوان التفصيلي *"}
                  </Label>
                  <Textarea
                    id="address"
                    placeholder={form.shippingCompany === PICKUP_OPTION ? "أي ملاحظات خاصة بطلبك..." : "المدينة، الحي، الشارع، تفاصيل العنوان..."}
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="rounded-xl resize-none"
                    rows={2}
                    required={form.shippingCompany !== PICKUP_OPTION}
                  />
                </div>

                {/* طريقة الشحن / الاستلام */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" />
                    طريقة الشحن أو الاستلام *
                  </Label>
                  {/* خيار الاستلام من المقر */}
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, shippingCompany: PICKUP_OPTION, governorate: form.shippingCompany === PICKUP_OPTION ? form.governorate : form.governorate })}
                    className={`w-full py-3 px-4 rounded-xl text-sm font-medium border-2 transition-all flex items-center gap-3 ${
                      form.shippingCompany === PICKUP_OPTION
                        ? "border-green-500 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 font-bold"
                        : "border-border text-muted-foreground hover:border-green-400"
                    }`}
                  >
                    <span className="text-lg">🏢</span>
                    <div className="text-right flex-1">
                      <p className="font-bold">{PICKUP_OPTION}</p>
                    </div>
                    {form.shippingCompany === PICKUP_OPTION && (
                      <span className="text-green-500 font-bold text-lg">✓</span>
                    )}
                  </button>
                  {/* فاصل */}
                  <div className="flex items-center gap-2 my-1">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground">أو اختر شركة شحن</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  {/* شركات الشحن */}
                  <div className="grid grid-cols-2 gap-2">
                    {shippingCompaniesData.map((co) => (
                      <button
                        key={co.id}
                        type="button"
                        onClick={() => setForm({ ...form, shippingCompany: co.name })}
                        className={`py-2.5 px-3 rounded-xl text-sm font-medium border-2 transition-all ${
                          form.shippingCompany === co.name
                            ? "border-primary bg-primary/5 text-primary font-bold"
                            : "border-border text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {co.name}
                      </button>
                    ))}
                  </div>
                  {form.shippingCompany && form.shippingCompany !== PICKUP_OPTION && (
                    <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl p-3">
                      <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                        📦 أجور الشحن يتم دفعها من قبل الزبون عند استلام الطرد
                      </p>
                    </div>
                  )}
                </div>

                {/* طريقة الدفع */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5" />
                    طريقة الدفع *
                  </Label>
                  {/* دفع نقداً عند الاستلام */}
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: CASH_ON_DELIVERY })}
                    className={`w-full py-3 px-4 rounded-xl text-sm font-medium border-2 transition-all flex items-center gap-3 ${
                      form.paymentMethod === CASH_ON_DELIVERY
                        ? "border-green-500 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 font-bold"
                        : "border-border text-muted-foreground hover:border-green-400"
                    }`}
                  >
                    <span className="text-lg">💵</span>
                    <div className="text-right flex-1">
                      <p className="font-bold">{CASH_ON_DELIVERY}</p>
                      <p className="text-xs opacity-75">ادفع نقداً عند استلام بضاعتك</p>
                    </div>
                    {form.paymentMethod === CASH_ON_DELIVERY && (
                      <span className="text-green-500 font-bold text-lg">✓</span>
                    )}
                  </button>
                  {/* شام كاش */}
                  {shamCashEnabled && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: SHAM_CASH })}
                      className={`w-full py-3 px-4 rounded-xl text-sm font-medium border-2 transition-all flex items-center gap-3 ${
                        form.paymentMethod === SHAM_CASH
                          ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 font-bold"
                          : "border-border text-muted-foreground hover:border-purple-400"
                      }`}
                    >
                      <span className="text-lg">📱</span>
                      <div className="text-right flex-1">
                        <p className="font-bold">شام كاش</p>
                        <p className="text-xs opacity-75">ادفع عبر تطبيق شام كاش</p>
                      </div>
                      {form.paymentMethod === SHAM_CASH && (
                        <span className="text-purple-500 font-bold text-lg">✓</span>
                      )}
                    </button>
                  )}
                  {/* فاصل */}
                  <div className="flex items-center gap-2 my-1">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground">أو اختر طريقة تحويل</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  {/* طرق التحويل */}
                  <div className="grid grid-cols-3 gap-2">
                    {paymentCompaniesData.map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setForm({ ...form, paymentMethod: pm.name })}
                        className={`py-2.5 px-3 rounded-xl text-sm font-medium border-2 transition-all ${
                          form.paymentMethod === pm.name
                            ? "border-primary bg-primary/5 text-primary font-bold"
                            : "border-border text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {pm.name}
                      </button>
                    ))}
                  </div>
                  {/* باركود شام كاش */}
                  {form.paymentMethod === SHAM_CASH && (shamCashBarcodeUrl || shamCashCode) && (
                    <div className="bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 rounded-xl p-4 text-center space-y-3">
                      <p className="text-sm font-bold text-purple-800 dark:text-purple-300">📱 بيانات شام كاش</p>
                      <p className="text-xs text-purple-600 dark:text-purple-400">افتح تطبيق شام كاش وامسح الباركود أو انسخ الكود لإتمام الدفع</p>
                      {shamCashBarcodeUrl && (
                        <>
                          <img
                            src={shamCashBarcodeUrl}
                            alt="باركود شام كاش"
                            className="max-w-[200px] w-full mx-auto rounded-xl border border-purple-200 dark:border-purple-700 bg-white p-2"
                          />
                          <a
                            href={shamCashBarcodeUrl}
                            download="sham-cash-barcode.png"
                            className="inline-flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200 font-medium"
                          >
                            <Download className="w-3.5 h-3.5" />
                            تحميل صورة الباركود
                          </a>
                        </>
                      )}
                      {shamCashCode && (
                        <div className="flex items-center justify-between gap-3 bg-white dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700 rounded-lg px-4 py-2">
                          <span className="font-mono text-purple-800 dark:text-purple-200 font-bold tracking-wider text-sm select-all flex-1 text-center">{shamCashCode}</span>
                          <button
                            type="button"
                            onClick={() => { navigator.clipboard.writeText(shamCashCode); toast.success("تم نسخ الكود"); }}
                            className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex-shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            نسخ
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  {form.paymentMethod && form.paymentMethod !== CASH_ON_DELIVERY && form.paymentMethod !== SHAM_CASH && (
                    <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                      <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                        💳 سنزودك باسم المستلم للتحويل بعد إرسال الطلب
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-sm font-semibold">ملاحظات إضافية (اختياري)</Label>
                  <Textarea
                    id="notes"
                    placeholder="أي تعليمات خاصة للتوصيل..."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="rounded-xl resize-none"
                    rows={2}
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={createOrder.isPending}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base py-6 rounded-xl shadow-lg shadow-primary/30"
              >
                {createOrder.isPending ? "جاري إرسال الطلب..." : "تأكيد الطلب"}
              </Button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-card rounded-2xl border border-border p-6 sticky top-24">
              <h2 className="font-bold text-lg text-foreground flex items-center gap-2 mb-5">
                <ShoppingBag className="w-5 h-5 text-primary" />
                ملخص الطلب
              </h2>

              <div className="space-y-3 mb-5">
                {items.map((item) => (
                  <div key={`${item.id}-${item.purchaseType ?? 'retail'}`} className="flex justify-between items-start gap-3 text-sm">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground line-clamp-2 leading-tight">{item.name}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">
                        {item.price.toFixed(2)} ل.س × {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-primary flex-shrink-0">
                      {(item.price * item.quantity).toFixed(2)} ل.س
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground font-medium">الإجمالي</span>
                  <span className="text-primary font-black text-xl">{total.toFixed(2)} ل.س</span>
                </div>
              </div>

              <div className="mt-5 p-3 bg-green-50 rounded-xl border border-green-200 text-xs text-green-700 flex items-start gap-2">
                <MessageCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>بعد تأكيد الطلب، ستتمكن من إرسال الفاتورة مباشرة عبر واتساب</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
