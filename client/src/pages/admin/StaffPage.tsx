import { useState, useMemo, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Users,
  Plus,
  Trash2,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Search,
  X,
  CheckCircle2,
  AlertTriangle,
  User,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Crown,
  Mail,
} from "lucide-react";
import { PERMISSIONS_BY_CATEGORY } from "../../../../shared/permissions";
import AdminLayout from "@/components/AdminLayout";

// ─── Types ───────────────────────────────────────────────────────────────────

interface StaffMember {
  id: number;
  userId: number;
  displayName: string;
  phone: string | null;
  isActive: number;
  permissions: string[];
  userName: string | null;
  userEmail: string | null;
  userRole: string | null;
}

// ─── Permission Bucket Component ─────────────────────────────────────────────

function PermissionBucket({
  selectedPermissions,
  onChange,
}: {
  selectedPermissions: string[];
  onChange: (perms: string[]) => void;
}) {
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const addPermission = (key: string) => {
    if (!selectedPermissions.includes(key)) {
      onChange([...selectedPermissions, key]);
    }
  };

  const removePermission = (key: string) => {
    onChange(selectedPermissions.filter((p) => p !== key));
  };

  const selectedDefs = PERMISSIONS_BY_CATEGORY.flatMap((c) =>
    c.permissions.filter((p) => selectedPermissions.includes(p.key))
  );

  return (
    <div className="flex flex-col gap-4 md:flex-row">
      {/* Available permissions */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-400 mb-2">الصلاحيات المتاحة</p>
        <div className="border border-gray-700 rounded-xl overflow-hidden divide-y divide-gray-700">
          {PERMISSIONS_BY_CATEGORY.map(({ category, permissions }) => {
            const isOpen = expandedCategories[category] ?? true;
            const availableInCat = permissions.filter(
              (p) => !selectedPermissions.includes(p.key)
            );
            return (
              <div key={category}>
                <button
                  type="button"
                  onClick={() => toggleCategory(category)}
                  className="w-full flex items-center justify-between px-3 py-2 bg-gray-800 hover:bg-gray-750 text-sm font-medium text-gray-300"
                >
                  <span>{category}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded-full">
                      {availableInCat.length}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    )}
                  </div>
                </button>
                {isOpen && (
                  <div className="divide-y divide-gray-800">
                    {permissions.map((perm) => {
                      const isSelected = selectedPermissions.includes(perm.key);
                      return (
                        <div
                          key={perm.key}
                          className={`flex items-center justify-between px-3 py-2 text-sm transition-colors ${
                            isSelected
                              ? "opacity-30 bg-gray-900"
                              : "hover:bg-gray-800/60 cursor-pointer bg-gray-900"
                          }`}
                          onClick={() => !isSelected && addPermission(perm.key)}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {perm.isDangerous ? (
                              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
                            )}
                            <span className="truncate text-gray-300">{perm.label}</span>
                          </div>
                          {!isSelected && (
                            <Plus className="w-4 h-4 text-blue-400 shrink-0 ml-2" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected permissions bucket */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-400 mb-2">
          صلاحيات الموظف{" "}
          <span className="text-xs bg-blue-600/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full mr-1">
            {selectedPermissions.length}
          </span>
        </p>
        <div className="border border-gray-700 rounded-xl min-h-[200px] p-2 flex flex-col gap-1.5 bg-gray-900/50">
          {selectedDefs.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-500 text-sm py-8">
              اضغط على صلاحية لإضافتها
            </div>
          ) : (
            <>
              {selectedDefs.filter((p) => !p.isDangerous).map((perm) => (
                <div
                  key={perm.key}
                  className="flex items-center justify-between bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-1.5 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
                    <span className="text-gray-200">{perm.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePermission(perm.key)}
                    className="text-gray-500 hover:text-red-400 transition-colors ml-2"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {selectedDefs.filter((p) => p.isDangerous).length > 0 && (
                <>
                  <div className="text-xs text-red-400 font-medium px-1 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    صلاحيات متقدمة
                  </div>
                  {selectedDefs.filter((p) => p.isDangerous).map((perm) => (
                    <div
                      key={perm.key}
                      className="flex items-center justify-between bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-1.5 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                        <span className="text-gray-200">{perm.label}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePermission(perm.key)}
                        className="text-gray-500 hover:text-red-400 transition-colors ml-2"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Add Staff Dialog ─────────────────────────────────────────────────────────

function AddStaffDialog({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [userId, setUserId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);

  const { data: users } = trpc.users.list.useQuery(undefined, { enabled: open });

  const createMutation = trpc.staff.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الموظف بنجاح");
      onSuccess();
      onClose();
      setUserId("");
      setDisplayName("");
      setUserSearch("");
      setPermissions([]);
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  // Filter users by name or email
  const filteredUsers = useMemo(() => {
    if (!users) return [];
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name ?? "").toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const handleSubmit = () => {
    if (!userId || !displayName) {
      toast.error("يرجى اختيار مستخدم وتعبئة الاسم");
      return;
    }
    createMutation.mutate({
      userId: Number(userId),
      displayName,
      permissions,
    });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" dir="rtl">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            إضافة موظف جديد
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* User search + select */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">اختر المستخدم *</label>
            {/* Search box */}
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="ابحث بالاسم أو الإيميل..."
                className="w-full bg-gray-800 border border-gray-700 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
              />
            </div>
            {/* Users list */}
            <div className="border border-gray-700 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
              {!users ? (
                <div className="text-center py-4 text-gray-500 text-sm">جاري التحميل...</div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-4 text-gray-500 text-sm">لا توجد نتائج</div>
              ) : (
                filteredUsers.map((u) => {
                  const isSelected = userId === String(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setUserId(String(u.id));
                        if (!displayName) setDisplayName(u.name ?? "");
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors text-right border-b border-gray-800 last:border-0 ${
                        isSelected
                          ? "bg-blue-600/20 border-blue-500/30"
                          : "hover:bg-gray-800"
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        u.role === "admin" ? "bg-yellow-600/20" : "bg-blue-600/20"
                      }`}>
                        {u.role === "admin" ? (
                          <Crown className="w-4 h-4 text-yellow-400" />
                        ) : (
                          <User className="w-4 h-4 text-blue-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 text-right">
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${isSelected ? "text-blue-300" : "text-white"}`}>
                            {u.name ?? "بدون اسم"}
                          </span>
                          {u.role === "admin" && (
                            <span className="text-xs bg-yellow-600/20 text-yellow-400 border border-yellow-500/30 px-1.5 py-0.5 rounded-full">
                              مدير
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                          <Mail className="w-3 h-3" />
                          <span dir="ltr">{u.email ?? "—"}</span>
                        </div>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Display name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-300">الاسم المعروض *</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="اسم الموظف كما سيظهر في النظام"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>

          {/* Permissions */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">الصلاحيات</label>
            <PermissionBucket
              selectedPermissions={permissions}
              onChange={setPermissions}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-800">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium text-sm transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold text-sm transition-colors"
          >
            {createMutation.isPending ? "جاري الإضافة..." : "إضافة الموظف"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Edit Permissions Dialog ──────────────────────────────────────────────────

function EditPermissionsDialog({
  member,
  open,
  onClose,
  onSuccess,
}: {
  member: StaffMember | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [permissions, setPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (member) setPermissions(member.permissions);
  }, [member]);

  const setPermsMutation = trpc.staff.setPermissions.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ الصلاحيات");
      onSuccess();
      onClose();
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  if (!member || !open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" dir="rtl">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            تعديل صلاحيات — {member.displayName}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <PermissionBucket
            selectedPermissions={permissions}
            onChange={setPermissions}
          />
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-800">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium text-sm transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={() => setPermsMutation.mutate({ staffId: member.id, permissions })}
            disabled={setPermsMutation.isPending}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold text-sm transition-colors"
          >
            {setPermsMutation.isPending ? "جاري الحفظ..." : "حفظ الصلاحيات"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete Confirm Dialog ────────────────────────────────────────────────────

function DeleteConfirmDialog({
  member,
  onConfirm,
  onCancel,
  isPending,
}: {
  member: StaffMember | null;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  if (!member) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" dir="rtl">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
        <div className="w-14 h-14 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trash2 className="w-7 h-7 text-red-400" />
        </div>
        <h3 className="text-lg font-bold text-white text-center mb-2">حذف الموظف</h3>
        <p className="text-gray-400 text-sm text-center mb-6">
          هل أنت متأكد من حذف الموظف «{member.displayName}»؟ سيتم حذف جميع صلاحياته أيضاً.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium text-sm transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl font-bold text-sm transition-colors"
          >
            {isPending ? "جاري الحذف..." : "حذف"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function StaffPage() {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editMember, setEditMember] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);

  const { data: staffList = [], refetch } = trpc.staff.list.useQuery();

  const toggleMutation = trpc.staff.toggleActive.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الحالة");
      refetch();
    },
  });

  const deleteMutation = trpc.staff.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الموظف");
      setDeleteTarget(null);
      refetch();
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const filtered = useMemo(
    () =>
      (staffList as StaffMember[]).filter(
        (m) =>
          m.displayName.includes(search) ||
          (m.userName ?? "").toLowerCase().includes(search.toLowerCase()) ||
          (m.userEmail ?? "").toLowerCase().includes(search.toLowerCase())
      ),
    [staffList, search]
  );

  const totalActive = (staffList as StaffMember[]).filter((m) => m.isActive).length;
  const totalDisabled = (staffList as StaffMember[]).filter((m) => !m.isActive).length;

  return (
    <AdminLayout>
      <div className="space-y-5" dir="rtl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link
                href="/admin"
                className="flex items-center gap-1 text-gray-400 hover:text-white text-sm transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                لوحة التحكم
              </Link>
            </div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-400" />
              إدارة الموظفين
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              إضافة الموظفين وتخصيص صلاحياتهم
            </p>
          </div>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            إضافة موظف
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{(staffList as StaffMember[]).length}</p>
              <p className="text-sm text-gray-400">إجمالي</p>
            </div>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-green-600/20 rounded-lg flex items-center justify-center">
              <ToggleRight className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-400">{totalActive}</p>
              <p className="text-sm text-gray-400">نشط</p>
            </div>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-red-600/20 rounded-lg flex items-center justify-center">
              <ToggleLeft className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-400">{totalDisabled}</p>
              <p className="text-sm text-gray-400">معطّل</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم أو الإيميل..."
            className="w-full bg-gray-900 border border-gray-800 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>

        {/* Staff list */}
        {filtered.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-xl py-16 text-center text-gray-500">
            {(staffList as StaffMember[]).length === 0
              ? "لا يوجد موظفون بعد. اضغط على «إضافة موظف» للبدء."
              : "لا توجد نتائج مطابقة للبحث."}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((member) => (
              <div
                key={member.id}
                className={`bg-gray-900 border border-gray-800 rounded-xl p-4 transition-opacity ${
                  !member.isActive ? "opacity-60" : ""
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {/* Avatar + info */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      member.userRole === "admin" ? "bg-yellow-600/20" : "bg-blue-600/20"
                    }`}>
                      {member.userRole === "admin" ? (
                        <Crown className="w-5 h-5 text-yellow-400" />
                      ) : (
                        <User className="w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white">{member.displayName}</span>
                        {member.userRole === "admin" && (
                          <span className="text-xs bg-yellow-600/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full">
                            مدير
                          </span>
                        )}
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${
                          member.isActive
                            ? "bg-green-500/10 text-green-400 border-green-500/30"
                            : "bg-gray-700/50 text-gray-400 border-gray-600/30"
                        }`}>
                          {member.isActive ? "نشط" : "معطّل"}
                        </span>
                      </div>
                      {member.userEmail && (
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                          <Mail className="w-3 h-3" />
                          <span dir="ltr">{member.userEmail}</span>
                        </div>
                      )}
                      {member.userName && member.userName !== member.displayName && (
                        <div className="text-xs text-gray-500 mt-0.5">
                          {member.userName}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Permissions summary */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap gap-1">
                      {member.permissions.length === 0 ? (
                        <span className="text-xs text-gray-500">لا توجد صلاحيات</span>
                      ) : (
                        member.permissions.slice(0, 5).map((p) => {
                          const def = PERMISSIONS_BY_CATEGORY.flatMap((c) => c.permissions).find(
                            (x) => x.key === p
                          );
                          return (
                            <span
                              key={p}
                              className={`text-xs px-2 py-0.5 rounded-full border ${
                                def?.isDangerous
                                  ? "bg-red-500/10 text-red-400 border-red-500/30"
                                  : "bg-green-500/10 text-green-400 border-green-500/30"
                              }`}
                            >
                              {def?.label ?? p}
                            </span>
                          );
                        })
                      )}
                      {member.permissions.length > 5 && (
                        <span className="text-xs bg-gray-700/50 text-gray-400 border border-gray-600/30 px-2 py-0.5 rounded-full">
                          +{member.permissions.length - 5}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setEditMember(member)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs font-medium transition-colors border border-gray-700"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                      الصلاحيات
                    </button>
                    <button
                      onClick={() =>
                        toggleMutation.mutate({
                          id: member.id,
                          isActive: member.isActive ? 0 : 1,
                        })
                      }
                      title={member.isActive ? "تعطيل" : "تفعيل"}
                      className="p-1.5 hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      {member.isActive ? (
                        <ToggleRight className="w-5 h-5 text-green-400" />
                      ) : (
                        <ToggleLeft className="w-5 h-5 text-gray-500" />
                      )}
                    </button>
                    <button
                      onClick={() => setDeleteTarget(member)}
                      className="p-1.5 hover:bg-red-900/30 text-gray-500 hover:text-red-400 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Dialogs */}
        <AddStaffDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onSuccess={refetch}
        />

        <EditPermissionsDialog
          member={editMember}
          open={!!editMember}
          onClose={() => setEditMember(null)}
          onSuccess={refetch}
        />

        <DeleteConfirmDialog
          member={deleteTarget}
          onConfirm={() => deleteTarget && deleteMutation.mutate({ id: deleteTarget.id })}
          onCancel={() => setDeleteTarget(null)}
          isPending={deleteMutation.isPending}
        />
      </div>
    </AdminLayout>
  );
}
