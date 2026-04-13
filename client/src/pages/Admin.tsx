import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import {
  ShoppingCart,
  Package,
  TrendingUp,
  Clock,
  ArrowLeft,
  Users,
  Lock,
} from "lucide-react";

const statusLabels: Record<string, { label: string; color: string }> = {
  pending:    { label: "قيد الانتظار", color: "text-yellow-400 bg-yellow-400/10" },
  confirmed:  { label: "مؤكد", color: "text-blue-400 bg-blue-400/10" },
  processing: { label: "قيد التجهيز", color: "text-purple-400 bg-purple-400/10" },
  shipped:    { label: "تم الشحن", color: "text-cyan-400 bg-cyan-400/10" },
  delivered:  { label: "تم التسليم", color: "text-green-400 bg-green-400/10" },
  cancelled:  { label: "ملغي", color: "text-red-400 bg-red-400/10" },
};

export default function Admin() {
  const { data: stats, isLoading: statsLoading } = trpc.orders.stats.useQuery();
  const { data: orders, isLoading: ordersLoading } = trpc.orders.list.useQuery();

  const recentOrders = orders?.slice(0, 5) || [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">لوحة التحكم</h1>
          <p className="text-gray-400 text-sm mt-1">نظرة عامة على أداء المتجر</p>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="إجمالي الطلبات" value={statsLoading ? "..." : String(stats?.totalOrders ?? 0)} icon={<ShoppingCart className="w-5 h-5" />} color="blue" />
          <StatCard title="الطلبات المعلقة" value={statsLoading ? "..." : String(stats?.pendingOrders ?? 0)} icon={<Clock className="w-5 h-5" />} color="yellow" />
          <StatCard title="المنتجات النشطة" value={statsLoading ? "..." : String(stats?.totalProducts ?? 0)} icon={<Package className="w-5 h-5" />} color="green" />
          <StatCard title="إجمالي المبيعات" value={statsLoading ? "..." : `${Number(stats?.totalRevenue ?? 0).toLocaleString()} ل.س`} icon={<TrendingUp className="w-5 h-5" />} color="purple" />
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <Link href="/admin/products">
            <div className="bg-gray-900 border border-gray-800 hover:border-blue-600/50 rounded-xl p-5 cursor-pointer transition-all group">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center group-hover:bg-blue-600/30 transition-colors">
                  <Package className="w-5 h-5 text-blue-400" />
                </div>
                <ArrowLeft className="w-4 h-4 text-gray-600 group-hover:text-blue-400 transition-colors rotate-180" />
              </div>
              <p className="font-bold text-white">إدارة المنتجات</p>
              <p className="text-gray-500 text-xs mt-1">إضافة وتعديل وحذف المنتجات</p>
            </div>
          </Link>
          <Link href="/admin/orders">
            <div className="bg-gray-900 border border-gray-800 hover:border-blue-600/50 rounded-xl p-5 cursor-pointer transition-all group">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-green-600/20 rounded-lg flex items-center justify-center group-hover:bg-green-600/30 transition-colors">
                  <ShoppingCart className="w-5 h-5 text-green-400" />
                </div>
                <ArrowLeft className="w-4 h-4 text-gray-600 group-hover:text-green-400 transition-colors rotate-180" />
              </div>
              <p className="font-bold text-white">إدارة الطلبات</p>
              <p className="text-gray-500 text-xs mt-1">عرض وتحديث حالة الطلبات</p>
            </div>
          </Link>
          <Link href="/admin/users">
            <div className="bg-gray-900 border border-gray-800 hover:border-purple-600/50 rounded-xl p-5 cursor-pointer transition-all group">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center group-hover:bg-purple-600/30 transition-colors">
                  <Users className="w-5 h-5 text-purple-400" />
                </div>
                <ArrowLeft className="w-4 h-4 text-gray-600 group-hover:text-purple-400 transition-colors rotate-180" />
              </div>
              <p className="font-bold text-white">إدارة المستخدمين</p>
              <p className="text-gray-500 text-xs mt-1">الصلاحيات والأدوار</p>
            </div>
          </Link>
          <Link href="/admin/price-requests">
            <div className="bg-gray-900 border border-gray-800 hover:border-orange-600/50 rounded-xl p-5 cursor-pointer transition-all group">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-orange-600/20 rounded-lg flex items-center justify-center group-hover:bg-orange-600/30 transition-colors">
                  <Lock className="w-5 h-5 text-orange-400" />
                </div>
                <ArrowLeft className="w-4 h-4 text-gray-600 group-hover:text-orange-400 transition-colors rotate-180" />
              </div>
              <p className="font-bold text-white">صلاحيات الأسعار</p>
              <p className="text-gray-500 text-xs mt-1">طلبات تفعيل الأسعار والموافقات</p>
            </div>
          </Link>
        </div>

        {/* Recent orders */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h2 className="font-bold text-white">آخر الطلبات</h2>
            <Link href="/admin/orders" className="text-blue-400 hover:text-blue-300 text-sm">عرض الكل</Link>
          </div>
          {ordersLoading ? (
            <div className="p-8 text-center text-gray-500">جاري التحميل...</div>
          ) : recentOrders.length === 0 ? (
            <div className="p-8 text-center text-gray-500">لا توجد طلبات بعد</div>
          ) : (
            <div className="divide-y divide-gray-800">
              {recentOrders.map((order: any) => {
                const s = statusLabels[order.status] || statusLabels.pending;
                return (
                  <div key={order.id} className="flex items-center gap-4 px-5 py-3 hover:bg-gray-800/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{order.orderNumber}</p>
                      <p className="text-gray-500 text-xs truncate">{order.customerName} · {order.phone}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-white text-sm font-bold">{Number(order.total).toLocaleString()} ل.س</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${s.color}`}>{s.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: string; icon: React.ReactNode; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-600/20 text-blue-400",
    yellow: "bg-yellow-600/20 text-yellow-400",
    green: "bg-green-600/20 text-green-400",
    purple: "bg-purple-600/20 text-purple-400",
  };
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${colors[color]}`}>{icon}</div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-gray-500 text-xs mt-1">{title}</p>
    </div>
  );
}
