import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import {
  Package, Phone, Search, Loader2, X, RefreshCw,
  Trash2, ShoppingBag, FileText, Clock, CheckCircle,
  Truck, XCircle, ChevronDown, ChevronUp, LogIn, LogOut,
  User, Download,
} from "lucide-react";
import { generateInvoicePDF } from "@/lib/generateInvoicePDF";

const STATUS_OPTIONS = [
  { value: "pending",    label: "قيد الانتظار",  color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20", icon: Clock },
  { value: "confirmed",  label: "مؤكد",          color: "text-blue-400 bg-blue-400/10 border-blue-400/20",       icon: CheckCircle },
  { value: "processing", label: "قيد التجهيز",   color: "text-purple-400 bg-purple-400/10 border-purple-400/20", icon: Package },
  { value: "shipped",    label: "تم الشحن",      color: "text-indigo-400 bg-indigo-400/10 border-indigo-400/20", icon: Truck },
  { value: "delivered",  label: "تم التسليم",    color: "text-green-400 bg-green-400/10 border-green-400/20",    icon: CheckCircle },
  { value: "cancelled",  label: "ملغي",          color: "text-red-400 bg-red-400/10 border-red-400/20",          icon: XCircle },
];

function StatusBadge({ status }: { status: string }) {
  const opt = STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];
  const Icon = opt.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${opt.color}`}>
      <Icon className="w-3 h-3" />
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
  phone: string;
  address: string;
  governorate?: string | null;
  shippingCompany?: string | null;
  paymentMethod?: string | null;
  total: string | number;
  status: string;
  createdAt: Date;
  notes?: string | null;
  items?: OrderItem[];
};

function OrderCard({
  order,
  expandedOrder,
  setExpandedOrder,
  onReorder,
  onDelete,
  deletingId,
}: {
  order: Order;
  expandedOrder: number | null;
  setExpandedOrder: (id: number | null) => void;
  onReorder: (order: Order) => void;
  onDelete: (order: Order) => void;
  deletingId: number | null;
}) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-blue-400 font-mono text-sm font-bold">{order.orderNumber}</span>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-gray-400 text-xs">
              {new Date(order.createdAt).toLocaleDateString("ar-SY", { year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
          <div className="text-left flex-shrink-0">
            <p className="text-blue-400 font-bold">{Number(order.total).toLocaleString()} ل.س</p>
            <p className="text-gray-500 text-xs mt-0.5">{order.items?.length || 0} منتج</p>
          </div>
        </div>

        <button
          onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 mt-2 transition-colors"
        >
          {expandedOrder === order.id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {expandedOrder === order.id ? "إخفاء التفاصيل" : "عرض المنتجات"}
        </button>

        {expandedOrder === order.id && order.items && order.items.length > 0 && (
          <div className="mt-3 bg-gray-800/50 rounded-xl overflow-hidden">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between px-4 py-2.5 border-b border-gray-700/50 last:border-0">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Package className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                  <span className="text-sm text-gray-300 truncate">{item.productName}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400 flex-shrink-0">
                  <span>× {item.quantity}</span>
                  <span className="text-blue-400">{Number(item.subtotal ?? item.price).toLocaleString()} ل.س</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <button
            onClick={() => onReorder(order)}
            className="flex items-center gap-1.5 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            إعادة الطلب
          </button>

          <button
            onClick={async () => {
              try {
                await generateInvoicePDF({
                  orderNumber: order.orderNumber,
                  customerName: order.customerName,
                  phone: order.phone,
                  address: order.address,
                  governorate: order.governorate ?? null,
                  shippingCompany: order.shippingCompany ?? null,
                  paymentMethod: order.paymentMethod ?? null,
                  notes: order.notes,
                  total: order.total,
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
              } catch {
                // silent fail
              }
            }}
            className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg text-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            الفاتورة
          </button>

          {order.status === "pending" && (
            <button
              onClick={() => onDelete(order)}
              disabled={deletingId === order.id}
              className="flex items-center gap-1.5 bg-red-600/10 hover:bg-red-600/30 border border-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-xs transition-colors mr-auto"
            >
              {deletingId === order.id ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              حذف
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MyOrders({ onClose }: { onClose: () => void }) {
  const { addItem, updateQuantity } = useCart();
  const { user, logout } = useAuth();
  const [phone, setPhone] = useState("");
  const [searchPhone, setSearchPhone] = useState("");
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // For logged-in users: fetch by userId
  const { data: myOrders, isLoading: myOrdersLoading, refetch: refetchMyOrders } = trpc.orders.getMyOrders.useQuery(
    undefined,
    { enabled: !!user }
  );

  // For guests: fetch by phone
  const { data: phoneOrders, isLoading: phoneOrdersLoading, refetch: refetchPhone } = trpc.orders.getByPhone.useQuery(
    { phone: searchPhone },
    { enabled: !user && searchPhone.length >= 9 }
  );

  const deleteMutation = trpc.orders.deleteOwn.useMutation({
    onSuccess: () => {
      if (user) refetchMyOrders();
      else refetchPhone();
      setDeletingId(null);
      toast.success("تم حذف الطلب بنجاح");
    },
    onError: (e) => {
      toast.error(e.message);
      setDeletingId(null);
    },
  });

  const handleSearch = () => {
    const cleaned = phone.trim().replace(/\s+/g, "");
    if (cleaned.length < 9) {
      toast.error("أدخل رقم هاتف صحيح (9 أرقام على الأقل)");
      return;
    }
    setSearchPhone(cleaned);
  };

  const handleReorder = (order: Order) => {
    if (!order.items || order.items.length === 0) {
      toast.error("لا توجد منتجات في هذا الطلب");
      return;
    }
    order.items.forEach(item => {
      addItem({
        id: item.productId,
        name: item.productName,
        price: Number(item.price),
        imageUrl: "",
        unit: "قطعة",
      });
      if (item.quantity > 1) {
        updateQuantity(item.productId, item.quantity);
      }
    });
    toast.success(`تمت إضافة ${order.items.length} منتج إلى السلة`);
    onClose();
  };

  const handleDelete = (order: Order) => {
    if (order.status !== "pending") {
      toast.error("لا يمكن حذف الطلب بعد تأكيده");
      return;
    }
    setDeletingId(order.id);
    deleteMutation.mutate({ id: order.id, phone: order.phone });
  };

  const handleGoogleLogin = () => {
    const returnTo = window.location.pathname;
    window.location.href = `/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`;
  };

  const orders = user ? (myOrders as Order[] | undefined) : (phoneOrders as Order[] | undefined);
  const isLoading = user ? myOrdersLoading : phoneOrdersLoading;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-start justify-center p-4 overflow-y-auto" dir="rtl">
      <div className="bg-[#0f172a] border border-gray-800 rounded-2xl w-full max-w-2xl my-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600/20 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">طلباتي</h2>
              <p className="text-gray-500 text-xs">تتبع طلباتك وإدارتها</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-gray-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Auth section */}
          {user ? (
            /* Logged-in user info */
            <div className="bg-gray-900 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-600/20 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{user.name || "مستخدم"}</p>
                  <p className="text-gray-500 text-xs">{user.email || ""}</p>
                </div>
              </div>
              <button
                onClick={() => logout()}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-400/10"
              >
                <LogOut className="w-3.5 h-3.5" />
                خروج
              </button>
            </div>
          ) : (
            /* Guest: Phone search is primary, login is secondary */
            <div className="bg-gray-900 rounded-2xl p-4 space-y-4">
              {/* Phone search - PRIMARY */}
              <div className="space-y-2">
                <p className="text-sm text-gray-200 font-bold">ابحث عن طلباتك برقم الموبايل</p>
                <p className="text-xs text-gray-500">اكتب نفس الرقم الذي استخدمته عند تثبيت الطلب</p>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSearch()}
                    placeholder="+963 9XXXXXXXX"
                    dir="ltr"
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                  />
                  <button
                    onClick={handleSearch}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-bold transition-colors text-sm flex-shrink-0"
                  >
                    <Search className="w-4 h-4" />
                    بحث
                  </button>
                </div>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-700" />
                <span className="text-gray-600 text-xs">أو سجّل دخولك لمتابعة جميع طلباتك</span>
                <div className="flex-1 h-px bg-gray-700" />
              </div>

              {/* Google login - SECONDARY */}
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 px-4 py-2.5 rounded-xl font-medium transition-colors text-sm"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                دخول بـ Google
              </button>
            </div>
          )}

          {/* Orders list */}
          {(user || searchPhone) && (
            <>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
                </div>
              ) : !orders || orders.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">لا توجد طلبات</p>
                  <p className="text-xs mt-1 text-gray-600">
                    {user ? "لم تقم بأي طلب بعد" : "تأكد من إدخال الرقم الصحيح"}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-gray-400">{orders.length} طلب</p>
                  {orders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      expandedOrder={expandedOrder}
                      setExpandedOrder={setExpandedOrder}
                      onReorder={handleReorder}
                      onDelete={handleDelete}
                      deletingId={deletingId}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* WhatsApp contact */}
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 text-center">
            <p className="text-gray-500 text-xs mb-2">هل تحتاج مساعدة في طلبك؟</p>
            <a
              href="https://wa.me/963965151032"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-600/20 hover:bg-green-600/40 border border-green-500/30 text-green-400 px-4 py-2 rounded-xl text-sm font-bold transition-colors"
            >
              <Phone className="w-4 h-4" />
              تواصل معنا عبر واتساب
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
