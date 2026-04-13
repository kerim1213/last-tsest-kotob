import { useState } from "react";
import { trpc } from "@/lib/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Link } from "wouter";
import {
  ArrowRight,
  UserCog,
  Crown,
  Clock,
  CheckCircle2,
  Plus,
  Trash2,
  ShieldCheck,
  Mail,
  User,
  ChevronDown,
  ChevronUp,
  ToggleLeft,
  ToggleRight,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { ALL_PERMISSIONS, PERMISSIONS_BY_CATEGORY } from "@shared/permissions";

// ── Permission selector component ──
function PermissionSelector({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (perms: string[]) => void;
}) {
  const toggle = (key: string) => {
    onChange(
      selected.includes(key) ? selected.filter((p) => p !== key) : [...selected, key]
    );
  };
  return (
    <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
      {PERMISSIONS_BY_CATEGORY.map(({ category, permissions }) => (
        <div key={category}>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
            {category}
          </p>
          <div className="grid grid-cols-1 gap-1">
            {permissions.map((p) => (
              <label
                key={p.key}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
                  selected.includes(p.key)
                    ? "bg-blue-600/20 border border-blue-500/40 text-white"
                    : "bg-gray-800 border border-gray-700 text-gray-300 hover:border-gray-500"
                }`}
              >
                <input
                  type="checkbox"
                  className="accent-blue-500"
                  checked={selected.includes(p.key)}
                  onChange={() => toggle(p.key)}
                />
                <span>{p.label}</span>
                {p.isDangerous && (
                  <span className="ml-auto text-xs text-red-400 bg-red-900/30 px-1.5 py-0.5 rounded">
                    خطر
                  </span>
                )}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Add pending email form ──
function AddPendingForm({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);

  const utils = trpc.useUtils();
  const addMutation = trpc.staff.addPending.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الإيميل — سيصبح موظفاً عند تسجيل الدخول");
      utils.staff.listPending.invalidate();
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 space-y-4">
      <h3 className="text-white font-bold text-lg flex items-center gap-2">
        <Mail className="w-5 h-5 text-blue-400" />
        إضافة موظف بالإيميل
      </h3>
      <p className="text-gray-400 text-sm">
        عند تسجيل هذا الشخص دخوله بنفس الإيميل، سيصبح موظفاً تلقائياً بالصلاحيات المحددة.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-gray-400 text-xs mb-1 block">الاسم</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="اسم الموظف"
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>
        <div>
          <label className="text-gray-400 text-xs mb-1 block">الإيميل</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@email.com"
            dir="ltr"
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="text-gray-400 text-xs mb-2 block">الصلاحيات</label>
        <PermissionSelector selected={permissions} onChange={setPermissions} />
      </div>
      <div className="flex gap-3 pt-2">
        <button
          onClick={() => addMutation.mutate({ email, displayName, permissions })}
          disabled={!email || !displayName || addMutation.isPending}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-xl font-semibold transition-colors text-sm"
        >
          {addMutation.isPending ? "جاري الإضافة..." : "إضافة"}
        </button>
        <button
          onClick={onClose}
          className="px-5 bg-gray-700 hover:bg-gray-600 text-white py-2.5 rounded-xl font-semibold transition-colors text-sm"
        >
          إلغاء
        </button>
      </div>
    </div>
  );
}

// ── Edit permissions for existing staff ──
function EditPermissionsModal({
  staffId,
  staffName,
  currentPermissions,
  onClose,
}: {
  staffId: number;
  staffName: string;
  currentPermissions: string[];
  onClose: () => void;
}) {
  const [permissions, setPermissions] = useState<string[]>(currentPermissions);
  const utils = trpc.useUtils();
  const setMutation = trpc.staff.setPermissions.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الصلاحيات");
      utils.staff.list.invalidate();
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md space-y-4">
        <h3 className="text-white font-bold text-lg">
          تعديل صلاحيات: {staffName}
        </h3>
        <PermissionSelector selected={permissions} onChange={setPermissions} />
        <div className="flex gap-3 pt-2">
          <button
            onClick={() => setMutation.mutate({ staffId, permissions })}
            disabled={setMutation.isPending}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-xl font-semibold transition-colors text-sm"
          >
            {setMutation.isPending ? "جاري الحفظ..." : "حفظ"}
          </button>
          <button
            onClick={onClose}
            className="px-5 bg-gray-700 hover:bg-gray-600 text-white py-2.5 rounded-xl font-semibold transition-colors text-sm"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Edit pending permissions ──
function EditPendingPermissionsModal({
  id,
  displayName,
  currentPermissions,
  onClose,
}: {
  id: number;
  displayName: string;
  currentPermissions: string[];
  onClose: () => void;
}) {
  const [permissions, setPermissions] = useState<string[]>(currentPermissions);
  const utils = trpc.useUtils();
  const updateMutation = trpc.staff.updatePendingPermissions.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الصلاحيات");
      utils.staff.listPending.invalidate();
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md space-y-4">
        <h3 className="text-white font-bold text-lg">
          تعديل صلاحيات: {displayName}
        </h3>
        <PermissionSelector selected={permissions} onChange={setPermissions} />
        <div className="flex gap-3 pt-2">
          <button
            onClick={() => updateMutation.mutate({ id, permissions })}
            disabled={updateMutation.isPending}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-xl font-semibold transition-colors text-sm"
          >
            {updateMutation.isPending ? "جاري الحفظ..." : "حفظ"}
          </button>
          <button
            onClick={onClose}
            className="px-5 bg-gray-700 hover:bg-gray-600 text-white py-2.5 rounded-xl font-semibold transition-colors text-sm"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ──
type Tab = "admins" | "staff" | "pending";

export default function AdminTeam() {
  const [activeTab, setActiveTab] = useState<Tab>("staff");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAddAdminForm, setShowAddAdminForm] = useState(false);
  const [adminSearch, setAdminSearch] = useState("");
  const [editStaff, setEditStaff] = useState<{
    id: number;
    name: string;
    permissions: string[];
  } | null>(null);
  const [editPending, setEditPending] = useState<{
    id: number;
    displayName: string;
    permissions: string[];
  } | null>(null);

  const { data: staffList = [], isLoading: loadingStaff } = trpc.staff.list.useQuery();
  const { data: pendingList = [], isLoading: loadingPending } = trpc.staff.listPending.useQuery();
  const { data: allUsers = [], isLoading: loadingUsers } = trpc.users.list.useQuery();

  const utils = trpc.useUtils();

  const toggleMutation = trpc.staff.toggleActive.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الحالة");
      utils.staff.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.staff.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الموظف");
      utils.staff.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const deletePendingMutation = trpc.staff.deletePending.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الإيميل");
      utils.staff.listPending.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const admins = allUsers.filter((u) => u.role === "admin");
  const nonAdmins = allUsers.filter((u) => u.role !== "admin");
  const filteredNonAdmins = nonAdmins.filter((u) =>
    (u.name || "").toLowerCase().includes(adminSearch.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(adminSearch.toLowerCase())
  );
  const promoteAdminMutation = trpc.users.updateRole.useMutation({
    onSuccess: () => {
      toast.success("تم ترقية المستخدم إلى مدير");
      utils.users.list.invalidate();
      setAdminSearch("");
    },
    onError: (e) => toast.error(e.message),
  });
  const demoteAdminMutation = trpc.users.updateRole.useMutation({
    onSuccess: () => {
      toast.success("تم إزالة صلاحيات المدير");
      utils.users.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });
  const activeStaff = staffList.filter((s) => s.isActive === 1);
  const disabledStaff = staffList.filter((s) => s.isActive === 0);
  const pendingNotActivated = pendingList.filter((p) => !p.activatedAt);

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "admins", label: "المدراء", count: admins.length },
    { key: "staff", label: "الموظفون", count: staffList.length },
    { key: "pending", label: "في الانتظار", count: pendingNotActivated.length },
  ];

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin">
              <button className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors">
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">إدارة الفريق</h1>
              <p className="text-gray-400 text-sm">
                {staffList.length} موظف · {admins.length} مدير · {pendingNotActivated.length} في الانتظار
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-semibold transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            إضافة موظف
          </button>
        </div>

        {/* Add form */}
        {showAddForm && <AddPendingForm onClose={() => setShowAddForm(false)} />}

        {/* Tabs */}
        <div className="flex gap-2 bg-gray-900 p-1 rounded-xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                activeTab === tab.key
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.key ? "bg-blue-500" : "bg-gray-700"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Admins Tab ── */}
        {activeTab === "admins" && (
          <div className="space-y-4">
            {/* Add Admin Button */}
            <div className="flex justify-end">
              <button
                onClick={() => { setShowAddAdminForm((v) => !v); setAdminSearch(""); }}
                className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2.5 rounded-xl font-semibold transition-colors text-sm"
              >
                <Crown className="w-4 h-4" />
                {showAddAdminForm ? "إغلاق" : "إضافة مدير"}
              </button>
            </div>
            {/* Add Admin Search Form */}
            {showAddAdminForm && (
              <div className="bg-gray-900 border border-yellow-500/30 rounded-2xl p-4 space-y-3">
                <p className="text-yellow-400 font-semibold text-sm flex items-center gap-2">
                  <Crown className="w-4 h-4" />
                  ابحث عن مستخدم مسجّل لترقيته إلى مدير
                </p>
                <input
                  type="text"
                  placeholder="ابحث بالاسم أو الإيميل..."
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-yellow-500"
                />
                {adminSearch.length > 0 && (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {filteredNonAdmins.length === 0 ? (
                      <p className="text-gray-500 text-sm text-center py-4">لا توجد نتائج</p>
                    ) : (
                      filteredNonAdmins.map((u) => (
                        <div key={u.id} className="flex items-center gap-3 bg-gray-800 rounded-xl p-3">
                          <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-gray-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium truncate">{u.name || "بدون اسم"}</p>
                            <p className="text-gray-400 text-xs truncate" dir="ltr">{u.email || "—"}</p>
                          </div>
                          <button
                            onClick={() => {
                              if (confirm(`ترقية "${u.name || u.email}" إلى مدير؟`)) {
                                promoteAdminMutation.mutate({ id: u.id, role: "admin" });
                              }
                            }}
                            disabled={promoteAdminMutation.isPending}
                            className="flex-shrink-0 text-xs bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-semibold transition-colors"
                          >
                            ترقية
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
            {/* Admins List */}
            {loadingUsers ? (
              <p className="text-gray-400 text-center py-10">جاري التحميل...</p>
            ) : admins.length === 0 ? (
              <p className="text-gray-400 text-center py-10">لا يوجد مدراء</p>
            ) : (
              <div className="space-y-3">
                {admins.map((admin) => (
                  <div
                    key={admin.id}
                    className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center gap-4"
                  >
                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center flex-shrink-0">
                      <Crown className="w-5 h-5 text-yellow-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold truncate">{admin.name || "بدون اسم"}</p>
                      <p className="text-gray-400 text-sm truncate" dir="ltr">{admin.email || "—"}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2.5 py-1 rounded-full font-semibold">
                        مدير
                      </span>
                      <button
                        onClick={() => {
                          if (confirm(`إزالة صلاحيات المدير من "${admin.name || admin.email}"؟`)) {
                            demoteAdminMutation.mutate({ id: admin.id, role: "user" });
                          }
                        }}
                        disabled={demoteAdminMutation.isPending}
                        className="text-xs text-red-400 hover:text-red-300 border border-red-800 hover:border-red-600 px-2.5 py-1 rounded-full transition-colors disabled:opacity-50"
                      >
                        إزالة
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Staff Tab ── */}
        {activeTab === "staff" && (
          <div className="space-y-4">
            {loadingStaff ? (
              <p className="text-gray-400 text-center py-10">جاري التحميل...</p>
            ) : staffList.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <UserCog className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>لا يوجد موظفون بعد</p>
                <p className="text-sm mt-1">أضف موظفاً بالإيميل من الزر أعلاه</p>
              </div>
            ) : (
              <>
                {activeStaff.length > 0 && (
                  <div>
                    <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                      نشط ({activeStaff.length})
                    </p>
                    <div className="space-y-3">
                      {activeStaff.map((member) => (
                        <StaffCard
                          key={member.id}
                          member={member}
                          onToggle={(id, val) => toggleMutation.mutate({ id, isActive: val })}
                          onDelete={(id) => {
                            if (confirm("هل تريد حذف هذا الموظف؟")) deleteMutation.mutate({ id });
                          }}
                          onEditPermissions={(id, name, perms) =>
                            setEditStaff({ id, name, permissions: perms })
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}
                {disabledStaff.length > 0 && (
                  <div>
                    <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                      معطّل ({disabledStaff.length})
                    </p>
                    <div className="space-y-3">
                      {disabledStaff.map((member) => (
                        <StaffCard
                          key={member.id}
                          member={member}
                          onToggle={(id, val) => toggleMutation.mutate({ id, isActive: val })}
                          onDelete={(id) => {
                            if (confirm("هل تريد حذف هذا الموظف؟")) deleteMutation.mutate({ id });
                          }}
                          onEditPermissions={(id, name, perms) =>
                            setEditStaff({ id, name, permissions: perms })
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ── Pending Tab ── */}
        {activeTab === "pending" && (
          <div className="space-y-3">
            {loadingPending ? (
              <p className="text-gray-400 text-center py-10">جاري التحميل...</p>
            ) : pendingList.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>لا توجد إيميلات في الانتظار</p>
              </div>
            ) : (
              pendingList.map((p) => {
                let perms: string[] = [];
                try { perms = JSON.parse(p.permissions); } catch {}
                const isActivated = !!p.activatedAt;
                return (
                  <div
                    key={p.id}
                    className={`bg-gray-900 border rounded-2xl p-4 space-y-3 ${
                      isActivated ? "border-green-500/30" : "border-gray-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isActivated
                            ? "bg-green-500/20 border border-green-500/40"
                            : "bg-gray-800 border border-gray-700"
                        }`}
                      >
                        {isActivated ? (
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                        ) : (
                          <Clock className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold">{p.displayName}</p>
                        <p className="text-gray-400 text-sm" dir="ltr">{p.email}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {isActivated ? (
                          <>
                            <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2.5 py-1 rounded-full">
                              مفعّل
                            </span>
                            <button
                              onClick={() => {
                                if (confirm(`هل تريد إزالة "${p.displayName}" من قائمة الانتظار؟\nملاحظة: الموظف مفعّل بالفعل — لإزالة صلاحياته اذهب لتبويب الموظفين.`))
                                  deletePendingMutation.mutate({ id: p.id });
                              }}
                              className="p-2 rounded-lg bg-gray-800 hover:bg-red-900/40 text-gray-400 hover:text-red-400 transition-colors"
                              title="إزالة من القائمة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setEditPending({ id: p.id, displayName: p.displayName, permissions: perms })}
                              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-blue-400 transition-colors"
                              title="تعديل الصلاحيات"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm("حذف هذا الإيميل من القائمة؟"))
                                  deletePendingMutation.mutate({ id: p.id });
                              }}
                              className="p-2 rounded-lg bg-gray-800 hover:bg-red-900/40 text-gray-400 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    {perms.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {perms.slice(0, 4).map((key) => {
                          const def = ALL_PERMISSIONS.find((p) => p.key === key);
                          return (
                            <span
                              key={key}
                              className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full border border-gray-700"
                            >
                              {def?.label ?? key}
                            </span>
                          );
                        })}
                        {perms.length > 4 && (
                          <span className="text-xs text-gray-500">+{perms.length - 4}</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Edit permissions modals */}
      {editStaff && (
        <EditPermissionsModal
          staffId={editStaff.id}
          staffName={editStaff.name}
          currentPermissions={editStaff.permissions}
          onClose={() => setEditStaff(null)}
        />
      )}
      {editPending && (
        <EditPendingPermissionsModal
          id={editPending.id}
          displayName={editPending.displayName}
          currentPermissions={editPending.permissions}
          onClose={() => setEditPending(null)}
        />
      )}
    </AdminLayout>
  );
}

// ── Staff card ──
function StaffCard({
  member,
  onToggle,
  onDelete,
  onEditPermissions,
}: {
  member: {
    id: number;
    displayName: string;
    isActive: number;
    userEmail?: string | null;
    userName?: string | null;
    permissions: string[];
  };
  onToggle: (id: number, val: number) => void;
  onDelete: (id: number) => void;
  onEditPermissions: (id: number, name: string, perms: string[]) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const isActive = member.isActive === 1;

  return (
    <div
      className={`bg-gray-900 border rounded-2xl overflow-hidden transition-colors ${
        isActive ? "border-gray-800" : "border-gray-800/50 opacity-60"
      }`}
    >
      <div className="p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center flex-shrink-0">
          <User className="w-5 h-5 text-blue-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold truncate">{member.displayName}</p>
          <p className="text-gray-400 text-sm truncate" dir="ltr">
            {member.userEmail || "—"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => onEditPermissions(member.id, member.displayName, member.permissions)}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-blue-400 transition-colors"
            title="تعديل الصلاحيات"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggle(member.id, isActive ? 0 : 1)}
            className={`p-2 rounded-lg transition-colors ${
              isActive
                ? "bg-green-500/20 text-green-400 hover:bg-red-900/30 hover:text-red-400"
                : "bg-gray-800 text-gray-500 hover:bg-green-900/30 hover:text-green-400"
            }`}
            title={isActive ? "تعطيل" : "تفعيل"}
          >
            {isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onDelete(member.id)}
            className="p-2 rounded-lg bg-gray-800 hover:bg-red-900/40 text-gray-400 hover:text-red-400 transition-colors"
            title="حذف"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-800 pt-3">
          {member.permissions.length === 0 ? (
            <p className="text-gray-500 text-sm">لا توجد صلاحيات مخصصة</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {member.permissions.map((key) => {
                const def = ALL_PERMISSIONS.find((p) => p.key === key);
                return (
                  <span
                    key={key}
                    className={`text-xs px-2.5 py-1 rounded-full border ${
                      def?.isDangerous
                        ? "bg-red-900/20 text-red-300 border-red-700/40"
                        : "bg-gray-800 text-gray-300 border-gray-700"
                    }`}
                  >
                    {def?.label ?? key}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
