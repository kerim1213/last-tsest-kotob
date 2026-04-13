import React from "react";
import { useLocation } from "wouter";
import { ShoppingCart, Package, Plus, Minus, Check, X, Star, Share2, Copy, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

interface ProductImage {
  id: number;
  imageUrl: string;
  sortOrder: number;
}

interface ProductVariant {
  id: number;
  variantProductId: number;
  variantLabel: string;
  variantValue: string;
  sortOrder: number;
}

interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: string | number;
  wholesalePrice?: string | number | null;
  unitsPerCase?: number | null;
  unitType?: string | null;
  category: string;
  categoryId?: number | null;
  imageUrl?: string | null;
  images?: ProductImage[];
  stock: number;
  unit?: string | null;
  discountPercent?: number | null;
  wholesaleDiscount?: number | null;
  variants?: ProductVariant[];
}

// Theme-consistent category badge styles (cream/copper/sage palette)
const categoryBadgeStyle: React.CSSProperties = {
  background: 'rgba(250,248,245,0.88)',
  backdropFilter: 'blur(6px)',
  color: '#4a7c59',
  fontSize: '9px',
  fontWeight: 700,
  padding: '2px 6px',
  borderRadius: '2px',
  lineHeight: 1.2,
};
const categoryColors: Record<string, string> = {
  // Legacy fallback (only used if inline style not applied)
  bottles: "bg-blue-100 text-blue-700",
  pumps: "bg-indigo-100 text-indigo-700",
  sprays: "bg-cyan-100 text-cyan-700",
  caps: "bg-slate-100 text-slate-700",
  jars: "bg-sky-100 text-sky-700",
  "عبوات": "bg-blue-100 text-blue-700",
  "مضخات": "bg-indigo-100 text-indigo-700",
  "بخاخات": "bg-cyan-100 text-cyan-700",
  "أغطية": "bg-slate-100 text-slate-700",
  "مطربانات": "bg-sky-100 text-sky-700",
};

// ─── Product Detail Modal ─────────────────────────────────────────────────────
function ProductModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { items, addItem, updateQuantity } = useCart();
  const price = parseFloat(product.price as string);
  const discountedPrice =
    (product.discountPercent ?? 0) > 0
      ? price * (1 - (product.discountPercent ?? 0) / 100)
      : price;
  const cartItem = items.find((i) => i.id === product.id);
  const quantity = cartItem?.quantity ?? 0;
  const isOutOfStock = product.stock === 0;

  // Build images array: use product.images if available, fallback to imageUrl
  const allImages: string[] = [];
  if (product.images && product.images.length > 0) {
    allImages.push(...product.images.map((img) => img.imageUrl));
  } else if (product.imageUrl) {
    allImages.push(product.imageUrl);
  }

  const handleAdd = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: discountedPrice,
      originalPrice: (product.discountPercent ?? 0) > 0 ? price : undefined,
      imageUrl: product.imageUrl,
      unit: product.unit,
    });
    toast.success("تمت الإضافة للسلة", {
      description: product.name,
      duration: 1500,
    });
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/product/${product.id}`;
    const text = `${product.name} — ${discountedPrice.toFixed(2)} ل.س\n${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text, url });
      } catch {
        // user cancelled
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(url);
      toast.success("تم نسخ رابط المنتج");
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal wrapper — centers on desktop, sheet on mobile */}
      <div
        className="fixed z-50 inset-0 flex items-end md:items-center justify-center pointer-events-none"
      >
        <div
          className="bg-white shadow-2xl flex flex-col pointer-events-auto w-full md:max-w-lg md:rounded-3xl"
          style={{
            borderRadius: "24px 24px 0 0",
            maxHeight: "88svh",
            animation: "slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
          dir="rtl"
        >
          {/* ── Header bar ── */}
          <div className="flex-shrink-0 flex items-center justify-between px-5 pt-4 pb-3 border-b border-gray-100">
            <h2 className="text-base font-black text-gray-900 leading-tight line-clamp-1 flex-1 ml-3">
              {product.name}
            </h2>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleShare}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-blue-100 hover:text-blue-600 transition-colors"
                title="مشاركة المنتج"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ── Scrollable content ── */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            {/* Image gallery with Swiper */}
            <div className="mx-4 mt-4 rounded-2xl overflow-hidden" style={{ aspectRatio: "4/3", background: '#f3efe8' }}>
              {allImages.length > 1 ? (
                <Swiper
                  modules={[Pagination, Navigation]}
                  pagination={{ clickable: true }}
                  navigation
                  loop={allImages.length > 1}
                  className="w-full h-full product-swiper"
                  style={{ height: "100%" }}
                >
                  {allImages.map((src, idx) => (
                    <SwiperSlide key={idx}>
                      <img
                        src={src}
                        alt={`${product.name} ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </SwiperSlide>
                  ))}
                </Swiper>
              ) : allImages.length === 1 ? (
                <img
                  src={allImages[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-20 h-20" style={{ color: 'rgba(107,93,77,0.15)' }} />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-5 pb-4">
              {/* Category + rating */}
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="text-xs font-bold px-2.5 py-1"
                  style={{ background: 'rgba(27,67,50,0.08)', color: '#4a7c59', borderRadius: '2px' }}
                >
                  {product.category}
                </span>
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-current" />
                  ))}
                </div>
              </div>

              {/* Name */}
              <h2 className="text-xl font-black text-gray-900 mb-2 leading-tight">
                {product.name}
              </h2>

              {/* Description */}
              {product.description && (
                <p className="text-gray-500 text-sm leading-relaxed mb-4">
                  {product.description}
                </p>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-1.5 mb-4">
                {(product.discountPercent ?? 0) > 0 && (
                  <span className="text-gray-400 text-base line-through">
                    {price.toFixed(2)}
                  </span>
                )}
                <span className="text-3xl font-black" style={{ color: '#c17f3a' }}>
                  {discountedPrice.toFixed(2)}
                </span>
                <span className="text-gray-400 text-sm">
                  ل.س / {product.unitType || product.unit || "قطعة"}
                </span>
                {(product.discountPercent ?? 0) > 0 && (
                  <span className="bg-red-100 text-red-600 text-xs font-black px-2 py-0.5 rounded-full">
                    -{product.discountPercent}%
                  </span>
                )}
              </div>

              {/* Stock warning */}
              {product.stock > 0 && product.stock <= 10 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-700 font-medium">
                  ⚠️ كمية محدودة — متبقي {product.stock} فقط
                </div>
              )}
            </div>
          </div>

          {/* ── Action bar (ALWAYS visible at bottom) ── */}
          <div
            className="flex-shrink-0 px-5 pt-3 pb-5 bg-white"
            style={{ borderTop: '1px solid rgba(208,200,188,0.3)', paddingBottom: "max(20px, env(safe-area-inset-bottom, 20px))" }}
          >
            {isOutOfStock ? (
              <div className="w-full py-4 text-center text-sm font-medium" style={{ color: 'rgba(107,93,77,0.4)', background: '#f3efe8', borderRadius: '12px', border: '1px solid rgba(208,200,188,0.3)' }}>
                نفذت الكمية
              </div>
            ) : quantity === 0 ? (
              <button
                onClick={handleAdd}
                className="w-full flex items-center justify-center gap-2 active:scale-95 text-white font-black py-4 rounded-2xl text-base transition-all"
                style={{ background: '#2c2418', boxShadow: '0 4px 16px rgba(44,36,24,0.2)' }}
              >
                <ShoppingCart className="w-5 h-5" />
                أضف للسلة
              </button>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-2xl overflow-hidden" style={{ background: 'rgba(193,127,58,0.06)', border: '1px solid rgba(193,127,58,0.2)' }}>
                  <button
                    onClick={() => updateQuantity(product.id, quantity - 1)}
                    className="flex-1 flex items-center justify-center py-4 active:bg-black/5 transition-colors font-bold"
                    style={{ color: '#c17f3a' }}
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <div className="flex-1 text-center">
                    <span className="font-black text-xl" style={{ color: '#2c2418' }}>{quantity}</span>
                    <p className="text-xs" style={{ color: 'rgba(107,93,77,0.5)' }}>{product.unit || "قطعة"}</p>
                  </div>
                  <button
                    onClick={() => updateQuantity(product.id, quantity + 1)}
                    className="flex-1 flex items-center justify-center py-4 active:bg-black/5 transition-colors font-bold"
                    style={{ color: '#c17f3a' }}
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                <div className="text-center text-sm" style={{ color: '#6b5d4d' }}>
                  الإجمالي:{" "}
                  <span className="font-black" style={{ color: '#c17f3a' }}>
                    {(discountedPrice * quantity).toFixed(2)} ل.س
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @media (min-width: 768px) {
          @keyframes slideUp {
            from { transform: scale(0.95); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
          }
        }
        .product-swiper .swiper-pagination-bullet-active {
          background: #1b4332;
        }
        .product-swiper .swiper-button-next,
        .product-swiper .swiper-button-prev {
          color: #1b4332;
          transform: scale(0.6);
        }
      `}</style>
    </>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────
export default function ProductCard({ product, onVariantSelect, isPriceLocked, onActivatePrice }: { product: Product; onVariantSelect?: (productId: number) => void; isPriceLocked?: boolean; onActivatePrice?: () => void }) {
  const { items, addItem, updateQuantity, removeItem } = useCart();
  const price = parseFloat(product.price as string);
  const wholesalePrice = product.wholesalePrice ? parseFloat(product.wholesalePrice as string) : null;
  const unitsPerCase = product.unitsPerCase ?? 1;
  const unitType = product.unitType || product.unit || "قطعة";
  const hasWholesale = wholesalePrice !== null && wholesalePrice > 0;

  // نوع الشراء المختار على الكرت
  const [purchaseMode, setPurchaseMode] = useState<'retail' | 'wholesale'>('retail');
  const [justAdded, setJustAdded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [, navigate] = useLocation();

  // خصم المفرق
  const retailDiscount = product.discountPercent ?? 0;
  const discountedRetailPrice = retailDiscount > 0 ? price * (1 - retailDiscount / 100) : price;

  // خصم الجملة
  const wholesaleDiscount = product.wholesaleDiscount ?? 0;
  const discountedWholesalePrice = hasWholesale
    ? (wholesaleDiscount > 0 ? wholesalePrice! * (1 - wholesaleDiscount / 100) : wholesalePrice!)
    : null;

  // السعر الفعلي حسب الوضع المختار
  const activePrice = purchaseMode === 'wholesale' && discountedWholesalePrice !== null
    ? discountedWholesalePrice
    : discountedRetailPrice;
  const activeUnit = purchaseMode === 'wholesale' ? `طرد (${unitsPerCase} ${unitType})` : (product.unit || "قطعة");

  // عنصر السلة لهذا المنتج بنوع الشراء الحالي
  const cartItem = items.find((i) => i.id === product.id && i.purchaseType === purchaseMode);
  const quantity = cartItem?.quantity ?? 0;
  const isOutOfStock = product.stock === 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const initialQty = purchaseMode === 'wholesale' ? unitsPerCase : 1;
    addItem({
      id: product.id,
      name: product.name,
      price: activePrice,
      originalPrice: purchaseMode === 'retail' && retailDiscount > 0 ? price
        : purchaseMode === 'wholesale' && wholesaleDiscount > 0 ? wholesalePrice!
        : undefined,
      imageUrl: product.imageUrl,
      unit: activeUnit,
      purchaseType: purchaseMode,
      unitsPerCase: purchaseMode === 'wholesale' ? unitsPerCase : undefined,
      unitType: purchaseMode === 'wholesale' ? unitType : undefined,
    }, initialQty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
    toast.success(purchaseMode === 'wholesale' ? `تم إضافة طرد للسلة ✓` : `تمت الإضافة للسلة ✓`, {
      description: product.name,
      duration: 1500,
    });
  };

  const handleIncrease = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (purchaseMode === 'wholesale') {
      updateQuantity(product.id, quantity + unitsPerCase, purchaseMode);
    } else {
      updateQuantity(product.id, quantity + 1, purchaseMode);
    }
  };

  const handleDecrease = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (purchaseMode === 'wholesale') {
      const newQty = quantity - unitsPerCase;
      if (newQty <= 0) removeItem(product.id, purchaseMode);
      else updateQuantity(product.id, newQty, purchaseMode);
    } else {
      updateQuantity(product.id, quantity - 1, purchaseMode);
    }
  };

  return (
    <>
      {/* Card */}
      <div className="product-card overflow-hidden flex flex-col select-none" style={{ background: '#ffffff', border: '1px solid rgba(208,200,188,0.35)', borderRadius: '2px', transition: 'transform 0.25s ease, box-shadow 0.25s ease' }} onMouseEnter={e => { if (window.innerWidth >= 768) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(193,127,58,0.08)'; } }} onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
        {/* Image */}
        <div
          className="relative overflow-hidden cursor-pointer active:opacity-90 transition-opacity"
          style={{ aspectRatio: "1/1", background: '#f3efe8' }}
          onClick={() => navigate(`/product/${product.id}`)}
        >
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #f3efe8, #ede8e0)' }}>
              <Package className="w-12 h-12" style={{ color: 'rgba(107,93,77,0.15)' }} />
            </div>
          )}

          {/* Category badge */}
          <div className="absolute top-1.5 right-1.5">
            <span style={categoryBadgeStyle}>
              {product.category}
            </span>
          </div>

          {/* Multi-image indicator */}
          {product.images && product.images.length > 1 && (
            <div className="absolute bottom-1 left-1 bg-black/50 text-white text-[9px] font-bold px-1 py-0.5 rounded-full">
              {product.images.length}+
            </div>
          )}

          {/* Discount badge - only show for active mode */}
          {((purchaseMode === 'retail' && retailDiscount > 0) || (purchaseMode === 'wholesale' && wholesaleDiscount > 0)) && (
            <div className="absolute top-1 left-1">
              <div
                className="flex flex-col items-center justify-center bg-gradient-to-br from-red-500 to-rose-600 text-white rounded-xl shadow-lg"
                style={{ width: 32, height: 32 }}
              >
                <span className="text-[11px] font-black leading-none">
                  {purchaseMode === 'wholesale' ? wholesaleDiscount : retailDiscount}%
                </span>
              </div>
            </div>
          )}

          {/* "New" badge - Glow Pill - top-left, below discount if exists */}
          {(product as any).isNew === 1 && !((purchaseMode === 'retail' && (product as any).discountPercent > 0) || (purchaseMode === 'wholesale' && (product as any).wholesaleDiscount > 0)) && (
            <div className="absolute top-1.5 left-1.5">
              <span style={{
                background: "rgba(27,67,50,0.85)",
                border: "1px solid #4a7c59",
                color: "#ffffff",
                fontSize: "8px",
                fontWeight: "800",
                padding: "2px 6px",
                borderRadius: "2px",
                letterSpacing: "0.5px",
                backdropFilter: "blur(8px)",
                boxShadow: "0 0 10px rgba(27,67,50,0.25)",
                display: "inline-block"
              }}>NEW</span>
            </div>
          )}
          {/* "New" badge when discount also exists - show below discount badge */}
          {(product as any).isNew === 1 && ((purchaseMode === 'retail' && (product as any).discountPercent > 0) || (purchaseMode === 'wholesale' && (product as any).wholesaleDiscount > 0)) && (
            <div className="absolute top-9 left-1.5">
              <span style={{
                background: "rgba(27,67,50,0.85)",
                border: "1px solid #4a7c59",
                color: "#ffffff",
                fontSize: "8px",
                fontWeight: "800",
                padding: "2px 6px",
                borderRadius: "2px",
                letterSpacing: "0.5px",
                backdropFilter: "blur(8px)",
                boxShadow: "0 0 10px rgba(27,67,50,0.25)",
                display: "inline-block"
              }}>NEW</span>
            </div>
          )}
          {/* Out of stock overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white font-bold text-xs bg-red-500 px-2.5 py-1 rounded-full">
                نفذت الكمية
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-2 sm:p-3 flex flex-col flex-1 gap-1.5" dir="rtl">
          <h3
            className="font-bold text-[12px] sm:text-sm leading-snug cursor-pointer transition-colors active:text-[#1b4332] md:hover:text-[#1b4332]"
            style={{
              color: '#2c2418',
              minHeight: "2.1rem",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
            onClick={() => navigate(`/product/${product.id}`)}
          >
            {product.name}
          </h3>

          {/* Wholesale/Retail toggle - only show if product has wholesale price */}
          {hasWholesale && (
            <div className="flex overflow-hidden text-[10px] font-bold" style={{ border: '1px solid rgba(208,200,188,0.4)', borderRadius: '2px' }} onClick={e => e.stopPropagation()}>
              <button
                onClick={() => setPurchaseMode('retail')}
                className="flex-1 py-1 transition-colors"
                style={purchaseMode === 'retail' ? { background: 'rgba(27,67,50,0.08)', color: '#1b4332' } : { background: 'transparent', color: 'rgba(107,93,77,0.4)' }}
              >
                مفرق
              </button>
              <button
                onClick={() => setPurchaseMode('wholesale')}
                className="flex-1 py-1.5 transition-colors"
                style={purchaseMode === 'wholesale' ? { background: '#1b4332', color: '#fff' } : { background: 'transparent', color: 'rgba(107,93,77,0.4)' }}
              >
                جملة
              </button>
            </div>
          )}

          {/* Price — locked state */}
          {isPriceLocked ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 px-3 py-2" style={{ background: 'rgba(193,127,58,0.06)', border: '1px solid rgba(193,127,58,0.2)', borderRadius: '2px' }}>
                <Lock className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#c17f3a' }} />
                <span className="text-xs font-bold" style={{ color: '#c17f3a' }}>السعر مخفي</span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onActivatePrice?.(); }}
                className="w-full py-2.5 text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1.5"
                style={{ background: '#c17f3a', color: '#fff', borderRadius: '2px' }}
              >
                <Lock className="w-3.5 h-3.5" />
                تفعيل الأسعار
              </button>
            </div>
          ) : null}

          {/* Price */}
          {!isPriceLocked && (<div className="flex flex-col gap-0.5">
            {purchaseMode === 'wholesale' && hasWholesale ? (
              <>
                {wholesaleDiscount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400 text-[11px] line-through">
                      {wholesalePrice!.toFixed(2)}
                    </span>
                    <span className="bg-red-100 text-red-600 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                      -{wholesaleDiscount}%
                    </span>
                  </div>
                )}
            <div className="flex items-baseline gap-1">
                      <span className="font-black text-sm" style={{ color: '#1b4332' }}>
                  {discountedWholesalePrice!.toFixed(2)}
                </span>
                <span className="text-xs" style={{ color: 'rgba(107,93,77,0.45)' }}>ل.س/طرد</span>
              </div>
                <p className="text-[10px]" style={{ color: 'rgba(27,67,50,0.5)' }}>{unitsPerCase} {unitType} بالطرد</p>
              </>
            ) : retailDiscount > 0 ? (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-400 text-[11px] line-through">
                    {price.toFixed(2)}
                  </span>
                  <span className="bg-red-100 text-red-600 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                    -{retailDiscount}%
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                <span className="font-black text-sm" style={{ color: '#c17f3a' }}>
                  {discountedRetailPrice.toFixed(2)}
                </span>
                <span className="text-xs" style={{ color: 'rgba(107,93,77,0.45)' }}>
                  ل.س/{unitType}
                </span>
                </div>
              </>
            ) : (
              <div className="flex items-baseline gap-1">
                <span className="font-black text-sm" style={{ color: '#c17f3a' }}>
                  {price.toFixed(2)}
                </span>
                <span className="text-xs" style={{ color: 'rgba(107,93,77,0.45)' }}>
                  ل.س/{unitType}
                </span>
              </div>
            )}
          </div>)}


          {/* Cart controls — hidden when locked */}
          {isPriceLocked ? null : isOutOfStock ? (
            <div className="w-full py-2 text-center text-xs" style={{ color: 'rgba(107,93,77,0.4)', background: '#f3efe8', border: '1px solid rgba(208,200,188,0.3)', borderRadius: '2px' }}>
              غير متوفر
            </div>
          ) : quantity === 0 ? (
            <button
              onClick={handleAdd}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 text-[11px] sm:text-sm font-bold transition-all active:scale-[0.97]"
              style={justAdded
                ? { background: '#1b4332', color: '#fff', borderRadius: '2px' }
                : purchaseMode === 'wholesale'
                  ? { background: '#1b4332', color: '#fff', borderRadius: '2px' }
                  : { background: '#2c2418', color: '#fff', borderRadius: '2px' }
              }
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  {purchaseMode === 'wholesale' ? 'تم إضافة طرد' : 'تمت الإضافة'}
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5" />
                  {purchaseMode === 'wholesale' ? `أضف طرداً` : 'أضف للسلة'}
                </>
              )}
            </button>
          ) : (
            <div
              className="flex items-center justify-between overflow-hidden"
              style={{ background: purchaseMode === 'wholesale' ? 'rgba(27,67,50,0.06)' : 'rgba(193,127,58,0.06)', border: `1px solid ${purchaseMode === 'wholesale' ? 'rgba(27,67,50,0.2)' : 'rgba(193,127,58,0.2)'}`, borderRadius: '2px' }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={handleDecrease}
                className="flex-1 flex items-center justify-center py-3 transition-colors font-bold active:bg-black/5"
                style={{ color: purchaseMode === 'wholesale' ? '#1b4332' : '#c17f3a', minHeight: '44px' }}
                aria-label="تقليل الكمية"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="flex-1 text-center font-black text-base" style={{ color: purchaseMode === 'wholesale' ? '#1b4332' : '#c17f3a' }}>
                {purchaseMode === 'wholesale' ? `${quantity / unitsPerCase}ط` : quantity}
              </span>
              <button
                onClick={handleIncrease}
                className="flex-1 flex items-center justify-center py-3 transition-colors font-bold active:bg-black/5"
                style={{ color: purchaseMode === 'wholesale' ? '#1b4332' : '#c17f3a', minHeight: '44px' }}
                aria-label="زيادة الكمية"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Product Detail Modal - replaced by ProductPage route */}
    </>
  );
}
