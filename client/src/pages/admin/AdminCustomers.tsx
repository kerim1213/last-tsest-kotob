import { useState } from "react";
import { trpc } from "@/lib/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Link } from "wouter";
import {
  ArrowRight,
  Users,
  Search,
  Calendar,
  Mail,
  Trash2,
  Phone,
  UserCheck,
  UserX,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

export default function AdminCustomers() {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"registered" | "guests">("registered");

  const { data: allUsers = [], isLoading: loadingUsers } = trpc.users.list.useQuery();
  const { data: guestList = [], isLoading: loadingGuests } = trpc.users.listGuests.useQuery();
  const utils = trpc.useUtils();

  const deleteMutation = trpc.users.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف المستخدم");
      utils.users.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  // Only show regular users (not admins)
  const customers = allUsers.filter((u) => u.role === "user");

  const filteredRegistered = customers.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (u.name?.toLowerCase().includes(q) ?? false) ||
      (u.email?.toLowerCase().includes(q) ?? false) ||
      (u.phone?.toLowerCase().includes(q) ?? false)
    );
  });

  const filteredGuests = guestList.filter((g) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (g.customerName?.toLowerCase().includes(q) ?? false) ||
      (g.phone?.toLowerCase().includes(q) ?? false) ||
      (g.governorate?.toLowerCase().includes(q) ?? false)
    );
  });

  const isLoading = tab === "registered" ? loadingUsers : loadingGuests;

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();

    // ورقة العملاء المسجلين - نستخدم aoa_to_sheet لضمان وجود header دائماً
    const registeredRows: string[][] = [
      ["الاسم", "البريد الإلكتروني", "رقم الهاتف", "طريقة التسجيل", "تاريخ التسجيل"],
      ...customers.map((u) => [
        u.name || "",
        u.email || "",
        u.phone || "",
        u.loginMethod || "",
        new Date(u.createdAt).toLocaleDateString("ar-SA"),
      ]),
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(registeredRows);
    ws1["!cols"] = [{ wch: 25 }, { wch: 30 }, { wch: 20 }, { wch: 15 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws1, "العملاء المسجلون");

    // ورقة العملاء غير المسجلين - دائماً تُضاف حتى لو فارغة
    const guestRows: string[][] = [
      ["الاسم", "رقم الهاتف", "المحافظة", "تاريخ آخر طلب"],
      ...guestList.map((g) => [
        g.customerName || "",
        g.phone || "",
        g.governorate || "",
        new Date(g.createdAt).toLocaleDateString("ar-SA"),
      ]),
    ];
    const ws2 = XLSX.utils.aoa_to_sheet(guestRows);
    ws2["!cols"] = [{ wch: 25 }, { wch: 20 }, { wch: 20 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws2, "العملاء غير المسجلين");

    const today = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `قائمة-العملاء-${today}.xlsx`);
    toast.success(`تم تصدير ${customers.length} مسجّل و${guestList.length} غير مسجّل`);
  };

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
          <div className="flex-1">
            <h1 className="text-xl font-bold text-white">العملاء</h1>
            <p className="text-gray-400 text-sm">
              {customers.length} مسجّل · {guestList.length} غير مسجّل
            </p>
          </div>
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-700 hover:bg-green-600 text-white text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            تصدير Excel
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setTab("registered")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              tab === "registered"
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            <UserCheck className="w-4 h-4" />
            مسجّلون ({customers.length})
          </button>
          <button
            onClick={() => setTab("guests")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              tab === "guests"
                ? "bg-orange-600 text-white"
                : "bg-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            <UserX className="w-4 h-4" />
            غير مسجّلين ({guestList.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === "registered" ? "بحث بالاسم أو الإيميل أو الهاتف..." : "بحث بالاسم أو الهاتف أو المحافظة..."}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>

        {/* List */}
        {isLoading ? (
          <p className="text-gray-400 text-center py-10">جاري التحميل...</p>
        ) : tab === "registered" ? (
          filteredRegistered.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>{search ? "لا توجد نتائج" : "لا يوجد عملاء مسجّلون بعد"}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRegistered.map((customer) => (
                <div
                  key={customer.id}
                  className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center gap-4"
                >
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-400 font-bold text-sm">
                      {(customer.name || "؟").charAt(0).toUpperCase()}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold truncate">
                      {customer.name || "بدون اسم"}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-0.5">
                      {customer.email && (
                        <span className="text-gray-400 text-xs flex items-center gap-1" dir="ltr">
                          <Mail className="w-3 h-3" />
                          {customer.email}
                        </span>
                      )}
                      {customer.phone && (
                        <span className="text-green-400 text-xs flex items-center gap-1" dir="ltr">
                          <Phone className="w-3 h-3" />
                          {customer.phone}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-gray-500 text-xs flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(customer.createdAt).toLocaleDateString("ar-SA")}
                      </span>
                      {customer.loginMethod && (
                        <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full border border-gray-700">
                          {customer.loginMethod}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => {
                        if (confirm(`حذف العميل "${customer.name}"؟`))
                          deleteMutation.mutate({ id: customer.id });
                      }}
                      className="p-2 rounded-lg bg-gray-800 hover:bg-red-900/40 text-gray-400 hover:text-red-400 transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          // Guest customers tab
          filteredGuests.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <UserX className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>{search ? "لا توجد نتائج" : "لا يوجد عملاء غير مسجّلين بعد"}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredGuests.map((guest, idx) => (
                <div
                  key={`${guest.phone}-${idx}`}
                  className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center gap-4"
                >
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center flex-shrink-0">
                    <span className="text-orange-400 font-bold text-sm">
                      {(guest.customerName || "؟").charAt(0).toUpperCase()}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-semibold truncate">
                        {guest.customerName || "بدون اسم"}
                      </p>
                      <span className="text-xs bg-orange-900/40 text-orange-400 px-2 py-0.5 rounded-full border border-orange-800/50 flex-shrink-0">
                        زائر
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-0.5">
                      {guest.phone && (
                        <span className="text-green-400 text-xs flex items-center gap-1" dir="ltr">
                          <Phone className="w-3 h-3" />
                          {guest.phone}
                        </span>
                      )}
                      {guest.governorate && (
                        <span className="text-gray-400 text-xs">
                          📍 {guest.governorate}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-gray-500 text-xs flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        آخر طلب: {new Date(guest.createdAt).toLocaleDateString("ar-SA")}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </AdminLayout>
  );
}
