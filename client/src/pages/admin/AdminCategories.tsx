import { useState, useEffect, useMemo } from "react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Plus, Trash2, Tag, Loader2, Package2, Droplets, Wind, Crown, Layers,
  FlaskConical, Beaker, Container, Cylinder, Pipette, TestTube, Waves,
  Leaf, Flower2, Sparkles, Star, Diamond,
  ShoppingBag, Archive, Box, Boxes, Grid3X3,
  Pencil, ChevronRight, ChevronDown, Eye, EyeOff, Lock, Unlock,
  FolderOpen, Folder, GripVertical, Check, X,
  Filter, SlidersHorizontal, Hash, ToggleLeft, List, ChevronUp,
  Upload, ImagePlus, XCircle
} from "lucide-react";

// Available icons for categories
const ICON_OPTIONS = [
  { name: "Package2", icon: Package2, label: "صندوق" },
  { name: "Droplets", icon: Droplets, label: "قطرات" },
  { name: "Wind", icon: Wind, label: "هواء" },
  { name: "Crown", icon: Crown, label: "تاج" },
  { name: "Layers", icon: Layers, label: "طبقات" },
  { name: "FlaskConical", icon: FlaskConical, label: "قارورة" },
  { name: "Beaker", icon: Beaker, label: "كأس" },
  { name: "Container", icon: Container, label: "حاوية" },
  { name: "Cylinder", icon: Cylinder, label: "أسطوانة" },
  { name: "Pipette", icon: Pipette, label: "ماصة" },
  { name: "TestTube", icon: TestTube, label: "أنبوب" },
  { name: "Waves", icon: Waves, label: "أمواج" },
  { name: "Leaf", icon: Leaf, label: "ورقة" },
  { name: "Flower2", icon: Flower2, label: "زهرة" },
  { name: "Sparkles", icon: Sparkles, label: "بريق" },
  { name: "Star", icon: Star, label: "نجمة" },
  { name: "Diamond", icon: Diamond, label: "ماسة" },
  { name: "ShoppingBag", icon: ShoppingBag, label: "حقيبة" },
  { name: "Archive", icon: Archive, label: "أرشيف" },
  { name: "Box", icon: Box, label: "علبة" },
  { name: "Boxes", icon: Boxes, label: "علب" },
  { name: "Grid3X3", icon: Grid3X3, label: "شبكة" },
  { name: "Tag", icon: Tag, label: "وسم" },
];

function CategoryIcon({ iconName, className }: { iconName: string; className?: string }) {
  const found = ICON_OPTIONS.find(o => o.name === iconName);
  if (!found) return <Package2 className={className} />;
  const IconComp = found.icon;
  return <IconComp className={className} />;
}

type Category = {
  id: number;
  name: string;
  slug: string;
  icon: string;
  parentId: number | null;
  isHidden: number;
  priceLocked: number;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type CategoryWithChildren = Category & { children: CategoryWithChildren[] };

function buildTree(cats: Category[]): CategoryWithChildren[] {
  const map = new Map<number, CategoryWithChildren>();
  cats.forEach(c => map.set(c.id, { ...c, children: [] }));
  const roots: CategoryWithChildren[] = [];
  cats.forEach(c => {
    if (c.parentId && map.has(c.parentId)) {
      map.get(c.parentId)!.children.push(map.get(c.id)!);
    } else {
      roots.push(map.get(c.id)!);
    }
  });
  return roots;
}

// ===== Add/Edit Form Modal =====
function CategoryFormModal({
  open,
  onClose,
  editCategory,
  categories,
  defaultParentId,
}: {
  open: boolean;
  onClose: () => void;
  editCategory?: Category | null;
  categories: Category[];
  defaultParentId?: number | null;
}) {
  const utils = trpc.useUtils();
  const [name, setName] = useState(editCategory?.name ?? "");
  const [icon, setIcon] = useState(editCategory?.icon ?? "Package2");
  const [imageUrl, setImageUrl] = useState((editCategory as any)?.imageUrl ?? "");
  const [imageUploading, setImageUploading] = useState(false);
  const [parentId, setParentId] = useState<number | null>(editCategory?.parentId ?? defaultParentId ?? null);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [seoTitle, setSeoTitle] = useState(editCategory?.seoTitle ?? "");
  const [seoDesc, setSeoDesc] = useState(editCategory?.seoDescription ?? "");
  const [showSeo, setShowSeo] = useState(false);

  // Reset form when modal opens with new defaultParentId (for "add child" flow)
  useEffect(() => {
    if (open && !editCategory) {
      setName("");
      setIcon("Package2");
      setImageUrl("");
      setImageUploading(false);
      setParentId(defaultParentId ?? null);
      setSeoTitle("");
      setSeoDesc("");
      setShowSeo(false);
    }
  }, [open, defaultParentId, editCategory]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.imageUrl) {
        setImageUrl(data.imageUrl);
        toast.success("تم رفع الصورة");
      } else {
        toast.error("فشل رفع الصورة");
      }
    } catch {
      toast.error("خطأ في رفع الصورة");
    } finally {
      setImageUploading(false);
    }
  }

  const createMutation = trpc.categories.create.useMutation({
    onSuccess: () => {
      utils.categories.listAdmin.invalidate();
      toast.success("تمت إضافة الفئة بنجاح");
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.categories.update.useMutation({
    onSuccess: () => {
      utils.categories.listAdmin.invalidate();
      toast.success("تم تحديث الفئة");
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  if (!open) return null;

  // Filter out self and descendants to prevent circular parent
  const validParents = categories.filter(c => c.id !== editCategory?.id);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    if (editCategory) {
      updateMutation.mutate({
        id: editCategory.id,
        name: name.trim(),
        icon,
        imageUrl: imageUrl.trim() || null,
        parentId,
        seoTitle: seoTitle || null,
        seoDescription: seoDesc || null,
      });
    } else {
      createMutation.mutate({
        name: name.trim(),
        icon,
        parentId,
        seoTitle: seoTitle || undefined,
        seoDescription: seoDesc || undefined,
      });
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md mx-4 space-y-4"
        dir="rtl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            {editCategory ? "تعديل الفئة" : "إضافة فئة جديدة"}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white p-1 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name + Icon */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="w-12 h-12 bg-gray-800 border border-gray-700 rounded-xl flex items-center justify-center hover:border-blue-500 transition-colors flex-shrink-0"
            >
              <CategoryIcon iconName={icon} className="w-5 h-5 text-blue-400" />
            </button>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="اسم الفئة مثال: عبوات زجاجية"
              className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
              maxLength={100}
              required
              autoFocus
            />
          </div>

          {/* Icon Picker */}
          {showIconPicker && (
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-3">
              <p className="text-xs text-gray-400 mb-2">اختر أيقونة:</p>
              <div className="grid grid-cols-8 gap-2">
                {ICON_OPTIONS.map(opt => {
                  const IconComp = opt.icon;
                  return (
                    <button
                      key={opt.name}
                      type="button"
                      onClick={() => { setIcon(opt.name); setShowIconPicker(false); }}
                      title={opt.label}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                        icon === opt.name ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Image Upload */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">صورة القسم (اختياري)</label>
            {imageUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-gray-700" style={{ height: 100 }}>
                <img src={imageUrl} alt="معاينة" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="absolute top-2 left-2 bg-red-600/80 hover:bg-red-600 text-white rounded-full p-1 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 w-full cursor-pointer rounded-xl border-2 border-dashed border-gray-700 hover:border-blue-500 bg-gray-800/50 hover:bg-gray-800 transition-colors" style={{ height: 90 }}>
                {imageUploading ? (
                  <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
                ) : (
                  <>
                    <ImagePlus className="w-6 h-6 text-gray-500" />
                    <span className="text-xs text-gray-500">اضغط لرفع صورة</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={imageUploading}
                />
              </label>
            )}
          </div>

          {/* Parent Category */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">الفئة الأم (اختياري)</label>
            <select
              value={parentId ?? ""}
              onChange={e => setParentId(e.target.value ? Number(e.target.value) : null)}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 text-sm"
            >
              <option value="">— فئة رئيسية (بدون أم) —</option>
              {validParents.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* SEO Toggle */}
          <button
            type="button"
            onClick={() => setShowSeo(!showSeo)}
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            {showSeo ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            إعدادات SEO (اختياري)
          </button>

          {showSeo && (
            <div className="space-y-3 bg-gray-800/50 rounded-xl p-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">عنوان SEO</label>
                <input
                  value={seoTitle}
                  onChange={e => setSeoTitle(e.target.value)}
                  placeholder="عنوان الصفحة في محركات البحث"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                  maxLength={255}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">وصف SEO</label>
                <textarea
                  value={seoDesc}
                  onChange={e => setSeoDesc(e.target.value)}
                  placeholder="وصف الصفحة في محركات البحث"
                  rows={2}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm resize-none"
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-bold transition-colors text-sm"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {editCategory ? "حفظ التعديلات" : "إضافة الفئة"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-xl text-sm transition-colors"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===== Category Row (recursive) =====
function CategoryRow({
  cat,
  level,
  allCategories,
  onEdit,
  onAddChild,
}: {
  cat: CategoryWithChildren;
  level: number;
  allCategories: Category[];
  onEdit: (cat: Category) => void;
  onAddChild: (parentId: number) => void;
}) {
  const utils = trpc.useUtils();
  const [expanded, setExpanded] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const deleteMutation = trpc.categories.delete.useMutation({
    onSuccess: () => {
      utils.categories.listAdmin.invalidate();
      toast.success("تم حذف الفئة");
    },
    onError: (e) => {
      toast.error(e.message);
      setDeleteConfirm(false);
    },
  });

  const updateMutation = trpc.categories.update.useMutation({
    onSuccess: () => utils.categories.listAdmin.invalidate(),
    onError: (e) => toast.error(e.message),
  });

  const hasChildren = cat.children.length > 0;
  const indent = level * 24;

  return (
    <>
      <li className="border-b border-gray-800 last:border-0">
        <div
          className="flex items-center gap-2 px-4 py-3 hover:bg-gray-800/40 transition-colors"
          style={{ paddingRight: `${16 + indent}px` }}
        >
          {/* Expand/collapse */}
          <button
            onClick={() => hasChildren && setExpanded(!expanded)}
            className={`w-5 h-5 flex items-center justify-center flex-shrink-0 ${hasChildren ? "text-gray-400 hover:text-white" : "text-transparent"}`}
          >
            {hasChildren ? (expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />) : null}
          </button>

          {/* Icon */}
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${level === 0 ? "bg-blue-600/20" : "bg-gray-700/50"}`}>
            <CategoryIcon iconName={cat.icon || "Package2"} className={`w-4 h-4 ${level === 0 ? "text-blue-400" : "text-gray-400"}`} />
          </div>

          {/* Name + badges */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`font-medium text-sm ${level === 0 ? "text-white" : "text-gray-300"}`}>{cat.name}</span>
              {hasChildren && (
                <span className="text-xs text-gray-500 bg-gray-700/50 px-1.5 py-0.5 rounded">
                  {cat.children.length} فئة فرعية
                </span>
              )}
              {cat.isHidden === 1 && (
                <span className="text-xs text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded flex items-center gap-1">
                  <EyeOff className="w-3 h-3" /> مخفية
                </span>
              )}
              {cat.priceLocked === 1 && (
                <span className="text-xs text-orange-400 bg-orange-400/10 px-1.5 py-0.5 rounded flex items-center gap-1">
                  <Lock className="w-3 h-3" /> أسعار مقفلة
                </span>
              )}
            </div>
            <p className="text-xs text-gray-600 mt-0.5">{cat.slug}</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Toggle visibility */}
            <button
              onClick={() => updateMutation.mutate({ id: cat.id, isHidden: cat.isHidden === 1 ? 0 : 1 })}
              disabled={updateMutation.isPending}
              className={`p-1.5 rounded-lg transition-colors ${cat.isHidden === 1 ? "text-yellow-400 hover:bg-yellow-400/10" : "text-gray-500 hover:text-yellow-400 hover:bg-yellow-400/10"}`}
              title={cat.isHidden === 1 ? "إظهار الفئة" : "إخفاء الفئة"}
            >
              {cat.isHidden === 1 ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>

            {/* Toggle price lock */}
            <button
              onClick={() => updateMutation.mutate({ id: cat.id, priceLocked: cat.priceLocked === 1 ? 0 : 1 })}
              disabled={updateMutation.isPending}
              className={`p-1.5 rounded-lg transition-colors ${cat.priceLocked === 1 ? "text-orange-400 hover:bg-orange-400/10" : "text-gray-500 hover:text-orange-400 hover:bg-orange-400/10"}`}
              title={cat.priceLocked === 1 ? "فتح الأسعار" : "قفل الأسعار"}
            >
              {cat.priceLocked === 1 ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </button>

            {/* Add child */}
            <button
              onClick={() => onAddChild(cat.id)}
              className="text-gray-500 hover:text-green-400 p-1.5 rounded-lg hover:bg-green-400/10 transition-colors"
              title="إضافة فئة فرعية"
            >
              <Plus className="w-4 h-4" />
            </button>

            {/* Edit */}
            <button
              onClick={() => onEdit(cat)}
              className="text-gray-500 hover:text-blue-400 p-1.5 rounded-lg hover:bg-blue-400/10 transition-colors"
              title="تعديل"
            >
              <Pencil className="w-4 h-4" />
            </button>

            {/* Delete */}
            {deleteConfirm ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => deleteMutation.mutate({ id: cat.id })}
                  disabled={deleteMutation.isPending}
                  className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-2 py-1 rounded-lg text-xs font-bold transition-colors"
                >
                  {deleteMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "حذف"}
                </button>
                <button
                  onClick={() => setDeleteConfirm(false)}
                  className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded-lg text-xs transition-colors"
                >
                  لا
                </button>
              </div>
            ) : (
              <button
                onClick={() => setDeleteConfirm(true)}
                className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-400/10 transition-colors"
                title="حذف"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </li>

      {/* Children */}
      {hasChildren && expanded && cat.children.map(child => (
        <CategoryRow
          key={child.id}
          cat={child}
          level={level + 1}
          allCategories={allCategories}
          onEdit={onEdit}
          onAddChild={onAddChild}
        />
      ))}
    </>
  );
}

// ===== Category Attributes Panel =====
type Attribute = {
  id: number;
  categoryId: number;
  name: string;
  slug: string;
  type: "select" | "multiselect" | "range" | "boolean";
  unit: string | null;
  sortOrder: number;
  isActive: number;
};

const ATTR_TYPE_LABELS: Record<string, string> = {
  select: "اختيار واحد",
  multiselect: "اختيار متعدد",
  range: "نطاق رقمي",
  boolean: "نعم / لا",
};

const ATTR_TYPE_ICONS: Record<string, React.ElementType> = {
  select: List,
  multiselect: SlidersHorizontal,
  range: Hash,
  boolean: ToggleLeft,
};

function CategoryAttributesPanel({ category }: { category: Category }) {
  const utils = trpc.useUtils();
  const [showForm, setShowForm] = useState(false);
  const [editAttr, setEditAttr] = useState<Attribute | null>(null);
  const [attrName, setAttrName] = useState("");
  const [attrSlug, setAttrSlug] = useState("");
  const [attrType, setAttrType] = useState<"select" | "multiselect" | "range" | "boolean">("select");
  const [attrUnit, setAttrUnit] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data: attrs = [], isLoading } = trpc.categories.listAttributesAdmin.useQuery(
    { categoryId: category.id },
    { enabled: !!category.id }
  );

  const createMutation = trpc.categories.createAttribute.useMutation({
    onSuccess: () => {
      utils.categories.listAttributesAdmin.invalidate({ categoryId: category.id });
      toast.success("تمت إضافة الفلتر");
      resetForm();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.categories.updateAttribute.useMutation({
    onSuccess: () => {
      utils.categories.listAttributesAdmin.invalidate({ categoryId: category.id });
      toast.success("تم تحديث الفلتر");
      resetForm();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.categories.deleteAttribute.useMutation({
    onSuccess: () => {
      utils.categories.listAttributesAdmin.invalidate({ categoryId: category.id });
      toast.success("تم حذف الفلتر");
      setDeleteConfirm(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleActiveMutation = trpc.categories.updateAttribute.useMutation({
    onSuccess: () => utils.categories.listAttributesAdmin.invalidate({ categoryId: category.id }),
  });

  function resetForm() {
    setShowForm(false);
    setEditAttr(null);
    setAttrName("");
    setAttrSlug("");
    setAttrType("select");
    setAttrUnit("");
  }

  function openEdit(attr: Attribute) {
    setEditAttr(attr);
    setAttrName(attr.name);
    setAttrSlug(attr.slug);
    setAttrType(attr.type);
    setAttrUnit(attr.unit ?? "");
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!attrName.trim() || !attrSlug.trim()) return;
    if (editAttr) {
      updateMutation.mutate({
        id: editAttr.id,
        name: attrName.trim(),
        slug: attrSlug.trim(),
        type: attrType,
        unit: attrUnit.trim() || null,
      });
    } else {
      createMutation.mutate({
        categoryId: category.id,
        name: attrName.trim(),
        slug: attrSlug.trim(),
        type: attrType,
        unit: attrUnit.trim() || undefined,
      });
    }
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-gray-800 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <Filter className="w-4 h-4 text-purple-400" />
          فلاتر الفئة: <span className="text-purple-400">{category.name}</span>
        </h2>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          فلتر جديد
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-4 border-b border-gray-800 bg-gray-800/50 space-y-3">
          <div className="text-xs font-semibold text-gray-400 mb-2">
            {editAttr ? `تعديل فلتر: ${editAttr.name}` : "إضافة فلتر جديد"}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 block mb-1">اسم الفلتر *</label>
              <input
                value={attrName}
                onChange={e => setAttrName(e.target.value)}
                placeholder="مثال: الحجم"
                required
                className="w-full bg-gray-900 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">المعرف (Slug) *</label>
              <input
                value={attrSlug}
                onChange={e => setAttrSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                placeholder="مثال: size"
                required
                className="w-full bg-gray-900 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500"
                dir="ltr"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 block mb-1">نوع الفلتر</label>
              <select
                value={attrType}
                onChange={e => setAttrType(e.target.value as any)}
                className="w-full bg-gray-900 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500"
              >
                {Object.entries(ATTR_TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>
            {attrType === "range" && (
              <div>
                <label className="text-xs text-gray-400 block mb-1">الوحدة (اختياري)</label>
                <input
                  value={attrUnit}
                  onChange={e => setAttrUnit(e.target.value)}
                  placeholder="مثال: مل، كغ، سم"
                  className="w-full bg-gray-900 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500"
                />
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
            >
              {(createMutation.isPending || updateMutation.isPending) ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {editAttr ? "حفظ التعديلات" : "إضافة الفلتر"}
            </button>
            <button type="button" onClick={resetForm} className="text-gray-400 hover:text-white px-3 py-2 rounded-lg text-sm transition-colors">
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* Attributes List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
        </div>
      ) : (attrs as Attribute[]).length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <SlidersHorizontal className="w-10 h-10 mx-auto mb-2 opacity-20" />
          <p className="text-sm">لا توجد فلاتر لهذه الفئة</p>
          <p className="text-xs text-gray-600 mt-1">أضف فلاتر لتمكين التصفية الديناميكية للمنتجات</p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-800">
          {(attrs as Attribute[]).map(attr => {
            const TypeIcon = ATTR_TYPE_ICONS[attr.type] ?? List;
            return (
              <li key={attr.id} className="flex items-center gap-3 px-5 py-3">
                <div className={`p-1.5 rounded-lg ${attr.isActive ? 'bg-purple-600/20 text-purple-400' : 'bg-gray-700/50 text-gray-600'}`}>
                  <TypeIcon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`font-medium text-sm ${attr.isActive ? 'text-white' : 'text-gray-500'}`}>{attr.name}</span>
                    <span className="text-xs text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded" dir="ltr">{attr.slug}</span>
                    <span className="text-xs text-purple-400/70">{ATTR_TYPE_LABELS[attr.type]}</span>
                    {attr.unit && <span className="text-xs text-gray-500">({attr.unit})</span>}
                    {!attr.isActive && <span className="text-xs text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded">معطل</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleActiveMutation.mutate({ id: attr.id, isActive: attr.isActive ? 0 : 1 })}
                    className={`p-1.5 rounded-lg transition-colors ${attr.isActive ? 'text-green-400 hover:bg-green-400/10' : 'text-gray-600 hover:text-green-400 hover:bg-green-400/10'}`}
                    title={attr.isActive ? 'تعطيل' : 'تفعيل'}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openEdit(attr)}
                    className="text-gray-500 hover:text-blue-400 p-1.5 rounded-lg hover:bg-blue-400/10 transition-colors"
                    title="تعديل"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {deleteConfirm === attr.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => deleteMutation.mutate({ id: attr.id })}
                        disabled={deleteMutation.isPending}
                        className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs font-bold"
                      >
                        {deleteMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "حذف"}
                      </button>
                      <button onClick={() => setDeleteConfirm(null)} className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">لا</button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(attr.id)}
                      className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-400/10 transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ===== Main Component =====
export default function AdminCategories() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedAttrCategory, setSelectedAttrCategory] = useState<Category | null>(null);
  const [addChildParentId, setAddChildParentId] = useState<number | null>(null);

  const handleAddChild = (parentId: number) => {
    setAddChildParentId(parentId);
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingCategory(null);
    setAddChildParentId(null);
  };

  const { data: categoriesRaw, isLoading } = trpc.categories.listAdmin.useQuery();
  const categories = (categoriesRaw ?? []) as Category[];
  const tree = useMemo(() => buildTree(categories), [categories]);

  const rootCount = categories.filter(c => !c.parentId).length;
  const totalCount = categories.length;

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">إدارة الفئات</h1>
            <p className="text-gray-400 text-sm mt-1">
              نظام فئات هرمي — يمكنك إنشاء فئات رئيسية وفئات فرعية بعمق غير محدود
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            فئة جديدة
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-white">{rootCount}</div>
            <div className="text-xs text-gray-500 mt-1">فئة رئيسية</div>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-white">{totalCount - rootCount}</div>
            <div className="text-xs text-gray-500 mt-1">فئة فرعية</div>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-blue-400">{totalCount}</div>
            <div className="text-xs text-gray-500 mt-1">إجمالي الفئات</div>
          </div>
        </div>

        {/* Categories Tree */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-blue-400" />
              شجرة الفئات
            </h2>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1"><EyeOff className="w-3 h-3 text-yellow-400" /> إخفاء</span>
              <span className="flex items-center gap-1"><Lock className="w-3 h-3 text-orange-400" /> قفل الأسعار</span>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
            </div>
          ) : tree.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Folder className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">لا توجد فئات بعد</p>
              <p className="text-xs text-gray-600 mt-1">ابدأ بإضافة فئة رئيسية</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-4 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm mx-auto"
              >
                <Plus className="w-4 h-4" />
                إضافة أول فئة
              </button>
            </div>
          ) : (
            <ul>
              {tree.map(cat => (
                <CategoryRow
                  key={cat.id}
                  cat={cat}
                  level={0}
                  allCategories={categories}
                  onEdit={setEditingCategory}
                  onAddChild={handleAddChild}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Info */}
        <div className="bg-blue-600/10 border border-blue-600/20 rounded-xl p-4 text-sm text-blue-300 space-y-1">
          <strong className="block">ملاحظات:</strong>
          <ul className="space-y-1 text-xs list-disc list-inside">
            <li>لا يمكن حذف فئة مرتبطة بمنتجات نشطة</li>
            <li>لا يمكن حذف فئة تحتوي على فئات فرعية — احذف الفئات الفرعية أولاً</li>
            <li>الفئات المخفية لا تظهر للزبائن لكن تبقى في النظام</li>
            <li>قفل الأسعار يخفي الأسعار عن الزبائن غير المصرح لهم (ميزة قادمة)</li>
          </ul>
        </div>

        {/* Dynamic Filters Section */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-purple-400" />
              إدارة الفلاتر الديناميكية
            </h2>
          </div>
          <div className="p-4">
            <p className="text-xs text-gray-500 mb-3">اختر فئة لإدارة فلاترها:</p>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedAttrCategory(selectedAttrCategory?.id === cat.id ? null : cat)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedAttrCategory?.id === cat.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <CategoryIcon iconName={cat.icon} className="w-3.5 h-3.5" />
                  {cat.name}
                  {cat.parentId && <span className="text-gray-500 text-xs">(فرعي)</span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Attributes Panel for selected category */}
        {selectedAttrCategory && (
          <CategoryAttributesPanel category={selectedAttrCategory} />
        )}
      </div>

      {/* Add Modal */}
      <CategoryFormModal
        open={showAddModal}
        onClose={handleCloseModal}
        categories={categories}
        defaultParentId={addChildParentId}
      />

      {/* Edit Modal */}
      {editingCategory && (
        <CategoryFormModal
          open={true}
          onClose={() => setEditingCategory(null)}
          editCategory={editingCategory}
          categories={categories}
        />
      )}
    </AdminLayout>
  );
}
