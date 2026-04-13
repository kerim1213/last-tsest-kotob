import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useStaffPermissions } from "@/hooks/useStaffPermissions";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Package, Search, Eye, Loader2, Phone, MapPin, User,
  Clock, CheckCircle, Truck, ShoppingBag, FileText, X,
  CheckCheck, XCircle, AlertCircle, Download, Trash2,
} from "lucide-react";
import { generateInvoicePDF } from "@/lib/generateInvoicePDF";

const STATUS_OPTIONS = [
  { value: "pending",    label: "قيد الانتظار",  color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20" },
  { value: "confirmed",  label: "مؤكد",          color: "text-blue-400 bg-blue-400/10 border-blue-400/20" },
  { value: "processing", label: "قيد التجهيز",   color: "text-purple-400 bg-purple-400/10 border-purple-400/20" },
  { value: "shipped",    label: "تم الشحن",      color: "text-indigo-400 bg-indigo-400/10 border-indigo-400/20" },
  { value: "delivered",  label: "تم التسليم",    color: "text-green-400 bg-green-400/10 border-green-400/20" },
  { value: "cancelled",  label: "ملغي",          color: "text-red-400 bg-red-400/10 border-red-400/20" },
  { value: "returned",   label: "مرتجع",         color: "text-orange-400 bg-orange-400/10 border-orange-400/20" },
];

function StatusBadge({ status }: { status: string }) {
  const opt = STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${opt.color}`}>
      {opt.label}
    </span>
  );
}

type OrderItem = {
  id: number;
  productId: number;
  quantity: number;
  price: string | number;
  productName: string;
  subtotal?: string | number;
};

type Order = {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  phone?: string;
  customerAddress?: string;
  address?: string;
  governorate?: string | null;
  shippingCompany?: string | null;
  paymentMethod?: string | null;
  orderType?: string | null;
  total?: string | number;
  totalAmount?: string | number;
  status: string;
  createdAt: Date;
  notes?: string | null;
  items?: OrderItem[];
};

export default function AdminOrders() {
  const utils = trpc.useUtils();
  const { can } = useStaffPermissions();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [deliveringId, setDeliveringId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const { data: orders, isLoading } = trpc.orders.list.useQuery();

  const updateStatusMutation = trpc.orders.updateStatus.useMutation({
    onSuccess: () => {
      utils.orders.list.invalidate();
      toast.success("تم تحديث حالة الطلب");
    },
    onError: (e) => toast.error(e.message),
  });

  const confirmMutation = trpc.orders.confirm.useMutation({
    onSuccess: () => {
      utils.orders.list.invalidate();
      setConfirmingId(null);
      if (selectedOrder) setSelectedOrder({ ...selectedOrder, status: "confirmed" });
      toast.success("✅ تم تأكيد الطلب وخصم الكمية من المخزون");
    },
    onError: (e) => { toast.error(e.message); setConfirmingId(null); },
  });

  const cancelMutation = trpc.orders.cancel.useMutation({
    onSuccess: () => {
      utils.orders.list.invalidate();
      if (selectedOrder) setSelectedOrder({ ...selectedOrder, status: "cancelled" });
      toast.success("تم إلغاء الطلب");
    },
    onError: (e) => toast.error(e.message),
  });

  const deliverMutation = trpc.orders.updateStatus.useMutation({
    onSuccess: () => {
      utils.orders.list.invalidate();
      setDeliveringId(null);
      if (selectedOrder) setSelectedOrder({ ...selectedOrder, status: "delivered" });
      toast.success("✅ تم تسليم الطلب بنجاح");
    },
    onError: (e) => { toast.error(e.message); setDeliveringId(null); },
  });
  const returnMutation = trpc.orders.return.useMutation({
    onSuccess: () => {
      utils.orders.list.invalidate();
      if (selectedOrder) setSelectedOrder({ ...selectedOrder, status: "returned" });
      toast.success("↩️ تم إرجاع الطلب واسترداد المخزون");
    },
    onError: (e) => toast.error(e.message),
  });

  const adminDeleteMutation = trpc.orders.adminDelete.useMutation({
    onSuccess: () => {
      utils.orders.list.invalidate();
      setDeleteConfirmId(null);
      if (selectedOrder) setSelectedOrder(null);
      toast.success("🗑️ تم حذف الطلب نهائياً");
    },
    onError: (e) => { toast.error(e.message); setDeleteConfirmId(null); },
  });

  const getTotal = (o: Order) => Number(o.totalAmount ?? o.total ?? 0);
  const getPhone = (o: Order) => o.customerPhone ?? o.phone ?? "";
  const getAddress = (o: Order) => o.customerAddress ?? o.address ?? "";

  const filtered = (orders || []).filter((o: Order) => {
    const phone = getPhone(o);
    const matchSearch =
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      phone.includes(search);
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: orders?.length || 0,
    pending: orders?.filter((o: Order) => o.status === "pending").length || 0,
    confirmed: orders?.filter((o: Order) => o.status === "confirmed").length || 0,
    delivered: orders?.filter((o: Order) => o.status === "delivered").length || 0,
  };

  return (
    <AdminLayout>
      <div className="space-y-5" dir="rtl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">إدارة الطلبات</h1>
          <p className="text-gray-400 text-sm mt-1">{orders?.length || 0} طلب إجمالي</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "إجمالي الطلبات", value: stats.total,     icon: ShoppingBag, color: "text-blue-400" },
            { label: "قيد الانتظار",   value: stats.pending,   icon: Clock,       color: "text-yellow-400" },
            { label: "مؤكدة",          value: stats.confirmed, icon: CheckCircle, color: "text-blue-400" },
            { label: "تم التسليم",     value: stats.delivered, icon: Truck,       color: "text-green-400" },
          ].map(stat => (
            <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-gray-500 text-xs mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="بحث بالاسم أو رقم الطلب أو الهاتف..."
              className="w-full bg-gray-900 border border-gray-800 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 text-sm"
          >
            <option value="all">كل الحالات</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        {/* Orders list */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>لا توجد طلبات</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((order: Order) => (
              <div key={order.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-blue-400 font-mono text-sm font-bold">{order.orderNumber}</span>
                        <StatusBadge status={order.status} />
                      </div>
                      <div className="mt-2 space-y-1">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <User className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                          <span className="font-medium truncate">{order.customerName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Phone className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                          <span dir="ltr">{getPhone(order)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <MapPin className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                          <span className="truncate">{getAddress(order)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-left flex-shrink-0">
                      <p className="text-blue-400 font-bold text-lg">{getTotal(order).toLocaleString()} ل.س</p>
                      <p className="text-gray-500 text-xs mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString("ar-SY", { year: "numeric", month: "short", day: "numeric" })}
                      </p>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    {/* Confirm button - only for pending orders */}
                    {can("orders.update_status") && order.status === "pending" && (
                      <button
                        onClick={() => {
                          setConfirmingId(order.id);
                          confirmMutation.mutate({ id: order.id });
                        }}
                        disabled={confirmMutation.isPending && confirmingId === order.id}
                        className="flex items-center gap-1.5 bg-green-600/20 hover:bg-green-600/40 border border-green-500/30 text-green-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                      >
                        {confirmMutation.isPending && confirmingId === order.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCheck className="w-3.5 h-3.5" />
                        )}
                        تأكيد الطلب
                      </button>
                    )}

                    {/* Deliver button - for confirmed or processing orders */}
                    {can("orders.update_status") && (order.status === "confirmed" || order.status === "processing" || order.status === "shipped") && (
                      <button
                        onClick={() => {
                          setDeliveringId(order.id);
                          deliverMutation.mutate({ id: order.id, status: "delivered" });
                        }}
                        disabled={deliverMutation.isPending && deliveringId === order.id}
                        className="flex items-center gap-1.5 bg-green-600/20 hover:bg-green-600/40 border border-green-500/30 text-green-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                      >
                        {deliverMutation.isPending && deliveringId === order.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Truck className="w-3.5 h-3.5" />
                        )}
                        تم التسليم
                      </button>
                    )}

                    {/* Return button - for delivered orders */}
                    {can("orders.cancel") && order.status === "delivered" && (
                      <button
                        onClick={() => returnMutation.mutate({ id: order.id })}
                        disabled={returnMutation.isPending}
                        className="flex items-center gap-1.5 bg-orange-600/20 hover:bg-orange-600/40 border border-orange-500/30 text-orange-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                      >
                        {returnMutation.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5" />
                        )}
                        مرتجع
                      </button>
                    )}

                    {/* Cancel button - for pending or confirmed orders */}
                    {can("orders.cancel") && (order.status === "pending" || order.status === "confirmed" || order.status === "processing") && (
                      <button
                        onClick={() => cancelMutation.mutate({ id: order.id })}
                        disabled={cancelMutation.isPending}
                        className="flex items-center gap-1.5 bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-red-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        إلغاء
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg text-xs transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      تفاصيل
                    </button>

                    <button
                      onClick={async () => {
                        try {
                          await generateInvoicePDF({
                            orderNumber: order.orderNumber,
                            customerName: order.customerName,
                            phone: order.phone ?? '',
                            address: order.address ?? '',
                            governorate: (order as any).governorate ?? null,
                            shippingCompany: (order as any).shippingCompany ?? null,
                            paymentMethod: (order as any).paymentMethod ?? null,
                            notes: order.notes ?? null,
                            total: order.total ?? '0',
                            status: order.status,
                            createdAt: order.createdAt,
                            items: (order.items || []).map((item: any) => ({
                              productName: item.productName,
                              quantity: item.quantity,
                              price: item.price,
                              subtotal: item.subtotal || (parseFloat(item.price) * item.quantity).toFixed(2),
                              purchaseType: item.orderType ?? 'retail',
                            })),
                          });
                        } catch { /* silent */ }
                      }}
                      className="flex items-center gap-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 px-3 py-1.5 rounded-lg text-xs transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      فاتورة
                    </button>

                    {/* Delete button - admin only */}
                    {isAdmin && (
                      <button
                        onClick={() => setDeleteConfirmId(order.id)}
                        className="flex items-center gap-1.5 bg-red-900/30 hover:bg-red-900/60 border border-red-700/40 text-red-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        حذف
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-start justify-center p-4 overflow-y-auto" dir="rtl">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-2xl my-4 shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <div>
                <h2 className="text-lg font-bold text-white">تفاصيل الطلب</h2>
                <p className="text-blue-400 font-mono text-sm">{selectedOrder.orderNumber}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Status badge */}
              <div className="flex items-center gap-3">
                <StatusBadge status={selectedOrder.status} />
                <span className="text-gray-400 text-sm">
                  {new Date(selectedOrder.createdAt).toLocaleDateString("ar-SY", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>

               {/* Action buttons in modal */}
              {(selectedOrder.status === "pending" || selectedOrder.status === "confirmed" || selectedOrder.status === "processing" || selectedOrder.status === "shipped") && (
                <div className="flex flex-wrap gap-3">
                  {selectedOrder.status === "pending" && (
                    <button
                      onClick={() => {
                        setConfirmingId(selectedOrder.id);
                        confirmMutation.mutate({ id: selectedOrder.id });
                      }}
                      disabled={confirmMutation.isPending}
                      className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors text-sm"
                    >
                      {confirmMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCheck className="w-4 h-4" />}
                      تأكيد الطلب وخصم المخزون
                    </button>
                  )}
                  {(selectedOrder.status === "confirmed" || selectedOrder.status === "processing" || selectedOrder.status === "shipped") && (
                    <button
                      onClick={() => {
                        setDeliveringId(selectedOrder.id);
                        deliverMutation.mutate({ id: selectedOrder.id, status: "delivered" });
                      }}
                      disabled={deliverMutation.isPending}
                      className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors text-sm"
                    >
                      {deliverMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
                      تم التسليم
                    </button>
                  )}
                  {(selectedOrder.status === "pending" || selectedOrder.status === "confirmed" || selectedOrder.status === "processing") && (
                    <button
                      onClick={() => cancelMutation.mutate({ id: selectedOrder.id })}
                      disabled={cancelMutation.isPending}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-red-400 py-3 rounded-xl font-bold transition-colors text-sm"
                    >
                      <XCircle className="w-4 h-4" />
                      إلغاء الطلب
                    </button>
                  )}
                </div>
              )}
              {/* Delivered notice + Return button */}
              {selectedOrder.status === "delivered" && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 bg-green-900/20 border border-green-500/20 rounded-xl px-4 py-3">
                    <Truck className="w-4 h-4 text-green-400 flex-shrink-0" />
                    <p className="text-green-400 text-sm">تم تسليم هذا الطلب بنجاح</p>
                  </div>
                  <button
                    onClick={() => returnMutation.mutate({ id: selectedOrder.id })}
                    disabled={returnMutation.isPending}
                    className="w-full flex items-center justify-center gap-2 bg-orange-600/20 hover:bg-orange-600/40 border border-orange-500/30 text-orange-400 py-3 rounded-xl font-bold transition-colors text-sm"
                  >
                    {returnMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <AlertCircle className="w-4 h-4" />}
                    تسجيل مرتجع واسترداد المخزون
                  </button>
                </div>
              )}
              {/* Returned notice */}
              {selectedOrder.status === "returned" && (
                <div className="flex items-center gap-2 bg-orange-900/20 border border-orange-500/20 rounded-xl px-4 py-3">
                  <AlertCircle className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <p className="text-orange-400 text-sm">تم إرجاع هذا الطلب واسترداد الكمية للمخزون</p>
                </div>
              )}

              {/* Customer info */}
              <div className="bg-gray-800/50 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-400">معلومات العميل</h3>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <User className="w-4 h-4 text-blue-400" />
                  <span>{selectedOrder.customerName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <Phone className="w-4 h-4 text-blue-400" />
                  <a href={`https://wa.me/${getPhone(selectedOrder).replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="hover:text-green-400 transition-colors" dir="ltr">{getPhone(selectedOrder)}</a>
                </div>
                {selectedOrder.governorate && (
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <MapPin className="w-4 h-4 text-blue-400" />
                    <span className="font-medium">{selectedOrder.governorate}</span>
                  </div>
                )}
                <div className="flex items-start gap-2 text-sm text-gray-300">
                  <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                  <span>{getAddress(selectedOrder)}</span>
                </div>
                {selectedOrder.shippingCompany && (
                  <div className="flex items-center gap-2 text-sm">
                    <Truck className="w-4 h-4 text-indigo-400" />
                    <span className="text-gray-400">شركة الشحن:</span>
                    <span className="text-indigo-300 font-medium">{selectedOrder.shippingCompany}</span>
                  </div>
                )}
                {selectedOrder.paymentMethod && (
                  <div className="flex items-center gap-2 text-sm">
                    <ShoppingBag className="w-4 h-4 text-amber-400" />
                    <span className="text-gray-400">طريقة الدفع:</span>
                    <span className="text-amber-300 font-medium">{selectedOrder.paymentMethod}</span>
                  </div>
                )}
                {selectedOrder.notes && (
                  <p className="text-xs text-gray-500 bg-gray-800 rounded-lg px-3 py-2">ملاحظات: {selectedOrder.notes}</p>
                )}
              </div>

              {/* Status update dropdown */}
              <div className="flex items-center gap-3">
                <label className="text-sm text-gray-400 flex-shrink-0">تغيير الحالة:</label>
                <select
                  value={selectedOrder.status}
                  onChange={e => {
                    updateStatusMutation.mutate({ id: selectedOrder.id, status: e.target.value });
                    setSelectedOrder({ ...selectedOrder, status: e.target.value });
                  }}
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                >
                  {STATUS_OPTIONS.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              {/* Items */}
              {selectedOrder.items && selectedOrder.items.length > 0 && (
                <div className="bg-gray-800/50 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-700">
                    <h3 className="text-sm font-semibold text-gray-400">المنتجات</h3>
                  </div>
                  <div className="divide-y divide-gray-700">
                    {selectedOrder.items.map((item: OrderItem) => (
                      <div key={item.id} className="flex items-center justify-between px-4 py-3">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <Package className="w-4 h-4 text-gray-500 flex-shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {(item as any).orderType === 'wholesale' ? (
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 flex-shrink-0">جملة • طرد</span>
                              ) : (
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex-shrink-0">مفرق • قطعة</span>
                              )}
                              <span className="text-sm text-gray-300 truncate">{item.productName}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-400 flex-shrink-0">
                          <span>× {item.quantity}</span>
                          <span className="text-blue-400 font-medium">{Number(item.subtotal ?? item.price).toLocaleString()} ل.س</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-3 border-t border-gray-700 flex justify-between">
                    <span className="text-gray-400 text-sm font-medium">الإجمالي</span>
                    <span className="text-blue-400 font-bold">{getTotal(selectedOrder).toLocaleString()} ل.س</span>
                  </div>
                </div>
              )}

              {/* Invoice button */}
              <button
                onClick={async () => {
                  try {
                    await generateInvoicePDF({
                      orderNumber: selectedOrder.orderNumber,
                      customerName: selectedOrder.customerName,
                      phone: selectedOrder.phone ?? '',
                      address: selectedOrder.address ?? '',
                      governorate: selectedOrder.governorate ?? null,
                      shippingCompany: selectedOrder.shippingCompany ?? null,
                      paymentMethod: selectedOrder.paymentMethod ?? null,
                      notes: selectedOrder.notes ?? null,
                      total: selectedOrder.total ?? '0',
                      status: selectedOrder.status,
                      createdAt: selectedOrder.createdAt,
                      items: (selectedOrder.items || []).map((item: any) => ({
                        productName: item.productName,
                        quantity: item.quantity,
                        price: item.price,
                        subtotal: item.subtotal || (parseFloat(item.price) * item.quantity).toFixed(2),
                        purchaseType: item.orderType ?? 'retail',
                      })),
                    });
                  } catch { /* silent */ }
                }}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold transition-colors text-sm w-full"
              >
                <Download className="w-4 h-4" />
                تحميل الفاتورة PDF
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Popup */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4" dir="rtl">
          <div className="bg-gray-900 border border-red-700/50 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-900/40 border border-red-700/50 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">حذف الطلب نهائياً</h3>
                <p className="text-gray-400 text-sm">هذا الإجراء لا يمكن التراجع عنه</p>
              </div>
            </div>
            <p className="text-gray-300 text-sm mb-6 bg-red-950/30 border border-red-800/30 rounded-xl px-4 py-3">
              هل تريد فعلاً حذف هذا الطلب نهائياً؟ سيتم حذف جميع بياناته ولن تتمكن من استعادته.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-700 text-gray-300 hover:bg-gray-800 transition-colors text-sm font-bold"
              >
                إلغاء
              </button>
              <button
                onClick={() => adminDeleteMutation.mutate({ id: deleteConfirmId })}
                disabled={adminDeleteMutation.isPending}
                className="flex-1 py-2.5 rounded-xl bg-red-700 hover:bg-red-600 text-white transition-colors text-sm font-bold disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {adminDeleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                نعم، احذف نهائياً
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
