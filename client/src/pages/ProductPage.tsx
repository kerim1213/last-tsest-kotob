import { useParams, useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import PriceActivationModal from "@/components/PriceActivationModal";
import {
  ShoppingCart,
  ArrowRight,
  Plus,
  Minus,
  ChevronRight,
  ChevronLeft,
  ZoomIn,
  Check,
  Share2,
  Package,
  Home,
  Store,
  Tag,
  ChevronDown,
  Box,
  Layers,
  Hash,
  Truck,
  ArrowLeft,
} from "lucide-react";

/* ── Midnight Forge Design Tokens (Warm Beige Theme) ── */
const MF = {
  surface: "#faf8f5",
  surfaceLow: "#f7f4ef",
  surfaceContainer: "#f3efe8",
  surfaceHigh: "#ede8e0",
  surfaceHighest: "#e5dfd6",
  surfaceBright: "#fdfcfa",
  primary: "#3f6653",
  primaryContainer: "#c1ecd4",
  onPrimary: "#ffffff",
  secondary: "#a93710",
  secondaryContainer: "#d33a01",
  onSecondary: "#ffffff",
  tertiary: "#805600",
  tertiaryFixed: "#ffba38",
  onSurface: "#2c2418",
  onSurfaceVariant: "#6b5d4d",
  outline: "#8a7a68",
  outlineVariant: "#d4ccc0",
  error: "#ba1a1a",
  errorContainer: "#ffdad6",
};

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const productId = parseInt(params.id || "0");
  const { user } = useAuth();
  const [showPriceModal, setShowPriceModal] = useState(false);

  const { data: product, isLoading, error } = trpc.products.getWithImagesPublic.useQuery(
    { id: productId },
    { enabled: !!productId }
  );

  const categoryLocked = !!(product as any)?.categoryPriceLocked;
  const { data: priceApproval, isLoading: approvalLoading } = trpc.priceAccess.checkApproval.useQuery(
    { categoryId: (product as any)?.categoryId ?? 0, userId: user?.id ?? null },
    { enabled: !!product && categoryLocked }
  );
  const isPriceLocked = categoryLocked && (approvalLoading || !priceApproval?.approved);

  const { data: variantsData } = trpc.variants.getByProduct.useQuery(
    { productId },
    { enabled: !!productId }
  );

  const variantProducts = Array.isArray(variantsData) ? variantsData : [];

  const { items, addItem, updateQuantity, removeItem, setIsOpen } = useCart();
  const [activeImg, setActiveImg] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [purchaseMode, setPurchaseMode] = useState<"retail" | "wholesale">("retail");
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>("desc");

  useEffect(() => { setActiveImg(0); }, [productId]);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: MF.surface, fontFamily: "'Cairo', 'Manrope', sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
          <div style={{ width: "40px", height: "40px", border: `3px solid ${MF.primary}`, borderTopColor: "transparent", borderRadius: "50%", animation: "mf-spin 0.8s linear infinite" }} />
          <p style={{ color: MF.outline, fontSize: "14px" }}>جاري التحميل...</p>
        </div>
        <style>{`@keyframes mf-spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: MF.surface, fontFamily: "'Cairo', 'Manrope', sans-serif" }}>
        <div style={{ textAlign: "center" }}>
          <Package style={{ width: "64px", height: "64px", color: MF.outlineVariant, margin: "0 auto 16px" }} />
          <p style={{ color: MF.onSurface, fontSize: "18px", fontWeight: "700", fontFamily: "'Cairo', sans-serif" }}>المنتج غير موجود</p>
          <button
            onClick={() => navigate("/shop")}
            style={{ marginTop: "16px", padding: "12px 32px", background: MF.primary, color: MF.onPrimary, border: "none", borderRadius: "2px", fontWeight: "700", cursor: "pointer", fontFamily: "'Cairo', sans-serif", fontSize: "14px" }}
          >
            العودة للمتجر
          </button>
        </div>
      </div>
    );
  }

  /* ── Images ── */
  const images: string[] = [];
  if ((product as any).images?.length > 0) {
    images.push(...(product as any).images.map((img: any) => img.imageUrl));
  } else if (product.imageUrl) {
    images.push(product.imageUrl);
  }

  /* ── Pricing ── */
  const price = parseFloat(product.price as string);
  const wholesalePrice = product.wholesalePrice ? parseFloat(product.wholesalePrice as string) : null;
  const hasWholesale = wholesalePrice !== null && wholesalePrice > 0;
  const unitsPerCase = (product as any).unitsPerCase ?? 1;
  const retailDiscount = (product as any).discountPercent ?? 0;
  const wholesaleDiscount = (product as any).wholesaleDiscount ?? 0;
  const discountedRetailPrice = retailDiscount > 0 ? price * (1 - retailDiscount / 100) : price;
  const discountedWholesalePrice = wholesalePrice
    ? wholesaleDiscount > 0 ? wholesalePrice * (1 - wholesaleDiscount / 100) : wholesalePrice
    : null;
  const activePrice = purchaseMode === "wholesale" && discountedWholesalePrice !== null
    ? discountedWholesalePrice : discountedRetailPrice;
  const activeDiscount = purchaseMode === "wholesale" ? wholesaleDiscount : retailDiscount;
  const originalPrice = purchaseMode === "wholesale" ? wholesalePrice! : price;

  /* ── Cart ── */
  const cartItem = items.find((i) => i.id === product.id && i.purchaseType === purchaseMode);
  const quantity = cartItem?.quantity ?? 0;

  const handleAdd = () => {
    if (isPriceLocked) { setShowPriceModal(true); return; }
    addItem({
      id: product.id,
      name: product.name,
      price: activePrice,
      originalPrice: activeDiscount > 0 ? originalPrice : undefined,
      imageUrl: product.imageUrl,
      unit: product.unit,
      purchaseType: purchaseMode,
      unitsPerCase: purchaseMode === "wholesale" ? unitsPerCase : undefined,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
    toast.success("تمت الإضافة للسلة");
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/product/${product.id}`;
    const text = `${product.name} — ${activePrice.toFixed(2)} ل.س\n${url}`;
    if (navigator.share) {
      try { await navigator.share({ title: product.name, text, url }); return; } catch {}
    }
    await navigator.clipboard.writeText(url);
    toast.success("تم نسخ الرابط");
  };

  const prevImg = () => setActiveImg((i) => (i - 1 + images.length) % images.length);
  const nextImg = () => setActiveImg((i) => (i + 1) % images.length);

  const isOutOfStock = product.stock === 0;
  const categoryName = (product as any).categoryName ?? product.category ?? "";
  const categoryId = (product as any).categoryId;
  const categorySlug = (product as any).categorySlug ?? "";

  const toggleAccordion = (key: string) => setOpenAccordion(prev => prev === key ? null : key);

  /* ── Bento specs (only show filled ones) ── */
  const specs: { icon: React.ReactNode; label: string; value: string }[] = [];
  if (product.unit) specs.push({ icon: <Box className="w-5 h-5" />, label: "الوحدة", value: product.unit });
  if (unitsPerCase > 1) specs.push({ icon: <Layers className="w-5 h-5" />, label: "الطرد", value: `${unitsPerCase} قطعة` });
  if ((product as any).sku) specs.push({ icon: <Hash className="w-5 h-5" />, label: "الرمز", value: (product as any).sku });
  if (!isOutOfStock) specs.push({ icon: <Truck className="w-5 h-5" />, label: "التوصيل", value: "متاح" });

  return (
    <div dir="rtl" style={{ background: MF.surface, minHeight: "100vh", fontFamily: "'Cairo', 'Manrope', sans-serif" }}>

      {/* ═══════════ DESKTOP: TWO-COLUMN / MOBILE: STACKED ═══════════ */}
      <div className="mf-layout" style={{ maxWidth: "1200px", margin: "0 auto" }}>

        {/* ── Breadcrumb Navigation ── */}
        <div className="mf-breadcrumb" style={{
          padding: "12px 24px", display: "flex", alignItems: "center",
          gap: "8px", fontSize: "13px", color: MF.onSurfaceVariant,
          flexWrap: "wrap", fontFamily: "'Cairo', sans-serif",
        }}>
          <button onClick={() => navigate("/")} style={{
            color: MF.primary, background: "none", border: "none",
            cursor: "pointer", display: "flex", alignItems: "center", gap: "4px",
            fontFamily: "'Cairo', sans-serif", fontSize: "13px", fontWeight: "500",
          }}>
            <Home className="w-3.5 h-3.5" /> الرئيسية
          </button>
          <ChevronLeft className="w-3.5 h-3.5" style={{ color: MF.outlineVariant }} />
          <button onClick={() => navigate("/shop")} style={{
            color: MF.primary, background: "none", border: "none",
            cursor: "pointer", fontFamily: "'Cairo', sans-serif", fontSize: "13px", fontWeight: "500",
          }}>
            المتجر
          </button>
          {categoryName && (
            <>
              <ChevronLeft className="w-3.5 h-3.5" style={{ color: MF.outlineVariant }} />
              <button onClick={() => categorySlug ? navigate(`/category/${categorySlug}`) : navigate("/shop")} style={{
                color: MF.primary, background: "none", border: "none",
                cursor: "pointer", fontFamily: "'Cairo', sans-serif", fontSize: "13px", fontWeight: "500",
              }}>
                {categoryName}
              </button>
            </>
          )}
          <ChevronLeft className="w-3.5 h-3.5" style={{ color: MF.outlineVariant }} />
          <span style={{ color: MF.onSurface, fontWeight: "600" }}>{product.name}</span>
        </div>

        <div className="mf-grid">
          {/* ═══════════ LEFT: IMAGE GALLERY ═══════════ */}
          <div className="mf-gallery">
            {/* Main Image */}
            <div
              className="mf-main-image"
              style={{
                position: "relative",
                background: MF.surfaceLow,
                borderRadius: "4px",
                overflow: "hidden",
                aspectRatio: "1",
              }}
              onTouchStart={e => setTouchStart(e.touches[0].clientX)}
              onTouchEnd={e => {
                if (touchStart === null || images.length <= 1) return;
                const diff = touchStart - e.changedTouches[0].clientX;
                if (Math.abs(diff) > 50) { diff > 0 ? nextImg() : prevImg(); }
                setTouchStart(null);
              }}
            >
              {images.length > 0 ? (
                <img
                  src={images[activeImg]}
                  alt={product.name}
                  onClick={() => setLightbox(true)}
                  style={{
                    width: "100%", height: "100%", objectFit: "contain",
                    padding: "24px", cursor: "zoom-in",
                    transition: "transform 0.3s",
                  }}
                />
              ) : (
                <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Package style={{ width: "80px", height: "80px", color: MF.outlineVariant }} />
                </div>
              )}

              {/* Badges */}
              <div style={{ position: "absolute", top: "16px", right: "16px", display: "flex", flexDirection: "column", gap: "6px" }}>
                {(product as any).isNew === 1 && (
                  <span style={{
                    background: MF.primary, color: MF.onPrimary,
                    fontSize: "10px", fontWeight: "700", padding: "4px 12px",
                    borderRadius: "2px", letterSpacing: "0.15em",
                    fontFamily: "'Cairo', sans-serif",
                  }}>جديد</span>
                )}
                {activeDiscount > 0 && (
                  <span style={{
                    background: MF.secondaryContainer, color: MF.onSecondary,
                    fontSize: "10px", fontWeight: "700", padding: "4px 12px",
                    borderRadius: "2px", letterSpacing: "0.1em",
                    fontFamily: "'Cairo', sans-serif",
                  }}>خصم {activeDiscount}%</span>
                )}
              </div>

              {/* Navigation Arrows */}
              {images.length > 1 && (
                <>
                  <button onClick={prevImg} className="mf-img-nav" style={{
                    position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
                    width: "36px", height: "36px", background: "rgba(255,255,255,0.9)", border: "none",
                    borderRadius: "50%", color: MF.onSurface, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  }}>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button onClick={nextImg} className="mf-img-nav" style={{
                    position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)",
                    width: "36px", height: "36px", background: "rgba(255,255,255,0.9)", border: "none",
                    borderRadius: "50%", color: MF.onSurface, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  }}>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Zoom button */}
              {images.length > 0 && (
                <button onClick={() => setLightbox(true)} style={{
                  position: "absolute", bottom: "12px", left: "12px",
                  width: "32px", height: "32px", background: "rgba(255,255,255,0.9)",
                  border: "none", borderRadius: "50%", color: MF.onSurfaceVariant,
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                }}>
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Image counter */}
              {images.length > 1 && (
                <div style={{
                  position: "absolute", bottom: "12px", right: "12px",
                  background: "rgba(0,0,0,0.5)", color: "white",
                  fontSize: "11px", fontWeight: "600", padding: "4px 10px",
                  borderRadius: "100px",
                }}>
                  {activeImg + 1} / {images.length}
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImg(idx)}
                    style={{
                      width: "64px", height: "64px", borderRadius: "4px",
                      background: idx === activeImg ? MF.surfaceHigh : MF.surfaceLow,
                      overflow: "hidden", cursor: "pointer", padding: "6px",
                      border: "none",
                      outline: idx === activeImg ? `2px solid ${MF.primary}` : "none",
                      outlineOffset: "-2px",
                      transition: "all 0.2s",
                    }}
                  >
                    <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  </button>
                ))}
              </div>
            )}

            {/* Swipe dots (mobile) */}
            {images.length > 1 && (
              <div className="mf-swipe-dots" style={{
                display: "none", justifyContent: "center", gap: "6px",
                marginTop: "12px",
              }}>
                {images.map((_, idx) => (
                  <span key={idx} onClick={() => setActiveImg(idx)} style={{
                    width: idx === activeImg ? "20px" : "6px", height: "6px",
                    borderRadius: "100px", cursor: "pointer",
                    background: idx === activeImg ? MF.primary : MF.outlineVariant,
                    transition: "all 0.25s",
                  }} />
                ))}
              </div>
            )}
          </div>

          {/* ═══════════ RIGHT: PRODUCT INFO ═══════════ */}
          <div className="mf-info">

            {/* Category */}
            {categoryName && (
              <button
                onClick={() => categorySlug ? navigate(`/category/${categorySlug}`) : navigate("/shop")}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "6px",
                  background: MF.primaryContainer, color: MF.primary,
                  fontSize: "11px", fontWeight: "700", padding: "5px 14px",
                  borderRadius: "2px", border: "none", cursor: "pointer",
                  letterSpacing: "0.12em", fontFamily: "'Cairo', sans-serif",
                  marginBottom: "12px",
                }}
              >
                <Tag className="w-3.5 h-3.5" />
                {categoryName}
              </button>
            )}

            {/* Title */}
            <h1 style={{
              fontSize: "28px", fontWeight: "800", color: MF.onSurface,
              lineHeight: "1.4", fontFamily: "'Cairo', sans-serif",
              margin: "0 0 8px",
            }}>
              {product.name}
            </h1>

            {/* Short description */}
            {product.description && (
              <p style={{
                fontSize: "14px", color: MF.onSurfaceVariant,
                lineHeight: "1.8", fontFamily: "'Cairo', 'Manrope', sans-serif",
                margin: "0 0 20px", fontWeight: "500",
              }}>
                {product.description}
              </p>
            )}

            {/* Stock indicator */}
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              fontSize: "11px", fontWeight: "700",
              letterSpacing: "0.1em", fontFamily: "'Cairo', sans-serif",
              color: isOutOfStock ? MF.error : MF.primary,
              marginBottom: "20px",
            }}>
              <span style={{
                width: "7px", height: "7px", borderRadius: "50%",
                background: isOutOfStock ? MF.error : MF.primary,
                boxShadow: isOutOfStock ? "none" : `0 0 8px ${MF.primary}55`,
              }} />
              {isOutOfStock ? "نفد المخزون" : "متوفر"}
            </div>

            {/* ── Price Block ── */}
            <div style={{
              background: MF.surfaceLow, borderRadius: "4px",
              padding: "20px", marginBottom: "20px",
            }}>
              {isPriceLocked ? (
                <div style={{ textAlign: "center", padding: "8px 0" }}>
                  <p style={{ color: MF.onSurfaceVariant, fontSize: "14px", marginBottom: "12px", fontFamily: "'Cairo', sans-serif" }}>السعر مخفي — يتطلب تفعيل</p>
                  <button
                    onClick={() => setShowPriceModal(true)}
                    style={{
                      background: MF.primary, color: MF.onPrimary, border: "none",
                      borderRadius: "2px", padding: "10px 28px", fontSize: "13px",
                      fontWeight: "700", cursor: "pointer", fontFamily: "'Cairo', sans-serif",
                    }}
                  >
                    تفعيل الأسعار
                  </button>
                </div>
              ) : (
                <>
                  {/* Retail / Wholesale Toggle */}
                  {hasWholesale && (
                    <div style={{ display: "flex", gap: "4px", marginBottom: "16px" }}>
                      <button
                        onClick={() => setPurchaseMode("retail")}
                        style={{
                          flex: 1, padding: "8px", border: "none", borderRadius: "2px",
                          cursor: "pointer", fontFamily: "'Cairo', sans-serif",
                          fontSize: "12px", fontWeight: "700",
                          background: purchaseMode === "retail" ? MF.primary : MF.surfaceContainer,
                          color: purchaseMode === "retail" ? MF.onPrimary : MF.onSurfaceVariant,
                          transition: "all 0.2s",
                        }}
                      >مفرق</button>
                      <button
                        onClick={() => setPurchaseMode("wholesale")}
                        style={{
                          flex: 1, padding: "8px", border: "none", borderRadius: "2px",
                          cursor: "pointer", fontFamily: "'Cairo', sans-serif",
                          fontSize: "12px", fontWeight: "700",
                          background: purchaseMode === "wholesale" ? MF.primary : MF.surfaceContainer,
                          color: purchaseMode === "wholesale" ? MF.onPrimary : MF.onSurfaceVariant,
                          transition: "all 0.2s",
                        }}
                      >جملة</button>
                    </div>
                  )}

                  {/* Price */}
                  <div style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{
                      fontSize: "32px", fontWeight: "900",
                      color: MF.secondary, fontFamily: "'Cairo', sans-serif",
                    }}>
                      {activePrice.toFixed(2)}
                    </span>
                    <span style={{ fontSize: "14px", color: MF.outline, fontWeight: "500" }}>
                      ل.س / {product.unit ?? "قطعة"}
                    </span>
                    {activeDiscount > 0 && (
                      <span style={{ fontSize: "15px", color: MF.outline, textDecoration: "line-through" }}>
                        {originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  {/* Wholesale hint */}
                  {hasWholesale && purchaseMode === "retail" && (
                    <div style={{
                      marginTop: "12px", padding: "10px 14px",
                      background: MF.surfaceContainer, borderRadius: "2px",
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                    }}>
                      <div style={{ fontSize: "12px", color: MF.primary, fontWeight: "600", fontFamily: "'Cairo', sans-serif" }}>
                        سعر الجملة: {discountedWholesalePrice?.toFixed(2)} ل.س
                      </div>
                      <span style={{ fontSize: "11px", color: MF.outline }}>({unitsPerCase}+ قطعة)</span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* ── Desktop Add to Cart (hidden on mobile — sticky bar handles it) ── */}
            <div className="mf-desktop-cart">
              {!isOutOfStock && !isPriceLocked && (
                <>
                  {quantity === 0 ? (
                    <button
                      onClick={handleAdd}
                      style={{
                        width: "100%", padding: "16px", background: MF.secondaryContainer,
                        color: MF.onSecondary, border: "none", borderRadius: "4px",
                        fontSize: "15px", fontWeight: "700", cursor: "pointer",
                        fontFamily: "'Cairo', sans-serif",
                        display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                        transition: "transform 0.1s",
                      }}
                      onMouseDown={e => (e.currentTarget.style.transform = "scale(0.98)")}
                      onMouseUp={e => (e.currentTarget.style.transform = "scale(1)")}
                    >
                      {justAdded ? <><Check className="w-5 h-5" /> تمت الإضافة</> : <><ShoppingCart className="w-5 h-5" /> أضف للسلة</>}
                    </button>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div style={{
                        display: "flex", alignItems: "center", flex: 1,
                        background: MF.surfaceContainer, borderRadius: "4px", overflow: "hidden",
                      }}>
                        <button
                          onClick={() => quantity - (purchaseMode === "wholesale" ? unitsPerCase : 1) <= 0 ? removeItem(product.id, purchaseMode) : updateQuantity(product.id, quantity - (purchaseMode === "wholesale" ? unitsPerCase : 1), purchaseMode)}
                          style={{ flex: 1, padding: "14px", background: "none", border: "none", color: MF.onSurfaceVariant, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <span style={{ flex: 1, textAlign: "center", fontSize: "17px", fontWeight: "800", color: MF.onSurface, fontFamily: "'Cairo', sans-serif" }}>
                          {purchaseMode === "wholesale" ? `${quantity / unitsPerCase} ط` : quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(product.id, quantity + (purchaseMode === "wholesale" ? unitsPerCase : 1), purchaseMode)}
                          style={{ flex: 1, padding: "14px", background: "none", border: "none", color: MF.primary, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                      <button
                        onClick={() => setIsOpen(true)}
                        style={{
                          padding: "14px 24px", background: MF.secondaryContainer,
                          color: MF.onSecondary, border: "none", borderRadius: "4px",
                          cursor: "pointer", fontFamily: "'Cairo', sans-serif",
                          fontSize: "14px", fontWeight: "700",
                          display: "flex", alignItems: "center", gap: "8px",
                        }}
                      >
                        <ShoppingCart className="w-4 h-4" /> السلة
                      </button>
                    </div>
                  )}
                </>
              )}
              {isPriceLocked && (
                <button
                  onClick={() => setShowPriceModal(true)}
                  style={{
                    width: "100%", padding: "16px", background: MF.surfaceContainer,
                    color: MF.onSurfaceVariant, border: "none", borderRadius: "4px",
                    fontSize: "15px", fontWeight: "700", cursor: "pointer",
                    fontFamily: "'Cairo', sans-serif",
                  }}
                >
                  طلب عرض سعر
                </button>
              )}
            </div>

            {/* ── Share (desktop) ── */}
            <button
              onClick={handleShare}
              className="mf-desktop-share"
              style={{
                marginTop: "12px", padding: "12px", background: "none",
                border: "none", cursor: "pointer", fontFamily: "'Cairo', sans-serif",
                fontSize: "12px", fontWeight: "600", color: MF.onSurfaceVariant,
                display: "flex", alignItems: "center", gap: "6px",
              }}
            >
              <Share2 className="w-4 h-4" /> مشاركة المنتج
            </button>
          </div>
        </div>

        {/* ═══════════ BELOW FOLD: Bento + Accordions + Related ═══════════ */}
        <div className="mf-below-fold" style={{ padding: "0 24px 180px" }}>

          {/* ── Bento Grid Specs ── */}
          {specs.length > 0 && (
            <div style={{
              display: "grid",
              gridTemplateColumns: specs.length >= 4 ? "1fr 1fr 1fr 1fr" : specs.length === 3 ? "1fr 1fr 1fr" : "1fr 1fr",
              gap: "10px", marginBottom: "28px",
            }}
              className="mf-bento"
            >
              {specs.map((s, i) => (
                <div key={i} style={{
                  background: MF.surfaceContainer, padding: "16px", borderRadius: "4px",
                  display: "flex", flexDirection: "column", gap: "10px",
                  transition: "background 0.2s", cursor: "default",
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = MF.surfaceHigh)}
                  onMouseLeave={e => (e.currentTarget.style.background = MF.surfaceContainer)}
                >
                  <span style={{ color: MF.primary }}>{s.icon}</span>
                  <div>
                    <p style={{ fontSize: "10px", color: MF.outline, textTransform: "uppercase", fontWeight: "700", letterSpacing: "0.15em", fontFamily: "'Cairo', sans-serif", margin: 0 }}>{s.label}</p>
                    <p style={{ fontSize: "16px", fontWeight: "800", color: MF.onSurface, fontFamily: "'Cairo', sans-serif", margin: "4px 0 0" }}>{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Accordions ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "32px" }}>
            {/* Description */}
            {product.description && (
              <div style={{ background: MF.surfaceLow, borderRadius: "4px", overflow: "hidden" }}>
                <button
                  onClick={() => toggleAccordion("desc")}
                  style={{
                    width: "100%", display: "flex", justifyContent: "space-between",
                    alignItems: "center", padding: "18px 20px", cursor: "pointer",
                    background: "none", border: "none", fontFamily: "'Cairo', sans-serif",
                  }}
                >
                  <span style={{ fontWeight: "700", fontSize: "13px", color: MF.onSurface, letterSpacing: "0.05em" }}>
                    وصف المنتج
                  </span>
                  <ChevronDown className="w-4 h-4" style={{
                    color: MF.onSurfaceVariant,
                    transform: openAccordion === "desc" ? "rotate(180deg)" : "rotate(0)",
                    transition: "transform 0.3s",
                  }} />
                </button>
                {openAccordion === "desc" && (
                  <div style={{ padding: "0 20px 20px" }}>
                    <p style={{
                      fontSize: "14px", color: MF.onSurfaceVariant, lineHeight: "2",
                      fontFamily: "'Cairo', 'Manrope', sans-serif", fontWeight: "500", margin: 0,
                    }}>
                      {product.description}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Wholesale Details */}
            {hasWholesale && (
              <div style={{ background: MF.surfaceLow, borderRadius: "4px", overflow: "hidden" }}>
                <button
                  onClick={() => toggleAccordion("wholesale")}
                  style={{
                    width: "100%", display: "flex", justifyContent: "space-between",
                    alignItems: "center", padding: "18px 20px", cursor: "pointer",
                    background: "none", border: "none", fontFamily: "'Cairo', sans-serif",
                  }}
                >
                  <span style={{ fontWeight: "700", fontSize: "13px", color: MF.onSurface, letterSpacing: "0.05em" }}>
                    تفاصيل الجملة
                  </span>
                  <ChevronDown className="w-4 h-4" style={{
                    color: MF.onSurfaceVariant,
                    transform: openAccordion === "wholesale" ? "rotate(180deg)" : "rotate(0)",
                    transition: "transform 0.3s",
                  }} />
                </button>
                {openAccordion === "wholesale" && (
                  <div style={{ padding: "0 20px 20px", fontSize: "14px", color: MF.onSurfaceVariant, fontFamily: "'Cairo', 'Manrope', sans-serif" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${MF.outlineVariant}30` }}>
                      <span style={{ color: MF.outline }}>سعر الجملة</span>
                      <span style={{ color: MF.onSurface, fontWeight: "700" }}>{discountedWholesalePrice?.toFixed(2)} ل.س</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${MF.outlineVariant}30` }}>
                      <span style={{ color: MF.outline }}>الحد الأدنى</span>
                      <span style={{ color: MF.onSurface, fontWeight: "700" }}>{unitsPerCase} قطعة</span>
                    </div>
                    {wholesaleDiscount > 0 && (
                      <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0" }}>
                        <span style={{ color: MF.outline }}>نسبة الخصم</span>
                        <span style={{ color: MF.secondary, fontWeight: "700" }}>{wholesaleDiscount}%</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>

          {/* ── Linked Variant Products (grouped by label) ── */}
          {variantProducts.length > 0 && (() => {
            const groups: Record<string, typeof variantProducts> = {};
            for (const v of variantProducts) {
              const label = (v as any).variantLabel || "منتجات مرتبطة";
              if (!groups[label]) groups[label] = [];
              groups[label].push(v);
            }
            return Object.entries(groups).map(([label, items]) => (
              <div key={label} style={{ marginBottom: "20px" }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  marginBottom: "14px",
                }}>
                  <div style={{
                    width: "4px", height: "20px", borderRadius: "2px",
                    background: MF.primary,
                  }} />
                  <h3 style={{
                    fontWeight: "800", fontSize: "14px",
                    color: MF.onSurface, margin: 0,
                    fontFamily: "'Cairo', sans-serif",
                  }}>
                    {label}
                  </h3>
                </div>
                <div
                  className="mf-related-scroll"
                  style={{
                    display: "flex", gap: "12px",
                    overflowX: "auto", paddingBottom: "12px",
                    scrollSnapType: "x mandatory",
                  }}
                >
                  {items.map((v: any) => (
                    <div
                      key={v.id}
                      onClick={() => navigate(`/product/${v.variantProductId}`)}
                      style={{
                        minWidth: "150px", maxWidth: "150px",
                        background: MF.surfaceContainer, borderRadius: "4px",
                        overflow: "hidden", cursor: "pointer",
                        scrollSnapAlign: "start", flexShrink: 0,
                        transition: "background 0.2s",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = MF.surfaceHigh)}
                      onMouseLeave={e => (e.currentTarget.style.background = MF.surfaceContainer)}
                    >
                      <div style={{
                        height: "120px", display: "flex", alignItems: "center",
                        justifyContent: "center", background: MF.surfaceLow, overflow: "hidden",
                      }}>
                        {v.variantProductImage ? (
                          <img src={v.variantProductImage} alt={v.variantProductName} style={{
                            width: "100%", height: "100%", objectFit: "contain", padding: "8px",
                          }} />
                        ) : (
                          <Package style={{ width: "36px", height: "36px", color: MF.outlineVariant }} />
                        )}
                      </div>
                      <div style={{ padding: "10px 12px" }}>
                        <p style={{
                          fontSize: "12px", fontWeight: "700", color: MF.onSurface,
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                          fontFamily: "'Cairo', sans-serif", margin: 0,
                        }}>{v.variantProductName}</p>
                        {v.variantProductPrice && (
                          <p style={{
                            fontSize: "14px", fontWeight: "800", color: MF.secondary,
                            fontFamily: "'Cairo', sans-serif", margin: "4px 0 0",
                          }}>{parseFloat(v.variantProductPrice).toFixed(2)} ل.س</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ));
          })()}
        </div>
      </div>

      {/* ═══════════ MOBILE STICKY BOTTOM BAR ═══════════ */}
      {!isOutOfStock && (
        <div className="mf-sticky-bar" style={{
          position: "fixed", bottom: 0, left: 0, width: "100%", zIndex: 30,
          background: "white",
          boxShadow: "0 -4px 20px rgba(0,0,0,0.08)",
          paddingBottom: "env(safe-area-inset-bottom)",
          display: "none", /* shown via CSS on mobile */
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px" }}>
            {/* Price */}
            <div style={{ flex: "0 0 auto" }}>
              <span style={{ fontSize: "20px", fontWeight: "900", color: MF.secondary, fontFamily: "'Cairo', sans-serif" }}>
                {activePrice.toFixed(2)}
              </span>
              <span style={{ fontSize: "11px", color: MF.outline, marginRight: "4px" }}>ل.س</span>
            </div>

            {/* Quantity (if in cart) */}
            {!isPriceLocked && quantity > 0 && (
              <div style={{
                display: "flex", alignItems: "center",
                background: MF.surfaceContainer, borderRadius: "8px",
                height: "44px",
              }}>
                <button
                  onClick={() => quantity - (purchaseMode === "wholesale" ? unitsPerCase : 1) <= 0 ? removeItem(product.id, purchaseMode) : updateQuantity(product.id, quantity - (purchaseMode === "wholesale" ? unitsPerCase : 1), purchaseMode)}
                  style={{
                    width: "40px", height: "100%", display: "flex", alignItems: "center",
                    justifyContent: "center", background: "none", border: "none",
                    cursor: "pointer", color: MF.onSurfaceVariant,
                  }}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span style={{ width: "28px", textAlign: "center", fontWeight: "800", fontSize: "14px", color: MF.onSurface, fontFamily: "'Cairo', sans-serif" }}>
                  {purchaseMode === "wholesale" ? `${quantity / unitsPerCase}` : quantity}
                </span>
                <button
                  onClick={() => updateQuantity(product.id, quantity + (purchaseMode === "wholesale" ? unitsPerCase : 1), purchaseMode)}
                  style={{
                    width: "40px", height: "100%", display: "flex", alignItems: "center",
                    justifyContent: "center", background: "none", border: "none",
                    cursor: "pointer", color: MF.primary,
                  }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* CTA */}
            {isPriceLocked ? (
              <button
                onClick={() => setShowPriceModal(true)}
                style={{
                  flex: 1, height: "44px",
                  background: MF.surfaceContainer, color: MF.onSurfaceVariant,
                  fontWeight: "700", fontSize: "13px",
                  border: "none", borderRadius: "8px", cursor: "pointer",
                  fontFamily: "'Cairo', sans-serif",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                }}
              >
                طلب عرض سعر
              </button>
            ) : (
              <button
                onClick={quantity === 0 ? handleAdd : () => setIsOpen(true)}
                style={{
                  flex: 1, height: "44px",
                  background: MF.secondaryContainer, color: MF.onSecondary,
                  fontWeight: "700", fontSize: "13px",
                  border: "none", borderRadius: "8px", cursor: "pointer",
                  fontFamily: "'Cairo', sans-serif",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                }}
              >
                <ShoppingCart className="w-4 h-4" />
                {justAdded ? "تمت الإضافة" : quantity > 0 ? "عرض السلة" : "أضف للسلة"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* ═══════════ LIGHTBOX ═══════════ */}
      {lightbox && images.length > 0 && (
        <div
          onClick={() => setLightbox(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <button onClick={() => setLightbox(false)} style={{
            position: "absolute", top: "16px", left: "16px",
            width: "40px", height: "40px", background: "rgba(255,255,255,0.1)",
            border: "none", borderRadius: "50%", color: "white",
            cursor: "pointer", fontSize: "18px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>✕</button>
          {images.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); prevImg(); }} style={{
                position: "absolute", right: "16px", top: "50%", transform: "translateY(-50%)",
                width: "44px", height: "44px", background: "rgba(255,255,255,0.1)",
                border: "none", borderRadius: "50%", color: "white", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <ChevronRight className="w-6 h-6" />
              </button>
              <button onClick={(e) => { e.stopPropagation(); nextImg(); }} style={{
                position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)",
                width: "44px", height: "44px", background: "rgba(255,255,255,0.1)",
                border: "none", borderRadius: "50%", color: "white", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <ChevronLeft className="w-6 h-6" />
              </button>
            </>
          )}
          <img src={images[activeImg]} alt={product.name} style={{ maxWidth: "90%", maxHeight: "90vh", objectFit: "contain" }} onClick={e => e.stopPropagation()} />
          {images.length > 1 && (
            <div style={{
              position: "absolute", bottom: "24px", left: "50%",
              transform: "translateX(-50%)", background: "rgba(0,0,0,0.5)",
              color: "white", fontSize: "13px", padding: "6px 14px", borderRadius: "100px",
            }}>
              {activeImg + 1} / {images.length}
            </div>
          )}
        </div>
      )}

      {/* ═══════════ PRICE ACTIVATION MODAL ═══════════ */}
      {showPriceModal && <PriceActivationModal onClose={() => setShowPriceModal(false)} />}

      {/* ═══════════ RESPONSIVE CSS ═══════════ */}
      <style>{`
        @keyframes mf-spin { to { transform: rotate(360deg); } }
        .mf-related-scroll::-webkit-scrollbar { display: none; }
        .mf-related-scroll { -ms-overflow-style: none; scrollbar-width: none; }

        /* ── Desktop: Two-column layout ── */
        @media (min-width: 769px) {

          .mf-grid {
            display: grid !important;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            padding: 32px 40px;
            align-items: start;
          }
          .mf-gallery { position: sticky; top: 24px; }
          .mf-main-image { aspect-ratio: 1 !important; }
          .mf-info { padding-top: 8px; }
          .mf-below-fold { max-width: 1200px; margin: 0 auto; padding: 0 40px 80px !important; }
          .mf-bento { grid-template-columns: repeat(4, 1fr) !important; }
          .mf-sticky-bar { display: none !important; }
          .mf-swipe-dots { display: none !important; }
          .mf-desktop-cart { display: block; margin-bottom: 0; }
          .mf-desktop-share { display: flex !important; }
        }

        /* ── Mobile ── */
        @media (max-width: 768px) {
          .mf-breadcrumb { padding: 8px 16px !important; font-size: 11px !important; }
          .mf-breadcrumb button { font-size: 11px !important; }
          .mf-grid {
            display: flex !important;
            flex-direction: column;
            gap: 0;
          }
          .mf-gallery { padding: 0 16px; }
          .mf-main-image { aspect-ratio: 1 !important; border-radius: 8px !important; }
          .mf-info { padding: 20px 16px 0; }
          .mf-below-fold { padding: 0 16px 160px !important; }
          .mf-bento { grid-template-columns: 1fr 1fr !important; }
          .mf-sticky-bar { display: block !important; }
          .mf-swipe-dots { display: flex !important; }
          .mf-img-nav { display: none !important; }
          .mf-desktop-cart { display: none !important; }
          .mf-desktop-share { display: none !important; }
          .whatsapp-float-btn { bottom: 80px !important; }
        }
      `}</style>
    </div>
  );
}
