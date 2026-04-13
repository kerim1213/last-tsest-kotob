import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis, restrictToWindowEdges } from "@dnd-kit/modifiers";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useStaffPermissions } from "@/hooks/useStaffPermissions";
import {
  Plus, Pencil, Trash2, X, Upload, Image as ImageIcon,
  Package, Search, Eye, EyeOff, Loader2, Check, GripVertical, Tag,
  LayoutGrid, Table2, AlertTriangle, ChevronRight, ChevronDown, FolderOpen, Folder, Wand2, ExternalLink,
} from "lucide-react";

type ProductWithImages = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  category: string;
  imageUrl: string | null;
  stock: number;
  unit: string | null;
  isActive: number;
  isNew: number; // شارة "جديد"
  discountPercent?: number;
  images?: { id: number; imageUrl: string; sortOrder: number }[];
};
type FormData = {
  name: string;
  description: string;
  price: string;
  wholesalePrice: string;
  unitsPerCase: number;
  unitType: string;
  category: string;
  stock: number;
  unit: string;
  isActive: number;
  isNew: number; // شارة "جديد"
  discountPercent: number;     // خصم المفرق
  wholesaleDiscount: number;   // خصم الجملة
};
const defaultForm: FormData = {
  name: "",
  description: "",
  price: "",
  wholesalePrice: "",
  unitsPerCase: 1,
  unitType: "قطعة",
  category: "",
  stock: 100,
  unit: "قطعة",
  isActive: 1,
  isNew: 0,
  discountPercent: 0,
  wholesaleDiscount: 0,
};

type VariantLink = { id: number; variantProductId: number; variantLabel: string; variantValue: string; sortOrder: number; variantProductName?: string };

// ===== Category Tree Selector =====
type CatNode = { id: number; name: string; parentId: number | null; children: CatNode[] };

function buildCatTree(cats: any[]): CatNode[] {
  const map = new Map<number, CatNode>();
  cats.forEach(c => map.set(c.id, { id: c.id, name: c.name, parentId: c.parentId ?? null, children: [] }));
  const roots: CatNode[] = [];
  map.forEach(node => {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

function CatTreeNode({
  node, level, selectedName, onSelect,
}: {
  node: CatNode; level: number; selectedName: string; onSelect: (name: string, id: number) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children.length > 0;
  const isSelected = selectedName === node.name;
  return (
    <>
      <div
        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
          isSelected ? "bg-blue-600/20 text-blue-300" : "hover:bg-gray-700/50 text-gray-300"
        }`}
        style={{ paddingRight: `${12 + level * 20}px` }}
        onClick={() => onSelect(node.name, node.id)}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={e => { e.stopPropagation(); setExpanded(!expanded); }}
            className="w-4 h-4 flex items-center justify-center text-gray-500 hover:text-white flex-shrink-0"
          >
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        ) : (
          <span className="w-4 h-4 flex-shrink-0" />
        )}
        {hasChildren
          ? <FolderOpen className={`w-4 h-4 flex-shrink-0 ${isSelected ? "text-blue-400" : "text-yellow-500/70"}`} />
          : <Folder className={`w-4 h-4 flex-shrink-0 ${isSelected ? "text-blue-400" : "text-gray-500"}`} />}
        <span className={`text-sm ${level === 0 ? "font-medium" : ""}`}>{node.name}</span>
        {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 mr-auto" />}
      </div>
      {hasChildren && expanded && node.children.map(child => (
        <CatTreeNode key={child.id} node={child} level={level + 1} selectedName={selectedName} onSelect={onSelect} />
      ))}
    </>
  );
}

function CategoryTreeSelector({
  categories, value, onChange,
}: {
  categories: any[]; value: string; onChange: (name: string, id: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const tree = useMemo(() => buildCatTree(categories), [categories]);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-2 bg-gray-800 border ${
          value ? "border-blue-500/50" : "border-gray-700"
        } rounded-xl px-4 py-2.5 text-sm transition-colors hover:border-gray-500 focus:outline-none focus:border-blue-500`}
      >
        <FolderOpen className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <span className={value ? "text-white" : "text-gray-500"}>{value || "―― اختر فئة ――"}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 mr-auto transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute z-50 top-full mt-1 w-full bg-gray-850 border border-gray-700 rounded-xl shadow-2xl overflow-hidden" style={{ background: "#1a1f2e" }}>
          <div className="max-h-64 overflow-y-auto py-1">
            {tree.length === 0 ? (
              <p className="text-gray-500 text-sm px-4 py-3">لا توجد فئات</p>
            ) : (
              tree.map(node => (
                <CatTreeNode
                  key={node.id}
                  node={node}
                  level={0}
                  selectedName={value}
                  onSelect={(name, id) => { onChange(name, id); setOpen(false); }}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProducts() {
  const [, navigate] = useLocation();
  const navigateAfterSaveRef = useRef(false);
  const utils = trpc.useUtils();
  const { can } = useStaffPermissions();
  const canEditPrice = can("products.edit_price");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "hidden">("all");
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<ProductWithImages | null>(null);
  const [form, setForm] = useState<FormData>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [pendingImages, setPendingImages] = useState<{ url: string; file: File }[]>([]);
  const [existingImages, setExistingImages] = useState<{ id: number; imageUrl: string; sortOrder: number }[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [editingStock, setEditingStock] = useState<{ id: number; value: string } | null>(null);
  // Sort state for table
  const [sortKey, setSortKey] = useState<"name" | "category" | "price" | "stock" | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  // DnD order state (only active in table mode with no sort)
  const [dndOrder, setDndOrder] = useState<number[]>([]);
  const reorderMutation = trpc.productReorder.reorder.useMutation({
    onSuccess: () => toast.success("تم حفظ الترتيب"),
    onError: (e) => toast.error(e.message),
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Variants state
  const [variantLinks, setVariantLinks] = useState<VariantLink[]>([]);
  const variantLinksRef = useRef<VariantLink[]>([]);
  variantLinksRef.current = variantLinks; // always keep ref in sync
  const [newVariantLabel, setNewVariantLabel] = useState("");
  const newVariantLabelRef = useRef("");
  newVariantLabelRef.current = newVariantLabel;
  const [newVariantProductId, setNewVariantProductId] = useState<number | null>(null);
  const newVariantProductIdRef = useRef<number | null>(null);
  newVariantProductIdRef.current = newVariantProductId;
  // Attribute values state (dynamic filters)
  const [attrValues, setAttrValues] = useState<Record<number, string>>({}); // attributeId -> value
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  // Fetch products and categories
  const { data: products, isLoading } = trpc.products.listAdmin.useQuery();
  const { data: categoriesData, refetch: refetchCategories } = trpc.categories.listAdmin.useQuery();
  // Fetch attributes for selected category
  const { data: categoryAttrs = [] } = trpc.categories.listAttributes.useQuery(
    { categoryId: selectedCategoryId! },
    { enabled: !!selectedCategoryId }
  );
  // Fetch existing attribute values when editing
  const { data: existingAttrValues = [] } = trpc.productAttributes.getForProduct.useQuery(
    { productId: editProduct?.id! },
    { enabled: !!editProduct?.id }
  );
  const bulkUpsertAttrMutation = trpc.productAttributes.bulkUpsert.useMutation();
  const createCategoryMutation = trpc.categories.create.useMutation({
    onSuccess: (cat) => {
      refetchCategories();
      setForm(f => ({ ...f, category: cat?.name || f.category }));
      setShowNewCategoryInput(false);
      setNewCategoryName("");
      toast.success("تمت إضافة الفئة");
    },
    onError: (e) => toast.error(e.message),
  });

  const createMutation = trpc.products.create.useMutation({
    onSuccess: () => { utils.products.listAdmin.invalidate(); toast.success("تم إضافة المنتج"); },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.products.update.useMutation({
    onSuccess: () => { utils.products.listAdmin.invalidate(); toast.success("تم تحديث المنتج"); },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.products.delete.useMutation({
    onSuccess: () => { utils.products.listAdmin.invalidate(); toast.success("تم حذف المنتج"); setDeleteConfirm(null); },
    onError: (e) => toast.error(e.message),
  });

  const addImageUrlMutation = trpc.products.addImageUrl.useMutation();
  const reorderImagesMutation = trpc.products.reorderImages.useMutation();
  const deleteImageMutation = trpc.products.deleteImage.useMutation({
    onSuccess: () => utils.products.listAdmin.invalidate(),
  });
  // Variants mutations
  const addVariantMutation = trpc.variants.add.useMutation();
  const deleteVariantMutation = trpc.variants.delete.useMutation();
  const deleteAllVariantsMutation = trpc.variants.deleteAll.useMutation();
  // Fetch variants for edit product
  const { data: existingVariants } = trpc.variants.getByProduct.useQuery(
    { productId: editProduct?.id ?? 0 },
    { enabled: !!editProduct }
  );

  async function handleAddNewCategory() {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    setAddingCategory(true);
    try {
      await createCategoryMutation.mutateAsync({ name: trimmed });
    } finally {
      setAddingCategory(false);
    }
  }

  // ─── Detect touch device ───
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  // ─── Drag & Drop reorder for existing images (mouse) ───
  const dragIndexRef = useRef<number | null>(null);

  const handleDragStart = useCallback((idx: number) => {
    dragIndexRef.current = idx;
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, idx: number) => {
    e.preventDefault();
    const from = dragIndexRef.current;
    if (from === null || from === idx) return;
    setExistingImages(prev => {
      const arr = [...prev];
      const [moved] = arr.splice(from, 1);
      arr.splice(idx, 0, moved);
      dragIndexRef.current = idx;
      return arr;
    });
  }, []);

  const handleDragEnd = useCallback(() => {
    dragIndexRef.current = null;
  }, []);

  // ─── Touch Drag & Drop for existing images ───
  const touchDragRef = useRef<{ idx: number; startX: number; startY: number } | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent, idx: number) => {
    const t = e.touches[0];
    touchDragRef.current = { idx, startX: t.clientX, startY: t.clientY };
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent, idx: number) => {
    if (!touchDragRef.current) return;
    const t = e.touches[0];
    const dx = Math.abs(t.clientX - touchDragRef.current.startX);
    const dy = Math.abs(t.clientY - touchDragRef.current.startY);
    if (dx < 5 && dy < 5) return;
    e.preventDefault();
    // Find element under touch point
    const el = document.elementFromPoint(t.clientX, t.clientY);
    const container = el?.closest('[data-img-idx]');
    if (container) {
      const toIdx = parseInt(container.getAttribute('data-img-idx') || '-1', 10);
      const from = touchDragRef.current.idx;
      if (toIdx >= 0 && toIdx !== from) {
        setExistingImages(prev => {
          const arr = [...prev];
          const [moved] = arr.splice(from, 1);
          arr.splice(toIdx, 0, moved);
          return arr;
        });
        touchDragRef.current = { ...touchDragRef.current, idx: toIdx };
      }
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    touchDragRef.current = null;
  }, []);

  // ─── Drag & Drop reorder for pending images (mouse) ───
  const pendingDragIndexRef = useRef<number | null>(null);

  const handlePendingDragStart = useCallback((idx: number) => {
    pendingDragIndexRef.current = idx;
  }, []);

  const handlePendingDragOver = useCallback((e: React.DragEvent, idx: number) => {
    e.preventDefault();
    const from = pendingDragIndexRef.current;
    if (from === null || from === idx) return;
    setPendingImages(prev => {
      const arr = [...prev];
      const [moved] = arr.splice(from, 1);
      arr.splice(idx, 0, moved);
      pendingDragIndexRef.current = idx;
      return arr;
    });
  }, []);

  const handlePendingDragEnd = useCallback(() => {
    pendingDragIndexRef.current = null;
  }, []);

  // ─── Touch Drag & Drop for pending images ───
  const pendingTouchDragRef = useRef<{ idx: number; startX: number; startY: number } | null>(null);

  const handlePendingTouchStart = useCallback((e: React.TouchEvent, idx: number) => {
    const t = e.touches[0];
    pendingTouchDragRef.current = { idx, startX: t.clientX, startY: t.clientY };
  }, []);

  const handlePendingTouchMove = useCallback((e: React.TouchEvent, idx: number) => {
    if (!pendingTouchDragRef.current) return;
    const t = e.touches[0];
    const dx = Math.abs(t.clientX - pendingTouchDragRef.current.startX);
    const dy = Math.abs(t.clientY - pendingTouchDragRef.current.startY);
    if (dx < 5 && dy < 5) return;
    e.preventDefault();
    const el = document.elementFromPoint(t.clientX, t.clientY);
    const container = el?.closest('[data-pending-idx]');
    if (container) {
      const toIdx = parseInt(container.getAttribute('data-pending-idx') || '-1', 10);
      const from = pendingTouchDragRef.current.idx;
      if (toIdx >= 0 && toIdx !== from) {
        setPendingImages(prev => {
          const arr = [...prev];
          const [moved] = arr.splice(from, 1);
          arr.splice(toIdx, 0, moved);
          return arr;
        });
        pendingTouchDragRef.current = { ...pendingTouchDragRef.current, idx: toIdx };
      }
    }
  }, []);

  const handlePendingTouchEnd = useCallback(() => {
    pendingTouchDragRef.current = null;
  }, []);

  function openCreate() {
    setEditProduct(null);
    setForm(defaultForm);
    setPendingImages([]);
    setExistingImages([]);
    setVariantLinks([]);
    setNewVariantLabel("");
    setNewVariantProductId(null);
    setShowForm(true);
  }

  async function openEdit(p: ProductWithImages) {
    setEditProduct(p);
    setForm({
      name: p.name,
      description: p.description || "",
      price: p.price,
      wholesalePrice: (p as any).wholesalePrice || "",
      unitsPerCase: (p as any).unitsPerCase ?? 1,
      unitType: (p as any).unitType || "قطعة",
      category: p.category,
      stock: p.stock,
      unit: p.unit || "قطعة",
      isActive: p.isActive,
      isNew: (p as any).isNew ?? 0,
      discountPercent: (p as any).discountPercent ?? 0,
      wholesaleDiscount: (p as any).wholesaleDiscount ?? 0,
    });
    // Set selected category for attributes
    const catId = (p as any).categoryId ?? null;
    setSelectedCategoryId(catId);
    setAttrValues({});
    setPendingImages([]);
    // جلب الصور الحديثة من السيرفر مباشرة لتجنب مشكلة الـ cache
    try {
      const freshImages = await utils.products.getImages.fetch({ productId: p.id });
      setExistingImages(freshImages ? [...freshImages].sort((a, b) => a.sortOrder - b.sortOrder) : (p.images ? [...p.images] : []));
    } catch {
      setExistingImages(p.images ? [...p.images] : []);
    }
    setVariantLinks([]);
    setNewVariantLabel("");
    setNewVariantProductId(null);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditProduct(null);
    setForm(defaultForm);
    setPendingImages([]);
    setExistingImages([]);
    setVariantLinks([]);
    setNewVariantLabel("");
    setNewVariantProductId(null);
    setAttrValues({});
    setSelectedCategoryId(null);
  }

  function handleImageFiles(files: FileList) {
    const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
    const totalImages = existingImages.length + pendingImages.length + files.length;
    if (totalImages > 7) {
      toast.error(`الحد الأقصى 7 صور لكل منتج (لديك ${existingImages.length + pendingImages.length} صورة)`);
      return;
    }
    const newImages: { url: string; file: File }[] = [];
    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`الصورة "${file.name}" تتجاوز الحد المسموح (2MB)`, {
          description: `حجم الصورة: ${(file.size / (1024 * 1024)).toFixed(1)}MB`
        });
        continue;
      }
      const url = URL.createObjectURL(file);
      newImages.push({ url, file });
    }
    if (newImages.length > 0) {
      setPendingImages(prev => [...prev, ...newImages]);
    }
  }

  // ضغط الصورة في المتصفح (800x800، جودة 80%) ثم تحويلها لـ Base64
  async function compressAndUploadImage(file: File): Promise<string | null> {
    return new Promise((resolve) => {
      const MAX_SIZE = 800;
      const QUALITY = 0.80;
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        // Scale down if larger than MAX_SIZE
        if (width > MAX_SIZE || height > MAX_SIZE) {
          if (width > height) { height = Math.round((height * MAX_SIZE) / width); width = MAX_SIZE; }
          else { width = Math.round((width * MAX_SIZE) / height); height = MAX_SIZE; }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(async (blob) => {
          if (!blob) { resolve(null); return; }
          // رفع كملف حقيقي (multipart) بدل base64 لتجنب تخزين بيانات ضخمة في DB
          const formData = new FormData();
          const filename = `product-${Date.now()}.jpg`;
          formData.append("image", blob, filename);
          const res = await fetch("/api/upload", {
            method: "POST",
            body: formData,
            credentials: "include",
          });
          const data = await res.json();
          resolve(data.imageUrl || null);
        }, "image/jpeg", QUALITY);
      };
      img.onerror = () => { URL.revokeObjectURL(objectUrl); resolve(null); };
      img.src = objectUrl;
    });
  }

  async function uploadImage(file: File): Promise<string | null> {
    return compressAndUploadImage(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    setSaving(true);
    try {
       // Upload pending images first
      const uploadedUrls: string[] = [];
      for (const img of pendingImages) {
        const url = await uploadImage(img.file);
        if (url) uploadedUrls.push(url);
      }

      // All images in order: existing + newly uploaded
      const allImageUrls = [
        ...existingImages.map(i => i.imageUrl),
        ...uploadedUrls,
      ];
      const primaryImage = allImageUrls[0] || undefined;

      let productId: number;
      if (editProduct) {
        await updateMutation.mutateAsync({
          id: editProduct.id,
          ...form,
          // Send empty string to clear wholesalePrice (backend converts "" to null)
          wholesalePrice: form.wholesalePrice ? form.wholesalePrice.trim() : "",
          unitsPerCase: form.unitsPerCase,
          unitType: form.unitType,
          discountPercent: form.discountPercent,
          wholesaleDiscount: form.wholesaleDiscount,
          imageUrl: primaryImage,
        });
        productId = editProduct.id;

        // Delete removed existing images from product_images
        // نستخدم existingImages كمرجع للصور الأصلية (تم جلبها حديثاً من السيرفر)
        const originalImageIds = new Set(existingImages.map(e => e.id));
        const allKnownImages = (editProduct.images || []);
        const removedIds = allKnownImages.filter(
          img => !originalImageIds.has(img.id) && !existingImages.find(e => e.id === img.id)
        ).map(img => img.id);
        for (const imgId of removedIds) {
          await deleteImageMutation.mutateAsync({ imageId: imgId });
        }
        // Add newly uploaded images to product_images
        for (let i = 0; i < uploadedUrls.length; i++) {
          await addImageUrlMutation.mutateAsync({
            productId,
            imageUrl: uploadedUrls[i],
            sortOrder: existingImages.length + i,
          });
        }
        // Save reordered existing images sortOrder
        const existingIds = existingImages.map(img => img.id);
        if (existingIds.length > 0) {
          await reorderImagesMutation.mutateAsync({ productId, imageIds: existingIds });
        }
      } else {
        const result = await createMutation.mutateAsync({
          ...form,
          wholesalePrice: form.wholesalePrice || undefined,
          unitsPerCase: form.unitsPerCase,
          unitType: form.unitType,
          discountPercent: form.discountPercent,
          wholesaleDiscount: form.wholesaleDiscount,
          imageUrl: primaryImage,
        });
        // Get the newly created product id
        // Refetch to get the new product
        await utils.products.listAdmin.invalidate();
        const freshProducts = await utils.products.listAdmin.fetch();
        const newProduct = freshProducts?.find((p: any) => p.name === form.name && p.price === form.price);
        productId = newProduct?.id ?? 0;

        // Save all uploaded images to product_images
        if (productId) {
          for (let i = 0; i < uploadedUrls.length; i++) {
            await addImageUrlMutation.mutateAsync({
              productId,
              imageUrl: uploadedUrls[i],
              sortOrder: i,
            });
          }
        }
      }

      // Auto-add any filled variant fields that weren't explicitly added
      const pendingVariants = [...variantLinksRef.current];
      const pendingLabel = newVariantLabelRef.current.trim();
      const pendingProdId = newVariantProductIdRef.current;
      if (pendingLabel && pendingProdId) {
        const selectedProduct = (products || []).find((p: any) => p.id === pendingProdId);
        pendingVariants.push({
          id: Date.now(),
          variantProductId: pendingProdId,
          variantLabel: pendingLabel,
          variantValue: selectedProduct?.name || "",
          sortOrder: pendingVariants.length,
        });
      }
      if (pendingVariants.length > 0 && productId) {
        for (const v of pendingVariants) {
          await addVariantMutation.mutateAsync({
            productId,
            variantProductId: v.variantProductId,
            variantLabel: v.variantLabel,
            variantValue: v.variantValue,
            sortOrder: v.sortOrder,
          });
        }
        setVariantLinks([]);
        utils.variants.getByProduct.invalidate({ productId });
      }
      // Save attribute values (dynamic filters)
      if (productId && Object.keys(attrValues).length > 0) {
        await bulkUpsertAttrMutation.mutateAsync({
          productId,
          values: Object.entries(attrValues).map(([attrId, value]) => ({
            attributeId: Number(attrId),
            value,
          })),
        });
      }
      const shouldNavigate = navigateAfterSaveRef.current;
      navigateAfterSaveRef.current = false;
      closeForm();
      // Force refresh the product list after close
      await utils.products.listAdmin.invalidate();
      if (shouldNavigate && productId) {
        navigate(`/product/${productId}`);
      }
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ");
      navigateAfterSaveRef.current = false;
    } finally {
      setSaving(false);
    }
  }

  function removePendingImage(idx: number) {
    setPendingImages(prev => prev.filter((_, i) => i !== idx));
  }

  function removeExistingImage(imgId: number) {
    setExistingImages(prev => prev.filter(i => i.id !== imgId));
  }

  const filtered = useMemo(() => {
    const base = (products || []).filter((p: any) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchCategory = filterCategory === "all" || p.category === filterCategory;
      const matchStatus = filterStatus === "all" || (filterStatus === "active" ? p.isActive === 1 : p.isActive === 0);
      return matchSearch && matchCategory && matchStatus;
    });
    if (!sortKey) {
      if (dndOrder.length > 0) {
        const map = new Map(base.map((p: any) => [p.id, p]));
        return dndOrder.filter(id => map.has(id)).map(id => map.get(id)!);
      }
      return base;
    }
    return [...base].sort((a: any, b: any) => {
      let av: any, bv: any;
      if (sortKey === "price") { av = parseFloat(a.price); bv = parseFloat(b.price); }
      else if (sortKey === "stock") { av = a.stock ?? 0; bv = b.stock ?? 0; }
      else { av = (a[sortKey] || "").toString().toLowerCase(); bv = (b[sortKey] || "").toString().toLowerCase(); }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [products, search, sortKey, sortDir, dndOrder, filterCategory, filterStatus]);

  function handleSortCol(key: "name" | "category" | "price" | "stock") {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  }

  // PointerSensor handles mouse, touch, and stylus on ALL platforms (Windows, Android, Mac, iOS).
  // Using only PointerSensor avoids conflicts with TouchSensor and allows native scroll
  // on touch devices (touchAction: none is applied only to the drag handle, not the row).
  const tableSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  function handleTableDndEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const ids = filtered.map((p: any) => p.id);
    const oldIndex = ids.indexOf(active.id as number);
    const newIndex = ids.indexOf(over.id as number);
    const newOrder = arrayMove(ids, oldIndex, newIndex);
    setDndOrder(newOrder);
    reorderMutation.mutate({ orderedIds: newOrder });
  }

  // ===== الترتيب التلقائي الذكي =====
  // يرتب المنتجات حسب: النوع (عبوة → مطربان → أغطية/مضخات/بخاخات) ثم الحجم (تصاعدياً)
  function handleAutoSort() {
    if (!products || products.length === 0) return;

    // استخراج الحجم من اسم المنتج (مثل: 100ml, 250ml, 1L, 500g)
    function extractVolume(name: string): number {
      // البحث عن أرقام مع وحدات الحجم
      const patterns = [
        /([\d.]+)\s*[لL][تT]?/i,        // لتر
        /([\d.]+)\s*ml/i,               // ملليلتر
        /([\d.]+)\s*[مm][لl]/i,         // مل
        /([\d.]+)\s*[كk][جg]/i,         // كيلوغرام
        /([\d.]+)\s*[جg][رr]?[مm]?/i,  // غرام
        /([\d.]+)\s*[سs][سs]/i,         // سنتيمتر مكعب
        /([\d.]+)/,                      // أي رقم
      ];
      for (const pattern of patterns) {
        const match = name.match(pattern);
        if (match) {
          const val = parseFloat(match[1]);
          // تحويل اللتر إلى ملليلتر للمقارنة الموحدة
          if (pattern.source.includes('[لL]')) return val * 1000;
          if (pattern.source.includes('[كk][جg]')) return val * 1000;
          return val;
        }
      }
      return 9999; // بدون حجم → في النهاية
    }

    // تصنيف نوع المنتج حسب الفئة أو الاسم
    function getTypeOrder(product: any): number {
      const cat = (product.category || "").toLowerCase();
      const name = (product.name || "").toLowerCase();
      // عبوات بلاستيكية / زجاجات
      if (cat.includes('عبوة') || cat.includes('زجاجة') || cat.includes('bottle') || name.includes('عبوة') || name.includes('زجاجة')) return 1;
      // مطرطبانات / جرار
      if (cat.includes('مطربان') || cat.includes('جرة') || cat.includes('jar') || name.includes('مطربان') || name.includes('جرة')) return 2;
      // أغطية
      if (cat.includes('غطاء') || cat.includes('أغطية') || cat.includes('cap') || name.includes('غطاء')) return 3;
      // مضخات
      if (cat.includes('مضخة') || cat.includes('مضخات') || cat.includes('pump') || name.includes('مضخة')) return 4;
      // بخاخات
      if (cat.includes('بخاخ') || cat.includes('spray') || name.includes('بخاخ')) return 5;
      // باقي الأنواع
      return 6;
    }

    const allIds = (products || []).map((p: any) => p.id);
    const sorted = [...(products as any[])].sort((a, b) => {
      // أولاً: حسب النوع
      const typeA = getTypeOrder(a);
      const typeB = getTypeOrder(b);
      if (typeA !== typeB) return typeA - typeB;
      // ثانياً: حسب الفئة (أبجدياً)
      const catA = (a.category || "").toLowerCase();
      const catB = (b.category || "").toLowerCase();
      if (catA !== catB) return catA.localeCompare(catB, 'ar');
      // ثالثاً: حسب الحجم (تصاعدياً)
      const volA = extractVolume(a.name);
      const volB = extractVolume(b.name);
      if (volA !== volB) return volA - volB;
      // رابعاً: حسب الاسم
      return (a.name || "").localeCompare(b.name || "", 'ar');
    });

    const newOrder = sorted.map((p: any) => p.id);
    setDndOrder(newOrder);
    reorderMutation.mutate({ orderedIds: newOrder });
    toast.success("تم الترتيب التلقائي حسب النوع والحجم");
  }

  const totalImages = existingImages.length + pendingImages.length;

  return (
    <AdminLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">إدارة المنتجات</h1>
            <p className="text-gray-400 text-sm mt-1">{products?.length || 0} منتج</p>
          </div>
          <div className="flex items-center gap-2">
            {/* View mode toggle */}
            <div className="flex bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 transition-colors ${viewMode === "grid" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
                title="عرض بطاقات"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`p-2 transition-colors ${viewMode === "table" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
                title="عرض جدول المخزون"
              >
                <Table2 className="w-4 h-4" />
              </button>
            </div>
            {can("products.create") && (
              <button
                onClick={openCreate}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold transition-colors text-sm"
              >
                <Plus className="w-4 h-4" />
                إضافة منتج
              </button>
            )}
          </div>
        </div>

         {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="بحث عن منتج..."
            className="w-full bg-gray-900 border border-gray-800 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>
        {/* Filters Row */}
        <div className="flex flex-wrap gap-2 items-center">
          {/* Category filter */}
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-gray-200 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="all">كل الفئات</option>
            {/* Root categories */}
            {(categoriesData || []).filter((c: any) => !c.parentId).map((c: any) => (
              <optgroup key={c.id} label={c.name}>
                <option value={c.name}>{c.name} (الكل)</option>
                {(categoriesData || []).filter((sub: any) => sub.parentId === c.id).map((sub: any) => (
                  <option key={sub.id} value={sub.name}>    {sub.name}</option>
                ))}
              </optgroup>
            ))}
            {/* Orphan categories (no parent) that aren't root */}
            {(categoriesData || []).filter((c: any) => !c.parentId && !(categoriesData || []).some((p: any) => p.id === c.parentId)).length === 0 && null}
          </select>
          {/* Status filter */}
          <div className="flex bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
            <button
              onClick={() => setFilterStatus("all")}
              className={`px-3 py-2 text-xs font-semibold transition-colors ${
                filterStatus === "all" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
              }`}
            >الكل</button>
            <button
              onClick={() => setFilterStatus("active")}
              className={`px-3 py-2 text-xs font-semibold transition-colors ${
                filterStatus === "active" ? "bg-green-600 text-white" : "text-gray-400 hover:text-white"
              }`}
            >نشط</button>
            <button
              onClick={() => setFilterStatus("hidden")}
              className={`px-3 py-2 text-xs font-semibold transition-colors ${
                filterStatus === "hidden" ? "bg-gray-600 text-white" : "text-gray-400 hover:text-white"
              }`}
            >مخفي</button>
          </div>
          {/* Sort buttons (grid mode) */}
          {viewMode === "grid" && (
            <div className="flex bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
              {(["name", "price", "stock", "category"] as const).map(key => (
                <button
                  key={key}
                  onClick={() => handleSortCol(key)}
                  className={`px-3 py-2 text-xs font-semibold transition-colors border-l border-gray-700 first:border-l-0 ${
                    sortKey === key ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  {key === "name" ? "الاسم" : key === "price" ? "السعر" : key === "stock" ? "المخزون" : "الفئة"}
                  {sortKey === key ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                </button>
              ))}
              {sortKey && (
                <button
                  onClick={() => setSortKey(null)}
                  className="px-2 py-2 text-xs text-red-400 hover:text-red-300 transition-colors border-l border-gray-700"
                  title="إلغاء الفرز"
                >
                  ✕
                </button>
              )}
            </div>
          )}
          {/* Results count */}
          <span className="text-xs text-gray-500 mr-auto">
            {filtered.length} / {(products || []).length} منتج
          </span>
        </div>
        {/* Products grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>لا توجد منتجات</p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((product: ProductWithImages) => (
              <ProductAdminCard
                key={product.id}
                product={product}
                onEdit={() => openEdit(product)}
                onDelete={() => setDeleteConfirm(product.id)}
                onToggleActive={() => updateMutation.mutate({ id: product.id, isActive: product.isActive === 1 ? 0 : 1 })}
                deleteConfirm={deleteConfirm === product.id}
                onConfirmDelete={() => deleteMutation.mutate({ id: product.id })}
                onCancelDelete={() => setDeleteConfirm(null)}
                canEdit={can("products.edit")}
                canDelete={can("products.delete")}
              />
            ))}
          </div>
        ) : (
          /* Stock Table View */
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-800 flex items-center gap-2">
              <Table2 className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-semibold text-gray-300">جدول المخزون</span>
              <span className="mr-auto text-xs text-gray-500">{filtered.length} منتج</span>
              {!sortKey && can("products.edit") && (
                <button
                  onClick={handleAutoSort}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-600/30 rounded-lg transition-colors"
                  title="ترتيب تلقائي حسب النوع والحجم"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  ترتيب تلقائي
                </button>
              )}
            </div>
            <DndContext sensors={tableSensors} collisionDetection={closestCenter} onDragEnd={handleTableDndEnd} modifiers={[restrictToVerticalAxis, restrictToWindowEdges]}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" dir="rtl">
                <thead>
                  <tr className="bg-gray-800/60 text-gray-400 text-xs">
                    <th className="text-right px-4 py-3 font-semibold w-8">
                      {!sortKey ? <GripVertical className="w-3.5 h-3.5 text-gray-600" /> : "#"}
                    </th>
                    <th className="text-right px-4 py-3 font-semibold cursor-pointer hover:text-white select-none" onClick={() => handleSortCol("name")}>
                      المنتج {sortKey === "name" ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕"}
                    </th>
                    <th className="text-right px-4 py-3 font-semibold cursor-pointer hover:text-white select-none" onClick={() => handleSortCol("category")}>
                      الفئة {sortKey === "category" ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕"}
                    </th>
                    <th className="text-center px-4 py-3 font-semibold cursor-pointer hover:text-white select-none" onClick={() => handleSortCol("price")}>
                      السعر {sortKey === "price" ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕"}
                    </th>
                    <th className="text-center px-4 py-3 font-semibold cursor-pointer hover:text-white select-none" onClick={() => handleSortCol("stock")}>
                      المخزون {sortKey === "stock" ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕"}
                    </th>
                    <th className="text-center px-4 py-3 font-semibold">الحالة</th>
                    <th className="text-center px-4 py-3 font-semibold">إجراءات</th>
                  </tr>
                </thead>
                <SortableContext items={filtered.map((p: any) => p.id)} strategy={verticalListSortingStrategy}>
                <tbody className="divide-y divide-gray-800">
                  {filtered.map((product: ProductWithImages, idx: number) => (
                    <SortableTableRow
                      key={product.id}
                      product={product}
                      idx={idx}
                      sortKey={sortKey}
                      editingStock={editingStock}
                      setEditingStock={setEditingStock}
                      updateMutation={updateMutation}
                      openEdit={openEdit}
                      setDeleteConfirm={setDeleteConfirm}
                      deleteConfirm={deleteConfirm}
                      deleteMutation={deleteMutation}
                      canEdit={can("products.edit")}
                      canDelete={can("products.delete")}
                    />
                  ))}
                </tbody>
                </SortableContext>
              </table>
            </div>
            </DndContext>
            {/* Stock legend */}
            <div className="px-5 py-3 border-t border-gray-800 flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400"></span> متوفر (&gt;10)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400"></span> منخفض (1-10)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"></span> نفد المخزون</span>
            </div>
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-start justify-center p-4 overflow-y-auto" dir="rtl">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-2xl my-4 shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h2 className="text-lg font-bold text-white">
                {editProduct ? "تعديل المنتج" : "إضافة منتج جديد"}
              </h2>
              <button onClick={closeForm} className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">اسم المنتج <span className="text-red-400">*</span></label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="مثال: عبوة بلاستيك شفافة 500 مل"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">الوصف</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="وصف تفصيلي للمنتج..."
                  rows={3}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm resize-none"
                />
              </div>

              {/* Price, Category, Stock, Unit */}
              <div className="grid grid-cols-2 gap-4">
                {canEditPrice ? (
                  <>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">سعر المفرق (ل.س) <span className="text-red-400">*</span></label>
                    <input
                      value={form.price}
                      onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                      placeholder="0.00"
                      type="number"
                      step="0.01"
                      min="0"
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1.5">سعر الجملة (ل.س)</label>
                    <input
                      value={form.wholesalePrice}
                      onChange={e => setForm(f => ({ ...f, wholesalePrice: e.target.value }))}
                      placeholder="0.00 (اختياري)"
                      type="number"
                      step="0.01"
                      min="0"
                      className="w-full bg-gray-800 border border-purple-700/50 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 text-sm"
                    />
                    <p className="text-purple-400/60 text-xs mt-1">سعر الطرد كاملاً</p>
                  </div>
                  </>
                ) : (
                  <div className="col-span-2 bg-yellow-900/20 border border-yellow-700/30 rounded-xl px-4 py-3 text-yellow-400 text-sm">
                    ليس لديك صلاحية عرض أو تعديل الأسعار
                  </div>
                )}
                {/* Wholesale details */}
                {form.wholesalePrice && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-1.5">عدد الوحدات بالطرد</label>
                      <input
                        value={form.unitsPerCase}
                        onChange={e => setForm(f => ({ ...f, unitsPerCase: Math.max(1, Number(e.target.value)) }))}
                        type="number"
                        min="1"
                        className="w-full bg-gray-800 border border-purple-700/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500 text-sm"
                      />
                      <p className="text-purple-400/60 text-xs mt-1">كم قطعة يحتوي الطرد</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-1.5">نوع الوحدة بالطرد</label>
                      <input
                        value={form.unitType}
                        onChange={e => setForm(f => ({ ...f, unitType: e.target.value }))}
                        placeholder="قطعة"
                        className="w-full bg-gray-800 border border-purple-700/50 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 text-sm"
                      />
                      <p className="text-purple-400/60 text-xs mt-1">مثال: قطعة، زجاجة، كغ</p>
                    </div>
                    <div className="col-span-2 bg-purple-950/30 border border-purple-700/30 rounded-xl p-3">
                      <p className="text-purple-300 text-xs font-semibold mb-1">معاينة سعر الجملة</p>
                      <p className="text-white text-sm">
                        طرد واحدة = <strong>{form.unitsPerCase} {form.unitType}</strong> بسعر <strong>{Number(form.wholesalePrice).toLocaleString()} ل.س</strong>
                      </p>
                      {form.unitsPerCase > 1 && form.wholesalePrice && (
                        <p className="text-purple-300 text-xs mt-1">
                          سعر الوحدة بالجملة: {(Number(form.wholesalePrice) / form.unitsPerCase).toFixed(0)} ل.س / {form.unitType}
                        </p>
                      )}
                    </div>
                  </>
                )}
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">الفئة <span className="text-red-400">*</span></label>
                  <CategoryTreeSelector
                    categories={categoriesData || []}
                    value={form.category}
                    onChange={(name, id) => {
                      setForm(f => ({ ...f, category: name, categoryId: id }));
                      setSelectedCategoryId(id);
                      setAttrValues({});
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">المخزون</label>
                  <input
                    value={form.stock}
                    onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))}
                    type="number"
                    min="0"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">الوحدة</label>
                  <input
                    value={form.unit}
                    onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                    placeholder="قطعة"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                  />
                </div>
                {canEditPrice && (
                  <>
                {/* خصم المفرق */}
                <div>
                  <label className="block text-sm font-medium text-blue-300 mb-1.5">
                    خصم المفرق % <span className="text-gray-500 text-xs">(اتركه 0 إذا لا يوجد)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      value={form.discountPercent}
                      onChange={e => setForm(f => ({ ...f, discountPercent: Math.min(99, Math.max(0, Number(e.target.value))) }))}
                      type="number"
                      min="0"
                      max="99"
                      placeholder="0"
                      className="w-24 bg-gray-800 border border-blue-700/50 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
                    />
                    <span className="text-gray-400 text-sm">%</span>
                    {form.discountPercent > 0 && form.price && (
                      <span className="text-blue-400 text-xs">
                        سعر بعد الخصم: <strong>{(Number(form.price) * (1 - form.discountPercent / 100)).toFixed(0)} ل.س</strong>
                      </span>
                    )}
                  </div>
                  {form.discountPercent > 0 && (
                    <span className="mt-1 inline-block bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">خصم {form.discountPercent}%</span>
                  )}
                </div>

                {/* خصم الجملة */}
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1.5">
                    خصم الجملة % <span className="text-gray-500 text-xs">(اتركه 0 إذا لا يوجد)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      value={form.wholesaleDiscount}
                      onChange={e => setForm(f => ({ ...f, wholesaleDiscount: Math.min(99, Math.max(0, Number(e.target.value))) }))}
                      type="number"
                      min="0"
                      max="99"
                      placeholder="0"
                      className="w-24 bg-gray-800 border border-purple-700/50 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 text-sm"
                    />
                    <span className="text-gray-400 text-sm">%</span>
                    {form.wholesaleDiscount > 0 && form.wholesalePrice && (
                      <span className="text-purple-400 text-xs">
                        سعر بعد الخصم: <strong>{(Number(form.wholesalePrice) * (1 - form.wholesaleDiscount / 100)).toFixed(0)} ل.س</strong>
                      </span>
                    )}
                  </div>
                  {form.wholesaleDiscount > 0 && (
                    <span className="mt-1 inline-block bg-purple-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">خصم جملة {form.wholesaleDiscount}%</span>
                  )}
                </div>
                  </>
                )}
              </div>

              {/* Status toggle */}
              <div className="flex items-center gap-3 flex-wrap">
                <label className="text-sm font-medium text-gray-300">حالة المنتج:</label>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, isActive: f.isActive === 1 ? 0 : 1 }))}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border
                    ${form.isActive === 1
                      ? "bg-green-600/20 text-green-400 border-green-600/30"
                      : "bg-red-600/20 text-red-400 border-red-600/30"}`}
                >
                  {form.isActive === 1 ? <><Eye className="w-4 h-4" /> نشط ومرئي</> : <><EyeOff className="w-4 h-4" /> مخفي</>}
                </button>
                {/* شارة جديد */}
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, isNew: f.isNew === 1 ? 0 : 1 }))}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border
                    ${form.isNew === 1
                      ? "bg-blue-600/20 text-blue-400 border-blue-600/30"
                      : "bg-gray-700/40 text-gray-400 border-gray-600/30"}`}
                >
                  <span className="text-base">✨</span>
                  {form.isNew === 1 ? "شارة جديد: مفعّلة" : "شارة جديد: معطّلة"}
                </button>
              </div>

              {/* Images section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-300">
                    الصور <span className="text-gray-500">({totalImages}/7)</span>
                  </label>
                  {totalImages < 7 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-sm transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      رفع صور
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={e => e.target.files && handleImageFiles(e.target.files)}
                />

                {totalImages === 0 ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 transition-colors"
                  >
                    <ImageIcon className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">اضغط لرفع الصور</p>
                    <p className="text-gray-600 text-xs mt-1">حتى 7 صور · JPG, PNG, WebP</p>
                    <div className="mt-3 bg-blue-950/60 border border-blue-800/50 rounded-lg px-3 py-2 text-right">
                      <p className="text-blue-400 text-xs font-bold mb-1">📸 أفضل مقاسات للصورة</p>
                      <p className="text-gray-300 text-xs">مربع · <span className="text-white font-semibold">800×800</span> إلى <span className="text-white font-semibold">1200×1200</span> بكسل</p>
                      <p className="text-gray-500 text-xs mt-0.5">خلفية بيضاء · نسبة 1:1 · جودة لا تقل عن 80%</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {existingImages.map((img, idx) => (
                      <div
                        key={img.id}
                        data-img-idx={idx}
                        className="relative group aspect-square cursor-grab active:cursor-grabbing"
                        draggable={!isTouchDevice}
                        onDragStart={() => handleDragStart(idx)}
                        onDragOver={e => handleDragOver(e, idx)}
                        onDragEnd={handleDragEnd}
                        onTouchStart={e => handleTouchStart(e, idx)}
                        onTouchMove={e => handleTouchMove(e, idx)}
                        onTouchEnd={handleTouchEnd}
                      >
                        <img
                          src={img.imageUrl}
                          alt=""
                          className="w-full h-full object-cover rounded-lg border border-gray-700 pointer-events-none"
                        />
                        {idx === 0 && (
                          <span className="absolute bottom-1 right-1 bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded text-[10px]">رئيسية</span>
                        )}
                        <div className={`absolute top-1 right-1 transition-opacity ${isTouchDevice ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                          <GripVertical className="w-3.5 h-3.5 text-white drop-shadow" />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeExistingImage(img.id)}
                          className={`absolute top-1 left-1 bg-red-600 text-white rounded-full p-0.5 transition-opacity ${isTouchDevice ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {pendingImages.map((img, idx) => (
                      <div
                        key={idx}
                        data-pending-idx={idx}
                        className="relative group aspect-square cursor-grab active:cursor-grabbing"
                        draggable={!isTouchDevice}
                        onDragStart={() => handlePendingDragStart(idx)}
                        onDragOver={e => handlePendingDragOver(e, idx)}
                        onDragEnd={handlePendingDragEnd}
                        onTouchStart={e => handlePendingTouchStart(e, idx)}
                        onTouchMove={e => handlePendingTouchMove(e, idx)}
                        onTouchEnd={handlePendingTouchEnd}
                      >
                        <img
                          src={img.url}
                          alt=""
                          className="w-full h-full object-cover rounded-lg border border-blue-500/50 pointer-events-none"
                        />
                        <span className="absolute bottom-1 right-1 bg-blue-500/80 text-white text-[10px] px-1.5 py-0.5 rounded">جديدة</span>
                        <div className={`absolute top-1 right-1 transition-opacity ${isTouchDevice ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                          <GripVertical className="w-3.5 h-3.5 text-white drop-shadow" />
                        </div>
                        <button
                          type="button"
                          onClick={() => removePendingImage(idx)}
                          className={`absolute top-1 left-1 bg-red-600 text-white rounded-full p-0.5 transition-opacity ${isTouchDevice ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {totalImages < 7 && (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="aspect-square border-2 border-dashed border-gray-700 rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"
                      >
                        <Plus className="w-6 h-6 text-gray-600" />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dynamic Attributes Section */}
              {selectedCategoryId && (categoryAttrs as any[]).length > 0 && (
                <div className="border border-purple-700/30 rounded-xl p-4 space-y-3 bg-purple-950/20">
                  <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="12" y1="18" x2="20" y2="18"/></svg>
                    <h3 className="text-sm font-semibold text-purple-300">مواصفات الفئة (فلاتر)</h3>
                    <span className="text-gray-500 text-xs">ستظهر للعميل كفلاتر بحث</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {(categoryAttrs as any[]).filter((a: any) => a.isActive).map((attr: any) => {
                      const currentVal = attrValues[attr.id] ?? 
                        (existingAttrValues as any[]).find((v: any) => v.attributeId === attr.id)?.value ?? "";
                      return (
                        <div key={attr.id}>
                          <label className="text-xs text-gray-400 block mb-1">
                            {attr.name}
                            {attr.unit && <span className="text-gray-600 ml-1">({attr.unit})</span>}
                            <span className="text-gray-600 ml-1 text-xs">• {attr.type === 'select' ? 'اختيار' : attr.type === 'multiselect' ? 'متعدد' : attr.type === 'range' ? 'رقم' : 'نعم/لا'}</span>
                          </label>
                          {attr.type === 'boolean' ? (
                            <select
                              value={currentVal}
                              onChange={e => setAttrValues(prev => ({ ...prev, [attr.id]: e.target.value }))}
                              className="w-full bg-gray-800 border border-purple-700/40 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500"
                            >
                              <option value="">―― اختر ――</option>
                              <option value="نعم">نعم</option>
                              <option value="لا">لا</option>
                            </select>
                          ) : (
                            <input
                              value={currentVal}
                              onChange={e => setAttrValues(prev => ({ ...prev, [attr.id]: e.target.value }))}
                              placeholder={attr.type === 'range' ? `مثال: 100${attr.unit ? ' ' + attr.unit : ''}` : `مثال: قيمة ${attr.name}`}
                              type={attr.type === 'range' ? 'text' : 'text'}
                              className="w-full bg-gray-800 border border-purple-700/40 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500 placeholder-gray-600"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Variants / Related Products Section */}
              <div className="border border-gray-700 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-yellow-400" />
                  <h3 className="text-sm font-semibold text-yellow-300">ربط منتجات (روابط مباشرة)</h3>
                  <span className="text-gray-500 text-xs">مثال: الأغطية المناسبة، البخاخات المناسبة...</span>
                </div>

                {/* Existing variants from DB */}
                {editProduct && existingVariants && existingVariants.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-gray-400 font-medium">الروابط الحالية:</p>
                    {(existingVariants as VariantLink[]).map((v) => (
                      <div key={v.id} className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
                        <span className="bg-yellow-600/30 text-yellow-300 text-xs px-2 py-0.5 rounded font-medium">{v.variantLabel}</span>
                        <span className="text-white text-sm flex-1">{(products || []).find((p: any) => p.id === v.variantProductId)?.name || `منتج #${v.variantProductId}`}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteVariantMutation.mutateAsync({ id: v.id });
                            utils.variants.getByProduct.invalidate({ productId: editProduct.id });
                          }}
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* New variant links (pending) */}
                {variantLinks.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-gray-400 font-medium">روابط جديدة (ستُحفظ عند الحفظ):</p>
                    {variantLinks.map((v, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-yellow-900/20 border border-yellow-700/30 rounded-lg px-3 py-2">
                        <span className="bg-yellow-600/30 text-yellow-300 text-xs px-2 py-0.5 rounded font-medium">{v.variantLabel}</span>
                        <span className="text-white text-sm flex-1">{(products || []).find((p: any) => p.id === v.variantProductId)?.name || v.variantValue}</span>
                        <button
                          type="button"
                          onClick={() => setVariantLinks(prev => prev.filter((_, i) => i !== idx))}
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new variant form */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <input
                      value={newVariantLabel}
                      onChange={e => setNewVariantLabel(e.target.value)}
                      placeholder="اسم المجموعة (مثال: الأغطية المناسبة)"
                      className="w-full bg-gray-800 border border-yellow-700/40 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 text-xs"
                    />
                  </div>
                  <div>
                    <select
                      value={newVariantProductId ?? ""}
                      onChange={e => setNewVariantProductId(e.target.value ? Number(e.target.value) : null)}
                      className="w-full bg-gray-800 border border-yellow-700/40 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-yellow-500 text-xs"
                    >
                      <option value="">— اختر منتج —</option>
                      {(products || []).filter((p: any) => p.id !== editProduct?.id).map((p: any) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!newVariantLabel.trim() || !newVariantProductId) {
                      toast.error("يرجى ملء اسم المجموعة واختيار المنتج");
                      return;
                    }
                    const selectedProduct = (products || []).find((p: any) => p.id === newVariantProductId);
                    setVariantLinks(prev => [...prev, {
                      id: Date.now(),
                      variantProductId: newVariantProductId,
                      variantLabel: newVariantLabel.trim(),
                      variantValue: selectedProduct?.name || "",
                      sortOrder: prev.length,
                    }]);
                    setNewVariantProductId(null);
                  }}
                  className="flex items-center gap-1.5 bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-400 border border-yellow-600/30 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  إضافة رابط
                </button>
              </div>

              {/* Submit */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> جاري الحفظ...</>
                  ) : (
                    <><Check className="w-4 h-4" /> {editProduct ? "حفظ التعديلات" : "إضافة المنتج"}</>
                  )}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  onClick={() => { navigateAfterSaveRef.current = true; }}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> جاري الحفظ...</>
                  ) : (
                    <><ExternalLink className="w-4 h-4" /> حفظ والانتقال للمنتج</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-6 bg-gray-800 hover:bg-gray-700 text-gray-300 py-3 rounded-xl font-medium transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function ProductAdminCard({
  product, onEdit, onDelete, onToggleActive,
  deleteConfirm, onConfirmDelete, onCancelDelete,
  canEdit = true, canDelete = true,
}: {
  product: ProductWithImages;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  deleteConfirm: boolean;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  canEdit?: boolean;
  canDelete?: boolean;
}) {
  const catLabel = product.category;
  const mainImage = product.images?.[0]?.imageUrl || product.imageUrl;
  const imageCount = product.images?.length || 0;

  return (
    <div className={`bg-gray-900 border rounded-xl overflow-hidden transition-all ${product.isActive ? "border-gray-800" : "border-gray-800 opacity-60"}`}>
      {/* Image */}
      <div className="aspect-video bg-gray-800 relative overflow-hidden">
        {mainImage ? (
          <img src={mainImage} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <Package className="w-10 h-10 text-gray-600" />
            <span className="text-gray-600 text-xs">لا توجد صورة</span>
          </div>
        )}
        {imageCount > 0 && (
          <span className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
            {imageCount} صور
          </span>
        )}
        <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full font-medium
          ${product.isActive ? "bg-green-600/80 text-white" : "bg-gray-600/80 text-gray-300"}`}>
          {product.isActive ? "نشط" : "مخفي"}
        </span>
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-xs text-blue-400 mb-1">{catLabel}</p>
        <h3 className="font-bold text-white text-sm leading-snug mb-1 line-clamp-2">{product.name}</h3>
        <p className="text-blue-400 font-bold">{Number(product.price).toLocaleString()} ل.س</p>
        <p className="text-gray-500 text-xs mt-0.5">مخزون: {product.stock} {product.unit}</p>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 flex gap-2">
        {canEdit && (
          <button
            onClick={onEdit}
            className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            تعديل
          </button>
        )}
        {canEdit && (
          <button
            onClick={onToggleActive}
            className="flex items-center justify-center bg-gray-800 hover:bg-gray-700 text-gray-400 p-2 rounded-lg transition-colors"
            title={product.isActive ? "إخفاء المنتج" : "إظهار المنتج"}
          >
            {product.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
        {canDelete && (
          deleteConfirm ? (
            <div className="flex gap-1">
              <button onClick={onConfirmDelete} className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs font-bold transition-colors">تأكيد الحذف</button>
              <button onClick={onCancelDelete} className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-2 rounded-lg text-xs transition-colors">إلغاء</button>
            </div>
          ) : (
            <button
              onClick={onDelete}
              className="flex items-center justify-center bg-red-600/20 hover:bg-red-600/30 text-red-400 p-2 rounded-lg transition-colors"
              title="حذف المنتج"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )
        )}
      </div>
    </div>
  );
}

// ─── Sortable Table Row for DnD ───
function SortableTableRow({ product, idx, sortKey, editingStock, setEditingStock, updateMutation, openEdit, setDeleteConfirm, deleteConfirm, deleteMutation, canEdit, canDelete }: {
  product: ProductWithImages;
  idx: number;
  sortKey: string | null;
  editingStock: { id: number; value: string } | null;
  setEditingStock: (v: { id: number; value: string } | null) => void;
  updateMutation: any;
  openEdit: (p: ProductWithImages) => void;
  setDeleteConfirm: (id: number | null) => void;
  deleteConfirm: number | null;
  deleteMutation: any;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: product.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  const stock = product.stock ?? 0;
  const stockColor = stock === 0
    ? "text-red-400 bg-red-400/10 border-red-400/20"
    : stock <= 100
    ? "text-orange-400 bg-orange-400/10 border-orange-400/20"
    : "text-green-400 bg-green-400/10 border-green-400/20";
  const stockIcon = stock === 0 ? <AlertTriangle className="w-3.5 h-3.5" /> : stock <= 100 ? <AlertTriangle className="w-3.5 h-3.5" /> : null;
  return (
    <tr ref={setNodeRef} style={style} className="hover:bg-gray-800/30 transition-colors">
      <td className="px-4 py-3 text-gray-500 text-xs">
        {!sortKey ? (
          <button {...attributes} {...listeners} style={{ touchAction: 'none' }} className="cursor-grab active:cursor-grabbing text-gray-600 hover:text-gray-400 p-1">
            <GripVertical className="w-4 h-4" />
          </button>
        ) : idx + 1}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0">
              <Package className="w-4 h-4 text-gray-600" />
            </div>
          )}
          <span className="text-white font-medium truncate max-w-[180px]">{product.name}</span>
        </div>
      </td>
      <td className="px-4 py-3 text-gray-400">{product.category}</td>
      <td className="px-4 py-3 text-center text-blue-400 font-bold">{Number(product.price).toLocaleString()} ل.س</td>
      <td className="px-4 py-3 text-center">
        {editingStock?.id === product.id ? (
          <div className="flex items-center gap-1 justify-center">
            <input
              type="number" min="0" autoFocus
              value={editingStock.value}
              onChange={e => setEditingStock({ id: product.id, value: e.target.value })}
              onKeyDown={async e => {
                if (e.key === "Enter") {
                  const newStock = parseInt(editingStock.value);
                  if (!isNaN(newStock) && newStock >= 0) {
                    await updateMutation.mutateAsync({ id: product.id, stock: newStock });
                    toast.success(`تم تحديث مخزون ${product.name}`);
                  }
                  setEditingStock(null);
                } else if (e.key === "Escape") {
                  setEditingStock(null);
                }
              }}
              onBlur={async () => {
                const newStock = parseInt(editingStock.value);
                if (!isNaN(newStock) && newStock >= 0) {
                  await updateMutation.mutateAsync({ id: product.id, stock: newStock });
                  toast.success(`تم تحديث مخزون ${product.name}`);
                }
                setEditingStock(null);
              }}
              className="w-16 text-center bg-gray-700 border border-blue-500 rounded-lg text-white text-xs py-1 px-2 focus:outline-none"
            />
            <span className="text-gray-500 text-xs">{product.unit || "قطعة"}</span>
          </div>
        ) : (
          <button
            onClick={() => setEditingStock({ id: product.id, value: String(stock) })}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer hover:opacity-80 transition-opacity ${stockColor}`}
            title="اضغط لتعديل المخزون"
          >
            {stockIcon}
            {stock} {product.unit || "قطعة"}
          </button>
        )}
      </td>
      <td className="px-4 py-3 text-center">
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
          product.isActive === 1 ? "bg-green-400/10 text-green-400 border border-green-400/20" : "bg-gray-700 text-gray-400 border border-gray-600"
        }`}>
          {product.isActive === 1 ? "نشط" : "مخفي"}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-center gap-2">
          {canEdit && (
            <button onClick={() => openEdit(product)} className="p-1.5 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors" title="تعديل">
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}
          {canDelete && (
            deleteConfirm === product.id ? (
              <div className="flex items-center gap-1">
                <button onClick={() => deleteMutation.mutate({ id: product.id })} className="p-1.5 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="تأكيد الحذف">
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setDeleteConfirm(null)} className="p-1.5 text-gray-400 hover:bg-gray-700 rounded-lg transition-colors" title="إلغاء">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button onClick={() => setDeleteConfirm(product.id)} className="p-1.5 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="حذف">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )
          )}
        </div>
      </td>
    </tr>
  );
}
