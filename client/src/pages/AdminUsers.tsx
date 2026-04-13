import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import {
  Users,
  Shield,
  ShieldOff,
  Trash2,
  Search,
  Crown,
  User,
  Mail,
  Calendar,
  Clock,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [confirmRole, setConfirmRole] = useState<{ id: number; name: string | null; newRole: "admin" | "user" } | null>(null);

  const { data: users, isLoading, refetch } = trpc.users.list.useQuery();

  const updateRoleMutation = trpc.users.updateRole.useMutation({
    onSuccess: () => {
      refetch();
      setConfirmRole(null);
    },
    onError: (err) => {
      alert(err.message);
      setConfirmRole(null);
    },
  });

  const deleteMutation = trpc.users.delete.useMutation({
    onSuccess: () => {
      refetch();
      setConfirmDelete(null);
    },
    onError: (err) => {
      alert(err.message);
      setConfirmDelete(null);
    },
  });

  const filtered = (users || []).filter((u) => {
    const q = search.toLowerCase();
    return (
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  const admins = filtered.filter((u) => u.role === "admin");
  const regularUsers = filtered.filter((u) => u.role === "user");

  function formatDate(d: Date | string | null | undefined) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("ar-SY", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function formatDateTime(d: Date | string | null | undefined) {
    if (!d) return "—";
    return new Date(d).toLocaleString("ar-SY", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">إدارة المستخدمين</h1>
            <p className="text-gray-400 text-sm mt-1">
              {isLoading ? "جاري التحميل..." : `${users?.length ?? 0} مستخدم مسجل`}
            </p>
          </div>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl transition-colors text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            تحديث
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-yellow-600/20 rounded-lg flex items-center justify-center">
              <Crown className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{admins.length}</p>
              <p className="text-gray-500 text-xs">مدير</p>
            </div>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{regularUsers.length}</p>
              <p className="text-gray-500 text-xs">عميل</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="بحث بالاسم أو البريد الإلكتروني..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl pr-10 pl-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-600 text-sm"
          />
        </div>

        {/* Admins Section */}
        {admins.length > 0 && (
          <div className="bg-gray-900 border border-yellow-900/30 rounded-xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-800 bg-yellow-900/10">
              <Crown className="w-5 h-5 text-yellow-400" />
              <h2 className="font-bold text-yellow-300">المديرون ({admins.length})</h2>
            </div>
            <div className="divide-y divide-gray-800">
              {admins.map((u) => (
                <UserRow
                  key={u.id}
                  user={u}
                  isCurrentUser={u.id === currentUser?.id}
                  onPromote={() => {}}
                  onDemote={() =>
                    setConfirmRole({ id: u.id, name: u.name, newRole: "user" })
                  }
                  onDelete={() => setConfirmDelete(u.id)}
                  formatDate={formatDate}
                  formatDateTime={formatDateTime}
                />
              ))}
            </div>
          </div>
        )}

        {/* Regular Users Section */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-800">
            <User className="w-5 h-5 text-blue-400" />
            <h2 className="font-bold text-white">العملاء ({regularUsers.length})</h2>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">جاري التحميل...</div>
          ) : regularUsers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {search ? "لا توجد نتائج" : "لا يوجد عملاء مسجلون بعد"}
            </div>
          ) : (
            <div className="divide-y divide-gray-800">
              {regularUsers.map((u) => (
                <UserRow
                  key={u.id}
                  user={u}
                  isCurrentUser={u.id === currentUser?.id}
                  onPromote={() =>
                    setConfirmRole({ id: u.id, name: u.name, newRole: "admin" })
                  }
                  onDemote={() => {}}
                  onDelete={() => setConfirmDelete(u.id)}
                  formatDate={formatDate}
                  formatDateTime={formatDateTime}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Confirm Role Change Modal */}
      {confirmRole && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" dir="rtl">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${confirmRole.newRole === "admin" ? "bg-yellow-600/20" : "bg-gray-700/50"}`}>
              {confirmRole.newRole === "admin" ? (
                <Crown className="w-7 h-7 text-yellow-400" />
              ) : (
                <ShieldOff className="w-7 h-7 text-gray-400" />
              )}
            </div>
            <h3 className="text-lg font-bold text-white text-center mb-2">
              {confirmRole.newRole === "admin" ? "ترقية إلى مدير" : "إزالة صلاحيات المدير"}
            </h3>
            <p className="text-gray-400 text-sm text-center mb-6">
              {confirmRole.newRole === "admin"
                ? `هل تريد منح ${confirmRole.name || "هذا المستخدم"} صلاحيات المدير الكاملة؟`
                : `هل تريد إزالة صلاحيات المدير من ${confirmRole.name || "هذا المستخدم"}؟`}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmRole(null)}
                className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium text-sm transition-colors"
              >
                إلغاء
              </button>
              <button
                onClick={() =>
                  updateRoleMutation.mutate({ id: confirmRole.id, role: confirmRole.newRole })
                }
                disabled={updateRoleMutation.isPending}
                className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-colors ${
                  confirmRole.newRole === "admin"
                    ? "bg-yellow-600 hover:bg-yellow-500 text-white"
                    : "bg-gray-600 hover:bg-gray-500 text-white"
                }`}
              >
                {updateRoleMutation.isPending ? "جاري..." : "تأكيد"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete !== null && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" dir="rtl">
          <div className="bg-gray-900 border border-red-900/50 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="w-14 h-14 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-7 h-7 text-red-400" />
            </div>
            <h3 className="text-lg font-bold text-white text-center mb-2">حذف المستخدم</h3>
            <p className="text-gray-400 text-sm text-center mb-6">
              هل أنت متأكد من حذف هذا المستخدم؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium text-sm transition-colors"
              >
                إلغاء
              </button>
              <button
                onClick={() => deleteMutation.mutate({ id: confirmDelete })}
                disabled={deleteMutation.isPending}
                className="flex-1 py-2.5 bg-red-700 hover:bg-red-600 text-white rounded-xl font-medium text-sm transition-colors"
              >
                {deleteMutation.isPending ? "جاري الحذف..." : "حذف"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function UserRow({
  user,
  isCurrentUser,
  onPromote,
  onDemote,
  onDelete,
  formatDate,
  formatDateTime,
}: {
  user: {
    id: number;
    name: string | null;
    email: string | null;
    role: "user" | "admin";
    loginMethod: string | null;
    createdAt: Date;
    lastSignedIn: Date;
  };
  isCurrentUser: boolean;
  onPromote: () => void;
  onDemote: () => void;
  onDelete: () => void;
  formatDate: (d: Date | string | null | undefined) => string;
  formatDateTime: (d: Date | string | null | undefined) => string;
}) {
  const isAdmin = user.role === "admin";

  return (
    <div className="px-5 py-4 hover:bg-gray-800/30 transition-colors">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isAdmin ? "bg-yellow-600/20" : "bg-blue-600/20"}`}>
          <span className={`font-bold text-sm ${isAdmin ? "text-yellow-400" : "text-blue-400"}`}>
            {user.name?.charAt(0)?.toUpperCase() || "?"}
          </span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white font-medium text-sm truncate">
              {user.name || "بدون اسم"}
            </span>
            {isCurrentUser && (
              <span className="text-xs bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded-full">أنت</span>
            )}
            <span className={`text-xs px-2 py-0.5 rounded-full ${isAdmin ? "bg-yellow-600/20 text-yellow-400" : "bg-gray-700 text-gray-400"}`}>
              {isAdmin ? "مدير" : "عميل"}
            </span>
          </div>

          <div className="flex items-center gap-1 mt-1">
            <Mail className="w-3 h-3 text-gray-500 flex-shrink-0" />
            <span className="text-gray-500 text-xs truncate">{user.email || "بدون بريد"}</span>
          </div>

          <div className="flex items-center gap-4 mt-1.5 flex-wrap">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-gray-600" />
              <span className="text-gray-600 text-xs">انضم: {formatDate(user.createdAt)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-gray-600" />
              <span className="text-gray-600 text-xs">آخر دخول: {formatDateTime(user.lastSignedIn)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        {!isCurrentUser && (
          <div className="flex items-center gap-2 flex-shrink-0">
            {isAdmin ? (
              <button
                onClick={onDemote}
                title="إزالة صلاحيات المدير"
                className="p-2 text-gray-500 hover:text-orange-400 hover:bg-orange-900/20 rounded-lg transition-colors"
              >
                <ShieldOff className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={onPromote}
                title="ترقية إلى مدير"
                className="p-2 text-gray-500 hover:text-yellow-400 hover:bg-yellow-900/20 rounded-lg transition-colors"
              >
                <Shield className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onDelete}
              title="حذف المستخدم"
              className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
