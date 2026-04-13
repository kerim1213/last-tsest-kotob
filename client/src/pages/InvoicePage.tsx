import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { generateInvoicePDF } from "@/lib/generateInvoicePDF";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

export default function InvoicePage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = params.orderNumber;

  const { data: order, isLoading, error } = trpc.orders.getByNumber.useQuery(
    { orderNumber: orderNumber ?? "" },
    { enabled: !!orderNumber }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white" dir="rtl">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">جاري تحميل الفاتورة...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white" dir="rtl">
        <div className="text-center">
          <div className="text-5xl mb-4 text-gray-300">404</div>
          <h2 className="text-lg font-bold text-gray-800 mb-1">الفاتورة غير موجودة</h2>
          <p className="text-gray-400 text-sm">رقم الطلب: {orderNumber}</p>
        </div>
      </div>
    );
  }

  const statusMap: Record<string, string> = {
    pending: "قيد الانتظار",
    confirmed: "مؤكد",
    processing: "قيد المعالجة",
    shipped: "تم الشحن",
    delivered: "تم التوصيل",
    cancelled: "ملغي",
    returned: "مرتجع",
  };

  const statusStyleMap: Record<string, string> = {
    pending: "border-yellow-400 text-yellow-600",
    confirmed: "border-green-400 text-green-600",
    processing: "border-yellow-400 text-yellow-600",
    shipped: "border-blue-400 text-blue-600",
    delivered: "border-green-400 text-green-600",
    cancelled: "border-red-400 text-red-600",
    returned: "border-red-400 text-red-600",
  };

  const dateStr = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("ar-SA", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  const timeStr = order.createdAt
    ? new Date(order.createdAt).toLocaleTimeString("ar-SA", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const totalNum = parseFloat(order.total as string) || 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4" dir="rtl">
      {/* Action button */}
      <div className="max-w-2xl mx-auto mb-4 flex justify-end print:hidden">
        <Button
          onClick={() => generateInvoicePDF(order as any)}
          className="bg-black hover:bg-gray-800 text-white gap-2 text-sm"
        >
          <Printer className="w-4 h-4" />
          طباعة / تحميل PDF
        </Button>
      </div>

      {/* Invoice card */}
      <div className="max-w-2xl mx-auto bg-white shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="p-8 pb-6">
          <div className="flex justify-between items-start">
            <div>
              <img src="/kotob-logo.png" alt="KOTOB GROUP" className="h-12 w-auto object-contain mb-2" />
              <p className="text-gray-400 text-xs">المصدر الشامل للمواد الأولية والعبوات</p>
            </div>
            <div className="text-left">
              <div className="text-[10px] text-gray-400 uppercase tracking-widest">فاتورة رقم</div>
              <div className="font-bold text-sm text-gray-900 mt-0.5" dir="ltr">{order.orderNumber}</div>
            </div>
          </div>
        </div>

        <div className="mx-8 border-t-2 border-black" />

        {/* Info section */}
        <div className="grid grid-cols-2 gap-8 p-8">
          <div>
            <h3 className="font-bold text-sm text-gray-900 mb-3 pb-2 border-b border-gray-200">معلومات الطلب</h3>
            <div className="space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">رقم الطلب</span>
                <span className="font-semibold text-xs text-gray-700" dir="ltr">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">التاريخ</span>
                <span className="font-semibold text-gray-700">{dateStr}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">الوقت</span>
                <span className="font-semibold text-gray-700">{timeStr}</span>
              </div>
              <div className="flex justify-between text-sm items-center">
                <span className="text-gray-400">الحالة</span>
                <span className={`text-xs font-semibold px-3 py-0.5 rounded-full border-[1.5px] ${statusStyleMap[order.status ?? "pending"] || "border-gray-300 text-gray-500"}`}>
                  {statusMap[order.status ?? "pending"] ?? order.status}
                </span>
              </div>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-sm text-gray-900 mb-3 pb-2 border-b border-gray-200">معلومات العميل</h3>
            <div className="space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">الاسم</span>
                <span className="font-semibold text-gray-700">{order.customerName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">الهاتف</span>
                <span className="font-semibold text-gray-700" dir="ltr">{order.phone}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">العنوان</span>
                <span className="font-semibold text-gray-700 text-xs">{order.address}</span>
              </div>
              {(order as any).shippingCompany && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">طريقة الشحن</span>
                  <span className="font-semibold text-gray-700">{(order as any).shippingCompany}</span>
                </div>
              )}
              {(order as any).paymentMethod && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">طريقة الدفع</span>
                  <span className="font-semibold text-gray-700">{(order as any).paymentMethod}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-8 border-t border-gray-100" />

        {/* Items table */}
        <div className="p-8 pt-4">
          <h3 className="font-bold text-sm text-gray-900 mb-3">تفاصيل الطلب</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-3 text-right text-[11px] font-bold text-gray-500 uppercase tracking-wider border-b-2 border-gray-200">المنتج</th>
                <th className="p-3 text-center text-[11px] font-bold text-gray-500 uppercase tracking-wider border-b-2 border-gray-200">الكمية</th>
                <th className="p-3 text-center text-[11px] font-bold text-gray-500 uppercase tracking-wider border-b-2 border-gray-200">السعر (ل.س)</th>
                <th className="p-3 text-center text-[11px] font-bold text-gray-500 uppercase tracking-wider border-b-2 border-gray-200">المجموع (ل.س)</th>
              </tr>
            </thead>
            <tbody>
              {(order.items ?? []).map((item: any, i: number) => {
                const type = item.purchaseType || item.orderType || "retail";
                const typeLabel = type === "wholesale" ? "جملة" : "مفرق";
                return (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                    <td className="p-3 text-right">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ml-2 ${type === "wholesale" ? "border-black text-black" : "border-gray-300 text-gray-500"}`}>
                        {typeLabel}
                      </span>
                      <span className="font-semibold text-gray-800">{item.productName}</span>
                    </td>
                    <td className="p-3 text-center text-gray-600">{item.quantity}</td>
                    <td className="p-3 text-center text-gray-600">{parseFloat(item.price).toFixed(2)}</td>
                    <td className="p-3 text-center font-bold text-gray-900">
                      {parseFloat(item.subtotal ?? String(parseFloat(item.price) * item.quantity)).toFixed(2)}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-black text-white">
                <td colSpan={3} className="p-3.5 text-right font-bold text-sm">الإجمالي الكلي</td>
                <td className="p-3.5 text-center font-black text-base">{totalNum.toFixed(2)} ل.س</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="mx-8 mb-6 p-4 bg-gray-50 border border-gray-200 text-sm">
            <span className="font-bold text-gray-600">ملاحظات: </span>
            <span className="text-gray-500">{order.notes}</span>
          </div>
        )}

        {/* Contact - WhatsApp */}
        <div className="mx-8 mb-6 text-center py-4">
          <p className="text-sm text-gray-500 mb-3">لتأكيد طلبك أو الاستفسار عن الطلب، تواصل معنا عن طريق الواتساب</p>
          <a
            href="https://wa.me/963965151032"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-12 h-12 bg-[#25D366] hover:bg-[#1da851] rounded-full transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
          </a>
        </div>

        {/* Footer */}
        <div className="mx-8 border-t-2 border-black" />
        <div className="text-center p-4 text-sm text-gray-400">
          <strong className="text-gray-900">KOTOB GROUP</strong> — شكرًا لثقتكم بنا، نسعد بخدمتكم دائمًا
        </div>
      </div>
    </div>
  );
}
