import { useState } from "react";
import { trpc } from "@/lib/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Eye, EyeOff, Layout } from "lucide-react";

interface SectionForm {
  categoryId: number | null;
  pageTitle: string;
  slug: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  description: string;
  isVisible: boolean;
  seoTitle: string;
  seoDescription: string;
  sortOrder: number;
}

const EMPTY_FORM: SectionForm = {
  categoryId: null,
  pageTitle: "",
  slug: "",
  heroTitle: "",
  heroSubtitle: "",
  heroImageUrl: "",
  description: "",
  isVisible: true,
  seoTitle: "",
  seoDescription: "",
  sortOrder: 0,
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF-]/g, "")
    .slice(0, 80);
}

export default function AdminSectionPages() {
  const utils = trpc.useUtils();
  const { data: pages, isLoading } = trpc.sectionPages.listAll.useQuery();
  const { data: categories } = trpc.categories.listAdmin.useQuery();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<SectionForm>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const createPage = trpc.sectionPages.create.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء الصفحة بنجاح");
      utils.sectionPages.listAll.invalidate();
      utils.sectionPages.listVisible.invalidate();
      setDialogOpen(false);
      setForm(EMPTY_FORM);
    },
    onError: (e) => toast.error(e.message),
  });

  const updatePage = trpc.sectionPages.update.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الصفحة");
      utils.sectionPages.listAll.invalidate();
      utils.sectionPages.listVisible.invalidate();
      setDialogOpen(false);
      setEditId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const deletePage = trpc.sectionPages.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الصفحة");
      utils.sectionPages.listAll.invalidate();
      utils.sectionPages.listVisible.invalidate();
      setDeleteId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  function openCreate() {
    setEditId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(page: any) {
    setEditId(page.id);
    setForm({
      categoryId: page.categoryId ?? null,
      pageTitle: page.pageTitle ?? "",
      slug: page.slug ?? "",
      heroTitle: page.heroTitle ?? "",
      heroSubtitle: page.heroSubtitle ?? "",
      heroImageUrl: page.heroImageUrl ?? "",
      description: page.description ?? "",
      isVisible: page.isVisible === 1,
      seoTitle: page.seoTitle ?? "",
      seoDescription: page.seoDescription ?? "",
      sortOrder: page.sortOrder ?? 0,
    });
    setDialogOpen(true);
  }

  function handleSubmit() {
    if (!form.pageTitle.trim()) return toast.error("عنوان الصفحة مطلوب");
    if (!form.slug.trim()) return toast.error("الـ Slug مطلوب");
    if (!form.categoryId) return toast.error("يجب اختيار قسم");

    const payload = {
      categoryId: form.categoryId,
      pageTitle: form.pageTitle,
      slug: form.slug,
      heroTitle: form.heroTitle || null,
      heroSubtitle: form.heroSubtitle || null,
      heroImageUrl: form.heroImageUrl || null,
      description: form.description || null,
      isVisible: form.isVisible ? 1 : 0,
      seoTitle: form.seoTitle || null,
      seoDescription: form.seoDescription || null,
      sortOrder: form.sortOrder,
    };

    if (editId) {
      updatePage.mutate({ id: editId, ...payload });
    } else {
      createPage.mutate(payload);
    }
  }

  // Get top-level categories for the select
  const topCategories = (categories ?? []).filter((c) => !c.parentId);

  return (
    <AdminLayout>
      <div className="p-6" dir="rtl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">صفحات الأقسام</h1>
            <p className="text-gray-500 text-sm mt-1">إدارة صفحات الأقسام التي تظهر في الموقع</p>
          </div>
          <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="w-4 h-4 ml-2" />
            صفحة جديدة
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-gray-100 rounded-xl h-20 animate-pulse" />
            ))}
          </div>
        ) : !pages || pages.length === 0 ? (
          <div className="text-center py-20">
            <Layout className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">لا توجد صفحات أقسام بعد</p>
            <Button onClick={openCreate} className="bg-blue-600 text-white">
              أنشئ أول صفحة
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {pages.map((page) => (
              <div key={page.id} className="bg-white border border-gray-100 rounded-xl p-5 flex items-center justify-between gap-4 hover:shadow-sm transition-shadow">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${page.isVisible ? "bg-green-50" : "bg-gray-100"}`}>
                    {page.isVisible ? (
                      <Eye className="w-5 h-5 text-green-600" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 truncate">{page.pageTitle}</h3>
                      <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
                        {page.categoryName ?? "—"}
                      </span>
                    </div>
                    <div className="text-gray-400 text-xs">/sections/{page.slug}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button size="sm" variant="outline" onClick={() => openEdit(page)} className="border-gray-200">
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteId(page.id)}
                    className="border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <DialogHeader>
              <DialogTitle>{editId ? "تعديل صفحة القسم" : "صفحة قسم جديدة"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>القسم المرتبط *</Label>
                  <Select
                    value={form.categoryId?.toString() ?? ""}
                    onValueChange={(v) => setForm((f) => ({ ...f, categoryId: Number(v) }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="اختر قسماً" />
                    </SelectTrigger>
                    <SelectContent>
                      {(categories ?? []).map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>الترتيب</Label>
                  <Input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>عنوان الصفحة *</Label>
                  <Input
                    value={form.pageTitle}
                    onChange={(e) => {
                      const t = e.target.value;
                      setForm((f) => ({ ...f, pageTitle: t, slug: f.slug || slugify(t) }));
                    }}
                    placeholder="مثال: قسم المواد الأولية"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Slug (URL) *</Label>
                  <Input
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                    placeholder="mawad-awwaliya"
                    className="mt-1 text-left"
                    dir="ltr"
                  />
                </div>
                <div className="col-span-2">
                  <Label>عنوان Hero</Label>
                  <Input
                    value={form.heroTitle}
                    onChange={(e) => setForm((f) => ({ ...f, heroTitle: e.target.value }))}
                    placeholder="العنوان الكبير في أعلى الصفحة"
                    className="mt-1"
                  />
                </div>
                <div className="col-span-2">
                  <Label>وصف Hero</Label>
                  <Input
                    value={form.heroSubtitle}
                    onChange={(e) => setForm((f) => ({ ...f, heroSubtitle: e.target.value }))}
                    placeholder="وصف مختصر يظهر تحت العنوان"
                    className="mt-1"
                  />
                </div>
                <div className="col-span-2">
                  <Label>رابط صورة Hero</Label>
                  <Input
                    value={form.heroImageUrl}
                    onChange={(e) => setForm((f) => ({ ...f, heroImageUrl: e.target.value }))}
                    placeholder="https://..."
                    className="mt-1 text-left"
                    dir="ltr"
                  />
                </div>
                <div className="col-span-2">
                  <Label>وصف القسم</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="وصف تفصيلي للقسم يظهر في الصفحة"
                    className="mt-1"
                    rows={3}
                  />
                </div>
                <div className="col-span-2 flex items-center gap-3">
                  <Switch
                    checked={form.isVisible}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, isVisible: v }))}
                  />
                  <Label>ظاهر في الموقع</Label>
                </div>
              </div>

              {/* SEO */}
              <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-700 mb-3">SEO (اختياري)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>عنوان SEO</Label>
                    <Input value={form.seoTitle} onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))} className="mt-1" />
                  </div>
                  <div>
                    <Label>وصف SEO</Label>
                    <Input value={form.seoDescription} onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))} className="mt-1" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>إلغاء</Button>
                <Button
                  onClick={handleSubmit}
                  disabled={createPage.isPending || updatePage.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {editId ? "حفظ التعديلات" : "إنشاء الصفحة"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirm */}
        <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>تأكيد الحذف</DialogTitle>
            </DialogHeader>
            <p className="text-gray-600">هل أنت متأكد من حذف هذه الصفحة؟</p>
            <div className="flex justify-end gap-3 mt-4">
              <Button variant="outline" onClick={() => setDeleteId(null)}>إلغاء</Button>
              <Button
                variant="destructive"
                onClick={() => deleteId && deletePage.mutate({ id: deleteId })}
                disabled={deletePage.isPending}
              >
                حذف
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
