import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Search, Loader2, Trash2, TrendingUp, Clock, BarChart2 } from "lucide-react";

export default function AdminSearchLogs() {
  const [page, setPage] = useState(1);
  const limit = 50;

  const { data, isLoading, refetch } = trpc.search.getLogs.useQuery({ page, limit });
  const clearMutation = trpc.search.clearLogs.useMutation({
    onSuccess: () => refetch(),
  });

  const logs = data?.logs || [];
  const total = data?.total || 0;
  const topSearches = data?.topSearches || [];

  return (
    <AdminLayout>
      <div className="space-y-5" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">سجل البحث</h1>
            <p className="text-gray-400 text-sm mt-1">{total} عملية بحث مسجلة</p>
          </div>
          <button
            onClick={() => clearMutation.mutate()}
            disabled={clearMutation.isPending || logs.length === 0}
            className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/30 px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
          >
            {clearMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            مسح السجل
          </button>
        </div>

        {/* Top Searches */}
        {topSearches.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-gray-300">أكثر الكلمات بحثاً</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {topSearches.map((item: { query: string; count: number }) => (
                <div
                  key={item.query}
                  className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-full px-3 py-1.5"
                >
                  <span className="text-white text-sm">{item.query}</span>
                  <span className="bg-blue-600/30 text-blue-400 text-xs font-bold px-1.5 py-0.5 rounded-full">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Logs Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>لا توجد عمليات بحث مسجلة</p>
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-800 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-semibold text-gray-300">سجل عمليات البحث</span>
              <span className="mr-auto text-xs text-gray-500">{logs.length} من {total}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" dir="rtl">
                <thead>
                  <tr className="bg-gray-800/60 text-gray-400 text-xs">
                    <th className="text-right px-4 py-3 font-semibold">#</th>
                    <th className="text-right px-4 py-3 font-semibold">كلمة البحث</th>
                    <th className="text-right px-4 py-3 font-semibold">عدد النتائج</th>
                    <th className="text-right px-4 py-3 font-semibold">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {logs.map((log: { id: number; query: string; resultsCount: number; createdAt: Date }, idx: number) => (
                    <tr key={log.id} className="hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-3 text-gray-500 text-xs">{(page - 1) * limit + idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Search className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                          <span className="text-white font-medium">{log.query}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          log.resultsCount === 0
                            ? "bg-red-400/10 text-red-400 border border-red-400/20"
                            : "bg-green-400/10 text-green-400 border border-green-400/20"
                        }`}>
                          {log.resultsCount} نتيجة
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(log.createdAt).toLocaleString("ar-SY")}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {total > limit && (
              <div className="px-5 py-3 border-t border-gray-800 flex items-center justify-between">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="text-sm text-gray-400 hover:text-white disabled:opacity-40 transition-colors"
                >
                  السابق
                </button>
                <span className="text-xs text-gray-500">صفحة {page} من {Math.ceil(total / limit)}</span>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page * limit >= total}
                  className="text-sm text-gray-400 hover:text-white disabled:opacity-40 transition-colors"
                >
                  التالي
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
