import { useAuth } from "@/_core/hooks/useAuth";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  LogOut,
  Menu,
  X,
  Store,
  ChevronLeft,
  UsersRound,
  ArrowRight,
  Tag,
  Search,
  UserCog,
  BookOpen,
  Truck,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useStaffPermissions } from "@/hooks/useStaffPermissions";
import { toast } from "sonner";

const allNavItems = [
  { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard, permission: null },
  { href: "/admin/products", label: "المنتجات", icon: Package, permission: "products.view" },
  { href: "/admin/categories", label: "الفئات", icon: Tag, permission: "products.view" },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart, permission: "orders.view" },
  { href: "/admin/team", label: "الفريق", icon: UserCog, permission: "staff.manage" },
  { href: "/admin/customers", label: "العملاء", icon: UsersRound, permission: "customers.view" },
  { href: "/admin/search-logs", label: "سجل البحث", icon: Search, permission: "reports.view_sales" },
  { href: "/admin/price-requests", label: "صلاحيات الأسعار", icon: Tag, permission: null },
  { href: "/admin/blog", label: "المدونة", icon: BookOpen, permission: null },
  { href: "/admin/shipping-settings", label: "إعدادات الشحن والدفع", icon: Truck, permission: null },
  { href: "/admin/content", label: "إدارة المحتوى", icon: FileText, permission: null },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => { window.location.href = "/"; },
  });
  const { isAdmin, isStaff, isActive, can, isLoading: staffLoading } = useStaffPermissions();
  const { data: lowStockProducts = [] } = trpc.products.getLowStock.useQuery(
    { threshold: 100 },
    { enabled: isAuthenticated && (isAdmin || isActive) }
  );
  const lowStockCount = lowStockProducts.length;
  const { data: priceRequests = [] } = trpc.priceAccess.allRequests.useQuery(
    undefined,
    { enabled: isAuthenticated && isAdmin }
  );
  const pendingPriceCount = priceRequests.filter((r: any) => r.status === "pending").length;

  if (loading || (!isAdmin && staffLoading)) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const googleLoginUrl = `/api/auth/google?returnTo=${encodeURIComponent(window.location.pathname)}`;
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4" dir="rtl">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center max-w-sm w-full">
          <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <LayoutDashboard className="w-8 h-8 text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">KOTOB Admin</h2>
          <p className="text-gray-400 mb-8 text-sm">سجّل الدخول للوصول إلى لوحة التحكم</p>
          <a
            href={googleLoginUrl}
            className="flex items-center justify-center gap-3 w-full bg-white hover:bg-gray-100 text-gray-800 py-3 px-6 rounded-xl font-bold transition-colors shadow-lg mb-3"
          >
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
              <path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
              <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
              <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
            </svg>
            تسجيل الدخول بـ Google
          </a>
          <p className="text-gray-600 text-xs mt-4">مخصص للمدير والموظفين</p>
        </div>
      </div>
    );
  }

  // Not admin and not active staff → deny access
  if (!isAdmin && !isActive) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-gray-900 border border-red-900/50 rounded-2xl p-8 text-center max-w-sm w-full">
          <div className="w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">غير مصرح</h2>
          <p className="text-gray-400 mb-6 text-sm">ليس لديك صلاحية الوصول لهذه الصفحة</p>
          <Link href="/" className="block w-full bg-gray-700 hover:bg-gray-600 text-white py-3 px-6 rounded-xl font-bold transition-colors">
            العودة للمتجر
          </Link>
        </div>
      </div>
    );
  }

  // Filter nav items based on permissions
  const navItems = allNavItems.filter(item => {
    if (isAdmin) return true;
    if (!item.permission) return true; // dashboard always visible
    return can(item.permission);
  });

  return (
    <div className="min-h-screen bg-gray-950" dir="rtl">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - fixed on desktop, slide-in on mobile */}
      <aside
        className={`fixed top-0 right-0 h-full w-64 bg-gray-900 border-l border-gray-800 z-50 flex flex-col
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "translate-x-full"} lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white text-sm">KOTOB Store</p>
              <p className="text-xs text-gray-500">{isAdmin ? "المدير" : "موظف"}</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = location === href;
            const isProducts = href === "/admin/products";
            const isPriceRequests = href === "/admin/price-requests";
            const badgeCount = isProducts ? lowStockCount : isPriceRequests ? pendingPriceCount : 0;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                  }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium text-sm">{label}</span>
                {badgeCount > 0 && (
                  <span className={`mr-auto flex items-center gap-1 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] justify-center ${isPriceRequests ? "bg-orange-500" : "bg-red-600"}`}>
                    {badgeCount}
                  </span>
                )}
                {isActive && badgeCount === 0 && <ChevronLeft className="w-4 h-4 mr-auto opacity-60" />}
              </Link>
            );
          })}
        </nav>

        {/* User info & logout - at bottom */}
        <div className="flex-shrink-0 p-3 border-t border-gray-800">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 bg-blue-600/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-blue-400 font-bold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || "A"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name || "المستخدم"}</p>
              <p className="text-gray-500 text-xs truncate">{user?.email || ""}</p>
            </div>
          </div>
          <Link
            href="/"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-900/20 hover:bg-blue-900/40 text-blue-400 hover:text-blue-300 rounded-xl transition-colors text-sm font-medium mb-2"
          >
            <ArrowRight className="w-4 h-4 flex-shrink-0" />
            <span>الرجوع إلى الموقع</span>
          </Link>
          <button
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-900/20 hover:bg-red-900/40 text-red-400 hover:text-red-300 rounded-xl transition-colors text-sm font-medium"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main content area - offset by sidebar width on desktop */}
      <div className="lg:pr-64 flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-gray-800 transition-colors flex-shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-white font-bold text-sm flex-1">KOTOB Admin</span>
          <Link href="/" className="text-gray-400 hover:text-white text-xs flex items-center gap-1 flex-shrink-0">
            <Store className="w-4 h-4" />
            <span>المتجر</span>
          </Link>
        </header>

        {/* Account banner */}
        {user?.email && (
          <div className="mx-4 mt-4 lg:mx-6 lg:mt-4 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-950/60 border border-blue-800/40 text-sm">
            <span className="text-blue-400 text-xs">🔐</span>
            <span className="text-gray-400 text-xs">أنت مسجّل دخول بحساب:</span>
            <span className="text-blue-300 font-bold text-xs truncate">{user.email}</span>
            <span className="mr-auto text-xs px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-400 font-medium">{isAdmin ? "مدير" : "موظف"}</span>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

