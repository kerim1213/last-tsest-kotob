import { useState } from "react";
import { trpc } from "@/lib/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import { Plus, Pencil, Trash2, Eye, EyeOff, BookOpen } from "lucide-react";
import MDEditor from "@uiw/react-md-editor";

interface PostForm {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  authorName: string;
  status: "draft" | "published";
  tags: string;
  seoTitle: string;
  seoDescription: string;
}

const EMPTY_FORM: PostForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImageUrl: "",
  authorName: "",
  status: "draft",
  tags: "",
  seoTitle: "",
  seoDescription: "",
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF-]/g, "")
    .slice(0, 80);
}

export default function AdminBlog() {
  const utils = trpc.useUtils();
  const { data: posts, isLoading } = trpc.blog.listAll.useQuery();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<PostForm>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const createPost = trpc.blog.create.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء المقال بنجاح");
      utils.blog.listAll.invalidate();
      setDialogOpen(false);
      setForm(EMPTY_FORM);
    },
    onError: (e) => toast.error(e.message),
  });

  const updatePost = trpc.blog.update.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث المقال");
      utils.blog.listAll.invalidate();
      setDialogOpen(false);
      setEditId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const deletePost = trpc.blog.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف المقال");
      utils.blog.listAll.invalidate();
      setDeleteId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  function openCreate() {
    setEditId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(post: any) {
    setEditId(post.id);
    setForm({
      title: post.title ?? "",
      slug: post.slug ?? "",
      excerpt: post.excerpt ?? "",
      content: post.content ?? "",
      coverImageUrl: post.coverImageUrl ?? "",
      authorName: post.authorName ?? "",
      status: post.status ?? "draft",
      tags: post.tags ?? "",
      seoTitle: post.seoTitle ?? "",
      seoDescription: post.seoDescription ?? "",
    });
    setDialogOpen(true);
  }

  function handleSubmit() {
    if (!form.title.trim()) return toast.error("العنوان مطلوب");
    if (!form.slug.trim()) return toast.error("الـ Slug مطلوب");
    if (!form.content.trim()) return toast.error("المحتوى مطلوب");

    const payload = {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt || null,
      content: form.content,
      coverImageUrl: form.coverImageUrl || null,
      authorName: form.authorName || null,
      status: form.status,
      tags: form.tags || null,
      seoTitle: form.seoTitle || null,
      seoDescription: form.seoDescription || null,
    };

    if (editId) {
      updatePost.mutate({ id: editId, ...payload });
    } else {
      createPost.mutate(payload);
    }
  }

  return (
    <AdminLayout>
      <div className="p-6" dir="rtl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة المدونة</h1>
            <p className="text-gray-500 text-sm mt-1">إنشاء وتعديل مقالات المدونة</p>
          </div>
          <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="w-4 h-4 ml-2" />
            مقال جديد
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-gray-100 rounded-xl h-20 animate-pulse" />
            ))}
          </div>
        ) : !posts || posts.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">لا توجد مقالات بعد. أنشئ أول مقال!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <div key={post.id} className="bg-white border border-gray-100 rounded-xl p-5 flex items-center justify-between gap-4 hover:shadow-sm transition-shadow">
                <div className="flex items-center gap-4 min-w-0">
                  {post.coverImageUrl ? (
                    <img src={post.coverImageUrl} alt={post.title} className="w-16 h-12 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-16 h-12 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-6 h-6 text-blue-300" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 truncate">{post.title}</h3>
                      <Badge variant={post.status === "published" ? "default" : "secondary"} className={post.status === "published" ? "bg-green-100 text-green-700 border-green-200" : ""}>
                        {post.status === "published" ? (
                          <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> منشور</span>
                        ) : (
                          <span className="flex items-center gap-1"><EyeOff className="w-3 h-3" /> مسودة</span>
                        )}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-gray-400 text-xs">
                      <span>{post.slug}</span>
                      {post.publishedAt && (
                        <span>{new Date(post.publishedAt).toLocaleDateString("ar-SY")}</span>
                      )}
                      {post.viewCount != null && <span>{post.viewCount} مشاهدة</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button size="sm" variant="outline" onClick={() => openEdit(post)} className="border-gray-200">
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteId(post.id)}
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
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <DialogHeader>
              <DialogTitle>{editId ? "تعديل المقال" : "مقال جديد"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-5 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>العنوان *</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((f) => ({
                        ...f,
                        title,
                        slug: f.slug || slugify(title),
                      }));
                    }}
                    placeholder="عنوان المقال"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Slug (URL) *</Label>
                  <Input
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                    placeholder="my-article-slug"
                    className="mt-1 text-left"
                    dir="ltr"
                  />
                </div>
                <div>
                  <Label>الحالة</Label>
                  <Select value={form.status} onValueChange={(v: "draft" | "published") => setForm((f) => ({ ...f, status: v }))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">مسودة</SelectItem>
                      <SelectItem value="published">منشور</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>اسم الكاتب</Label>
                  <Input
                    value={form.authorName}
                    onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))}
                    placeholder="اسم الكاتب"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>رابط صورة الغلاف</Label>
                  <Input
                    value={form.coverImageUrl}
                    onChange={(e) => setForm((f) => ({ ...f, coverImageUrl: e.target.value }))}
                    placeholder="https://..."
                    className="mt-1 text-left"
                    dir="ltr"
                  />
                </div>
                <div>
                  <Label>الوسوم (مفصولة بفاصلة)</Label>
                  <Input
                    value={form.tags}
                    onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                    placeholder="مواد كيميائية, صناعة"
                    className="mt-1"
                  />
                </div>
                <div className="col-span-2">
                  <Label>المقتطف</Label>
                  <Textarea
                    value={form.excerpt}
                    onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                    placeholder="وصف مختصر للمقال يظهر في قائمة المدونة"
                    className="mt-1"
                    rows={2}
                  />
                </div>
              </div>

              {/* Markdown Editor */}
              <div>
                <Label className="mb-2 block">المحتوى * (Markdown)</Label>
                <div data-color-mode="light">
                  <MDEditor
                    value={form.content}
                    onChange={(v) => setForm((f) => ({ ...f, content: v ?? "" }))}
                    height={400}
                    preview="edit"
                  />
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
                  disabled={createPost.isPending || updatePost.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {editId ? "حفظ التعديلات" : "نشر المقال"}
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
            <p className="text-gray-600">هل أنت متأكد من حذف هذا المقال؟ لا يمكن التراجع.</p>
            <div className="flex justify-end gap-3 mt-4">
              <Button variant="outline" onClick={() => setDeleteId(null)}>إلغاء</Button>
              <Button
                variant="destructive"
                onClick={() => deleteId && deletePost.mutate({ id: deleteId })}
                disabled={deletePost.isPending}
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
