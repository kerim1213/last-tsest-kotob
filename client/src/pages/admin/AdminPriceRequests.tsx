import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Link } from "wouter";
import {
  ArrowRight, Lock, CheckCircle, XCircle, Clock,
  Phone, Building2, User, MapPin, Briefcase,
  ChevronDown, ChevronUp, Loader2, Shield, ShieldOff,
  RefreshCw, Users, UserPlus, Search,
} from "lucide-react";
import { toast } from "sonner";

type Request = {
  id: number;
  userId: number | null;
  fullName: string;
  companyName: string;
  phone: string;
  city: string | null;
  businessType: string | null;
  notes: string | null;
  status: "pending" | "approved" | "rejected";
  reviewedBy: number | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type Approval = {
  id: number;
  userId: number;
  categoryId: number;
  requestId: number | null;
  grantedBy: number;
  isActive: number;
  createdAt: Date;
  updatedAt: Date;
};

function StatusBadge({ status }: { status: Request["status"] }) {
  if (status === "pending")
    return (
      <span className="flex items-center gap-1 text-xs bg-yellow-400/10 text-yellow-400 px-2 py-0.5 rounded-full border border-yellow-400/20">
        <Clock className="w-3 h-3" /> بانتظار المراجعة
      </span>
    );
  if (status === "approved")
    return (
      <span className="flex items-center gap-1 text-xs bg-green-400/10 text-green-400 px-2 py-0.5 rounded-full border border-green-400/20">
        <CheckCircle className="w-3 h-3" /> موافق عليه
      </span>
    );
  return (
    <span className="flex items-center gap-1 text-xs bg-red-400/10 text-red-400 px-2 py-0.5 rounded-full border border-red-400/20">
      <XCircle className="w-3 h-3" /> مرفوض
    </span>
  );
}

function ApproveModal({
  request,
  lockedCategories,
  onClose,
  onApprove,
  isPending,
}: {
  request: Request;
  lockedCategories: { id: number; name: string }[];
  onClose: () => void;
  onApprove: (categoryIds: number[]) => void;
  isPending: boolean;
}) {
  const [selected, setSelected] = useState<number[]>(lockedCategories.map((c) => c.id));

  const toggle = (id: number) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md p-6 space-y-5">
        <div>
          <h2 className="text-white font-bold text-lg">الموافقة على الطلب</h2>
          <p className="text-gray-400 text-sm mt-1">
            اختر الأقسام التي ستُفعَّل لـ <span className="text-white font-medium">{request.fullName}</span>
          </p>
        </div>

        {lockedCategories.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">لا توجد أقسام مقفلة حالياً</p>
        ) : (
          <div className="space-y-2">
            {lockedCategories.map((cat) => (
              <label
                key={cat.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-800 hover:bg-gray-750 cursor-pointer border border-gray-700 hover:border-orange-500/40 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(cat.id)}
                  onChange={() => toggle(cat.id)}
                  className="w-4 h-4 accent-orange-500"
                />
                <Lock className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <span className="text-white text-sm">{cat.name}</span>
              </label>
            ))}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors text-sm"
          >
            إلغاء
          </button>
          <button
            onClick={() => onApprove(selected)}
            disabled={isPending || selected.length === 0}
            className="flex-1 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-medium transition-colors text-sm flex items-center justify-center gap-2"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            موافقة
          </button>
        </div>
      </div>
    </div>
  );
}

function GrantNewUserModal({
  allUsers,
  lockedCategories,
  alreadyGrantedUserIds,
  onClose,
  onGrant,
  isGrantPending,
}: {
  allUsers: { id: number; name: string | null; email: string }[];
  lockedCategories: { id: number; name: string }[];
  alreadyGrantedUserIds: number[];
  onClose: () => void;
  onGrant: (userId: number, categoryIds: number[]) => void;
  isGrantPending: boolean;
}) {
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [selectedCats, setSelectedCats] = useState<number[]>(lockedCategories.map((c) => c.id));

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase();
    return allUsers.filter(
      (u) =>
        !alreadyGrantedUserIds.includes(u.id) &&
        (u.name?.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    );
  }, [search, allUsers, alreadyGrantedUserIds]);

  const toggleCat = (id: number) =>
    setSelectedCats((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div>
          <h2 className="text-white font-bold text-lg flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-orange-400" />
            منح صلاحية لعميل
          </h2>
          <p className="text-gray-400 text-sm mt-1">اختر العميل والأقسام التي ستُفعَّل له</p>
        </div>

        {/* User search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="ابحث عن عميل..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl py-2.5 pr-9 pl-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {filteredUsers.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-3">لا توجد نتائج</p>
          ) : (
            filteredUsers.map((u) => (
              <button
                key={u.id}
                onClick={() => setSelectedUser(u.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-right transition-colors border ${
                  selectedUser === u.id
                    ? "bg-orange-600/20 border-orange-500/50 text-white"
                    : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750"
                }`}
              >
                <User className="w-4 h-4 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{u.name || u.email}</p>
                  {u.name && <p className="text-xs text-gray-500 truncate">{u.email}</p>}
                </div>
                {selectedUser === u.id && <CheckCircle className="w-4 h-4 text-orange-400 flex-shrink-0" />}
              </button>
            ))
          )}
        </div>

        {/* Category selection */}
        {lockedCategories.length > 0 && (
          <div className="space-y-2">
            <p className="text-gray-400 text-xs font-medium">الأقسام المراد تفعيلها:</p>
            {lockedCategories.map((cat) => (
              <label
                key={cat.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-800 cursor-pointer border border-gray-700 hover:border-orange-500/40 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedCats.includes(cat.id)}
                  onChange={() => toggleCat(cat.id)}
                  className="w-4 h-4 accent-orange-500"
                />
                <Lock className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <span className="text-white text-sm">{cat.name}</span>
              </label>
            ))}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors text-sm"
          >
            إلغاء
          </button>
          <button
            onClick={() => selectedUser && onGrant(selectedUser, selectedCats)}
            disabled={isGrantPending || !selectedUser || selectedCats.length === 0}
            className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-medium transition-colors text-sm flex items-center justify-center gap-2"
          >
            {isGrantPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            منح الصلاحية
          </button>
        </div>
      </div>
    </div>
  );
}

function ManageAccessModal({
  userId,
  userName,
  lockedCategories,
  currentApprovals,
  onClose,
  onGrant,
  onRevoke,
  isGrantPending,
  isRevokePending,
}: {
  userId: number;
  userName: string;
  lockedCategories: { id: number; name: string }[];
  currentApprovals: number[];
  onClose: () => void;
  onGrant: (categoryIds: number[]) => void;
  onRevoke: (categoryIds: number[]) => void;
  isGrantPending: boolean;
  isRevokePending: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md p-6 space-y-5">
        <div>
          <h2 className="text-white font-bold text-lg">إدارة صلاحيات الأسعار</h2>
          <p className="text-gray-400 text-sm mt-1">
            العميل: <span className="text-white font-medium">{userName}</span>
          </p>
        </div>

        {lockedCategories.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">لا توجد أقسام مقفلة حالياً</p>
        ) : (
          <div className="space-y-2">
            {lockedCategories.map((cat) => {
              const isApproved = currentApprovals.includes(cat.id);
              return (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-800 border border-gray-700"
                >
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-orange-400" />
                    <span className="text-white text-sm">{cat.name}</span>
                  </div>
                  <button
                    onClick={() => isApproved ? onRevoke([cat.id]) : onGrant([cat.id])}
                    disabled={isGrantPending || isRevokePending}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                      isApproved
                        ? "bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-600/30"
                        : "bg-green-600/20 text-green-400 hover:bg-green-600/30 border border-green-600/30"
                    }`}
                  >
                    {isApproved ? (
                      <><ShieldOff className="w-3 h-3" /> إلغاء</>
                    ) : (
                      <><Shield className="w-3 h-3" /> منح</>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors text-sm"
        >
          إغلاق
        </button>
      </div>
    </div>
  );
}

export default function AdminPriceRequests() {
  const [activeTab, setActiveTab] = useState<"requests" | "approvals">("requests");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [approveModal, setApproveModal] = useState<Request | null>(null);
  const [manageModal, setManageModal] = useState<{ userId: number; userName: string } | null>(null);
  const [grantNewModal, setGrantNewModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "rejected">("pending");

  const utils = trpc.useUtils();

  const { data: requests = [], isLoading: reqLoading } = trpc.priceAccess.allRequests.useQuery();
  const { data: approvals = [], isLoading: appLoading } = trpc.priceAccess.allApprovals.useQuery();
  const { data: allCategories = [] } = trpc.categories.listAdmin.useQuery();
  const { data: allUsers = [] } = trpc.users.list.useQuery();

  const lockedCategories = allCategories
    .filter((c: any) => c.priceLocked === 1)
    .map((c: any) => ({ id: c.id, name: c.name }));

  const approveMutation = trpc.priceAccess.approveRequest.useMutation({
    onSuccess: () => {
      toast.success("تمت الموافقة وتفعيل الأسعار للعميل");
      utils.priceAccess.allRequests.invalidate();
      utils.priceAccess.allApprovals.invalidate();
      setApproveModal(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const rejectMutation = trpc.priceAccess.rejectRequest.useMutation({
    onSuccess: () => {
      toast.success("تم رفض الطلب");
      utils.priceAccess.allRequests.invalidate();
      setExpandedId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const grantMutation = trpc.priceAccess.grantAccess.useMutation({
    onSuccess: () => {
      toast.success("تم منح الصلاحية");
      utils.priceAccess.allApprovals.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const revokeMutation = trpc.priceAccess.revokeAccess.useMutation({
    onSuccess: () => {
      toast.success("تم إلغاء الصلاحية");
      utils.priceAccess.allApprovals.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const filteredRequests = (requests as Request[]).filter((r) =>
    filterStatus === "all" ? true : r.status === filterStatus
  );

  const pendingCount = (requests as Request[]).filter((r) => r.status === "pending").length;

  // Group approvals by userId
  const approvalsByUser = (approvals as Approval[]).reduce((acc, a) => {
    if (!acc[a.userId]) acc[a.userId] = [];
    acc[a.userId].push(a);
    return acc;
  }, {} as Record<number, Approval[]>);

  const getUserName = (userId: number) => {
    const u = allUsers.find((u: any) => u.id === userId);
    return u?.name || u?.email || `مستخدم #${userId}`;
  };

  const getUserApprovedCategoryIds = (userId: number) =>
    (approvalsByUser[userId] || []).filter((a) => a.isActive === 1).map((a) => a.categoryId);

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link href="/admin">
            <button className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors">
              <ArrowRight className="w-5 h-5" />
            </button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Lock className="w-5 h-5 text-orange-400" />
              صلاحيات الأسعار
            </h1>
            <p className="text-gray-400 text-sm">
              {pendingCount > 0 ? (
                <span className="text-yellow-400">{pendingCount} طلب بانتظار المراجعة</span>
              ) : (
                "إدارة طلبات تفعيل الأسعار"
              )}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 bg-gray-900 border border-gray-800 rounded-xl p-1">
          <button
            onClick={() => setActiveTab("requests")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              activeTab === "requests"
                ? "bg-orange-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            الطلبات
            {pendingCount > 0 && (
              <span className="bg-yellow-400 text-black text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("approvals")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              activeTab === "approvals"
                ? "bg-orange-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" />
            الصلاحيات الممنوحة
          </button>
        </div>

        {/* ===== REQUESTS TAB ===== */}
        {activeTab === "requests" && (
          <>
            {/* Filter */}
            <div className="flex gap-2 flex-wrap">
              {(["all", "pending", "approved", "rejected"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    filterStatus === s
                      ? "bg-orange-600 text-white"
                      : "bg-gray-800 text-gray-400 hover:text-white border border-gray-700"
                  }`}
                >
                  {s === "all" ? "الكل" : s === "pending" ? "بانتظار المراجعة" : s === "approved" ? "موافق عليه" : "مرفوض"}
                  {s === "pending" && pendingCount > 0 && (
                    <span className="mr-1.5 bg-yellow-400 text-black text-xs font-bold px-1 rounded-full">{pendingCount}</span>
                  )}
                </button>
              ))}
            </div>

            {reqLoading ? (
              <div className="text-center py-10 text-gray-400">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                جاري التحميل...
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <Lock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>لا توجد طلبات</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden"
                  >
                    {/* Summary row */}
                    <div
                      className="p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-800/50 transition-colors"
                      onClick={() => setExpandedId(expandedId === req.id ? null : req.id)}
                    >
                      <div className="w-10 h-10 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-orange-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-sm truncate">{req.fullName}</p>
                        <p className="text-gray-400 text-xs truncate">{req.companyName}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <StatusBadge status={req.status} />
                        {expandedId === req.id ? (
                          <ChevronUp className="w-4 h-4 text-gray-500" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-500" />
                        )}
                      </div>
                    </div>

                    {/* Expanded details */}
                    {expandedId === req.id && (
                      <div className="px-4 pb-4 space-y-4 border-t border-gray-800 pt-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-gray-800/50 rounded-xl p-3">
                            <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                              <Phone className="w-3 h-3" /> رقم الهاتف
                            </p>
                            <p className="text-white text-sm font-medium" dir="ltr">{req.phone}</p>
                          </div>
                          <div className="bg-gray-800/50 rounded-xl p-3">
                            <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                              <Building2 className="w-3 h-3" /> الشركة
                            </p>
                            <p className="text-white text-sm font-medium">{req.companyName}</p>
                          </div>
                          {req.city && (
                            <div className="bg-gray-800/50 rounded-xl p-3">
                              <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> المدينة
                              </p>
                              <p className="text-white text-sm">{req.city}</p>
                            </div>
                          )}
                          {req.businessType && (
                            <div className="bg-gray-800/50 rounded-xl p-3">
                              <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                                <Briefcase className="w-3 h-3" /> نوع النشاط
                              </p>
                              <p className="text-white text-sm">{req.businessType}</p>
                            </div>
                          )}
                        </div>

                        {req.notes && (
                          <div className="bg-gray-800/50 rounded-xl p-3">
                            <p className="text-gray-500 text-xs mb-1">ملاحظات</p>
                            <p className="text-gray-300 text-sm">{req.notes}</p>
                          </div>
                        )}

                        <p className="text-gray-600 text-xs">
                          تاريخ الطلب: {new Date(req.createdAt).toLocaleString("ar-SA")}
                          {req.userId && <span className="mr-3 text-blue-400">• مرتبط بحساب مسجّل (ID: {req.userId})</span>}
                        </p>

                        {/* Actions */}
                        {req.status === "pending" && (
                          <div className="flex gap-3">
                            <button
                              onClick={() => rejectMutation.mutate({ requestId: req.id })}
                              disabled={rejectMutation.isPending}
                              className="flex-1 py-2.5 rounded-xl bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-600/30 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                              {rejectMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                              رفض
                            </button>
                            {req.userId ? (
                              <button
                                onClick={() => setApproveModal(req)}
                                className="flex-1 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
                              >
                                <CheckCircle className="w-4 h-4" />
                                موافقة وتفعيل
                              </button>
                            ) : (
                              <div className="flex-1 py-2.5 rounded-xl bg-gray-700/50 text-gray-500 text-sm text-center border border-gray-700">
                                العميل غير مسجّل — يجب تسجيل الدخول أولاً
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== APPROVALS TAB ===== */}
        {activeTab === "approvals" && (
          <>
            {/* Grant new user button */}
            <div className="flex justify-end">
              <button
                onClick={() => setGrantNewModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                منح صلاحية لعميل
              </button>
            </div>
            {appLoading ? (
              <div className="text-center py-10 text-gray-400">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                جاري التحميل...
              </div>
            ) : Object.keys(approvalsByUser).length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>لا توجد صلاحيات ممنوحة بعد</p>
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(approvalsByUser).map(([userIdStr, userApprovals]) => {
                  const userId = parseInt(userIdStr);
                  const userName = getUserName(userId);
                  const activeApprovals = userApprovals.filter((a) => a.isActive === 1);
                  const approvedCategoryIds = getUserApprovedCategoryIds(userId);

                  return (
                    <div key={userId} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center">
                            <User className="w-4 h-4 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-white font-medium text-sm">{userName}</p>
                            <p className="text-gray-500 text-xs">
                              {activeApprovals.length} قسم مفعَّل من {lockedCategories.length}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setManageModal({ userId, userName })}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700 text-xs border border-gray-700 transition-colors"
                        >
                          <RefreshCw className="w-3 h-3" />
                          إدارة
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {lockedCategories.map((cat) => {
                          const isActive = approvedCategoryIds.includes(cat.id);
                          return (
                            <span
                              key={cat.id}
                              className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg border ${
                                isActive
                                  ? "bg-green-400/10 text-green-400 border-green-400/20"
                                  : "bg-gray-800 text-gray-600 border-gray-700"
                              }`}
                            >
                              {isActive ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              {cat.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Approve Modal */}
      {approveModal && (
        <ApproveModal
          request={approveModal}
          lockedCategories={lockedCategories}
          onClose={() => setApproveModal(null)}
          onApprove={(categoryIds) =>
            approveMutation.mutate({
              requestId: approveModal.id,
              userId: approveModal.userId!,
              categoryIds,
            })
          }
          isPending={approveMutation.isPending}
        />
      )}

      {/* Grant New User Modal */}
      {grantNewModal && (
        <GrantNewUserModal
          allUsers={allUsers as any[]}
          lockedCategories={lockedCategories}
          alreadyGrantedUserIds={Object.keys(approvalsByUser).map(Number)}
          onClose={() => setGrantNewModal(false)}
          onGrant={(userId, categoryIds) => {
            grantMutation.mutate(
              { userId, categoryIds },
              { onSuccess: () => setGrantNewModal(false) }
            );
          }}
          isGrantPending={grantMutation.isPending}
        />
      )}

      {/* Manage Access Modal */}
      {manageModal && (
        <ManageAccessModal
          userId={manageModal.userId}
          userName={manageModal.userName}
          lockedCategories={lockedCategories}
          currentApprovals={getUserApprovedCategoryIds(manageModal.userId)}
          onClose={() => setManageModal(null)}
          onGrant={(categoryIds) =>
            grantMutation.mutate({ userId: manageModal.userId, categoryIds })
          }
          onRevoke={(categoryIds) =>
            revokeMutation.mutate({ userId: manageModal.userId, categoryIds })
          }
          isGrantPending={grantMutation.isPending}
          isRevokePending={revokeMutation.isPending}
        />
      )}
    </AdminLayout>
  );
}
