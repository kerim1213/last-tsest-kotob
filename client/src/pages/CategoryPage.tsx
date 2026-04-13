import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { useState, useMemo } from "react";
import { ChevronLeft, Home, Package2, Search, SlidersHorizontal, X, ChevronDown, ChevronUp, Store } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import PriceActivationModal from "@/components/PriceActivationModal";
import { useAuth } from "@/_core/hooks/useAuth";

// ── Design tokens — LIGHT THEME (Cream & Copper) ───────────────────────────
const C = {
  bg:         '#faf8f5',
  surface:    '#ffffff',
  surfaceLow: '#f7f4ef',
  surfaceMid: '#f3efe8',
  surfaceHi:  '#ede8e0',
  border:     'rgba(208,200,188,0.4)',
  borderLight:'rgba(208,200,188,0.25)',
  primary:    '#1b4332',
  copper:     '#c17f3a',
  sage:       '#4a7c59',
  text:       '#2c2418',
  textMid:    '#6b5d4d',
  textDim:    'rgba(107,93,77,0.5)',
};

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSubId, setActiveSubId] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);
  // activeFilters: { [attributeId]: Set<value> }
  const [activeFilters, setActiveFilters] = useState<Record<number, Set<string>>>({});

  const { data, isLoading } = trpc.products.listBySlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug }
  );

  const category = data?.category;
  const breadcrumb = data?.breadcrumb ?? [];
  const subcategories = data?.subcategories ?? [];
  const allProducts = data?.products ?? [];

  // Check if user has price approval for this category
  const categoryLocked = !!(category as any)?.priceLocked;
  const { data: priceApproval, isLoading: approvalLoading } = trpc.priceAccess.checkApproval.useQuery(
    { categoryId: category?.id ?? 0, userId: user?.id ?? null },
    { enabled: !!category?.id && categoryLocked }
  );

  // Category is price-locked and user doesn't have approval
  // While approval is loading (and category IS locked), treat as locked to prevent price flash
  const isCategoryLocked = categoryLocked && (approvalLoading || !priceApproval?.approved);

  // Fetch attributes for this category
  const { data: categoryAttrs = [] } = trpc.categories.listAttributes.useQuery(
    { categoryId: category?.id! },
    { enabled: !!category?.id }
  );

  // Fetch attribute values for all products in this category
  const productIds = useMemo(() => allProducts.map(p => p.id), [allProducts]);
  const { data: allAttrValues = [] } = trpc.productAttributes.getForProducts.useQuery(
    { productIds },
    { enabled: productIds.length > 0 }
  );

  // Build a map: productId -> { attributeId -> value }
  const productAttrMap = useMemo(() => {
    const map: Record<number, Record<number, string>> = {};
    for (const v of allAttrValues as any[]) {
      if (!map[v.productId]) map[v.productId] = {};
      map[v.productId][v.attributeId] = v.value;
    }
    return map;
  }, [allAttrValues]);

  // Build available filter options per attribute (from actual product values)
  const filterOptions = useMemo(() => {
    const opts: Record<number, string[]> = {};
    for (const attr of categoryAttrs as any[]) {
      if (!attr.isActive) continue;
      const values = new Set<string>();
      for (const p of allProducts) {
        const val = productAttrMap[p.id]?.[attr.id];
        if (val) values.add(val);
      }
      if (values.size > 0) opts[attr.id] = Array.from(values).sort();
    }
    return opts;
  }, [categoryAttrs, allProducts, productAttrMap]);

  // Toggle a filter value
  function toggleFilter(attrId: number, value: string) {
    setActiveFilters(prev => {
      const current = new Set(prev[attrId] ?? []);
      if (current.has(value)) current.delete(value);
      else current.add(value);
      if (current.size === 0) {
        const next = { ...prev };
        delete next[attrId];
        return next;
      }
      return { ...prev, [attrId]: current };
    });
  }

  function clearAllFilters() {
    setActiveFilters({});
    setActiveSubId(null);
    setSearchQuery("");
  }

  const activeFilterCount = Object.values(activeFilters).reduce((sum, s) => sum + s.size, 0);

  // Filter products
  const filteredProducts = useMemo(() => {
    let prods = allProducts;
    if (activeSubId) {
      prods = prods.filter(p => p.categoryId === activeSubId);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      prods = prods.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q)
      );
    }
    // Apply dynamic attribute filters
    for (const [attrIdStr, values] of Object.entries(activeFilters)) {
      const attrId = Number(attrIdStr);
      if (values.size === 0) continue;
      prods = prods.filter(p => {
        const val = productAttrMap[p.id]?.[attrId];
        return val && values.has(val);
      });
    }
    // Sort: open-price products first, locked-price products last
    prods = [...prods].sort((a, b) => {
      const aLocked = (a as any).categoryPriceLocked ? 1 : 0;
      const bLocked = (b as any).categoryPriceLocked ? 1 : 0;
      return aLocked - bLocked;
    });
    return prods;
  }, [allProducts, activeSubId, searchQuery, activeFilters, productAttrMap]);

  const hasActiveFilters = activeFilterCount > 0 || !!activeSubId || !!searchQuery.trim();
  const hasFilterOptions = Object.keys(filterOptions).length > 0;

  if (isLoading) {
    return (
      <div style={{ background: C.bg, minHeight: '60vh' }} className="flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-10 h-10 rounded-full animate-spin"
            style={{ border: `4px solid ${C.borderLight}`, borderTopColor: C.primary }}
          />
          <p className="text-sm font-medium" style={{ color: C.textMid }}>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div style={{ background: C.bg, minHeight: '60vh' }} className="flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Package2 className="w-16 h-16 mx-auto mb-4" style={{ color: C.surfaceHi }} />
          <h2 className="text-xl font-bold mb-2" style={{ color: C.text }}>القسم غير موجود</h2>
          <p className="text-sm mb-6" style={{ color: C.textMid }}>لم يتم العثور على هذا القسم</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2.5 font-medium transition-colors"
            style={{
              background: C.primary,
              color: '#fff',
              borderRadius: '2px',
            }}
          >
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: C.bg, minHeight: '60vh' }} dir="rtl">
      {/* Breadcrumb Bar */}
      <div
        className="sticky top-16 z-20"
        style={{
          background: C.surface,
          borderBottom: `1px solid ${C.border}`,
          boxShadow: '0 1px 4px rgba(44,36,24,0.04)',
        }}
      >
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center gap-1.5 text-sm flex-wrap">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-1 transition-colors"
              style={{ color: C.textMid }}
              onMouseEnter={e => (e.currentTarget.style.color = C.copper)}
              onMouseLeave={e => (e.currentTarget.style.color = C.textMid)}
            >
              <Home className="w-3.5 h-3.5" />
              <span>الرئيسية</span>
            </button>
            <ChevronLeft className="w-3.5 h-3.5" style={{ color: C.borderLight }} />
            <button
              onClick={() => navigate("/shop")}
              className="flex items-center gap-1 transition-colors"
              style={{ color: C.textMid }}
              onMouseEnter={e => (e.currentTarget.style.color = C.copper)}
              onMouseLeave={e => (e.currentTarget.style.color = C.textMid)}
            >
              <Store className="w-3.5 h-3.5" />
              <span>المتجر</span>
            </button>
            {breadcrumb.map((crumb, idx) => (
              <span key={crumb.id} className="flex items-center gap-1.5">
                <ChevronLeft className="w-3.5 h-3.5" style={{ color: C.borderLight }} />
                {idx === breadcrumb.length - 1 ? (
                  <span className="font-semibold" style={{ color: C.text }}>{crumb.name}</span>
                ) : (
                  <button
                    onClick={() => navigate(`/category/${crumb.slug}`)}
                    className="transition-colors"
                    style={{ color: C.textMid }}
                    onMouseEnter={e => (e.currentTarget.style.color = C.copper)}
                    onMouseLeave={e => (e.currentTarget.style.color = C.textMid)}
                  >
                    {crumb.name}
                  </button>
                )}
              </span>
            ))}
          </nav>
        </div>
      </div>

      {/* Category Header — Midnight Forge style */}
      <div className="container mx-auto px-4 pt-6 pb-2 md:pt-8 md:pb-4">
        <div className="pr-3 md:pr-5" style={{ borderRight: `4px solid ${C.primary}` }}>
          <span
            className="hidden md:block"
            style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.3em', color: C.textDim }}
          >
            KOTOB GROUP
          </span>
          <h1
            className="text-xl md:text-3xl font-extrabold mt-0.5"
            style={{ color: C.text, letterSpacing: '-0.01em' }}
          >
            {category.name}
          </h1>
          {category.seoDescription && (
            <p className="text-xs md:text-sm mt-1.5 max-w-xl" style={{ color: C.textMid }}>
              {category.seoDescription}
            </p>
          )}
          <p className="text-[11px] mt-0.5" style={{ color: C.textDim }}>
            {allProducts.length} منتج
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 md:py-6">
        {/* Subcategory Tabs */}
        {subcategories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <style>{`.flex.gap-2.overflow-x-auto::-webkit-scrollbar { display: none; }`}</style>
            <button
              onClick={() => setActiveSubId(null)}
              className="flex-shrink-0 px-4 py-2 text-xs font-bold transition-all active:scale-95"
              style={{
                background: activeSubId === null ? C.primary : C.surface,
                color: activeSubId === null ? '#fff' : C.textMid,
                border: activeSubId === null ? 'none' : `1px solid ${C.border}`,
                borderRadius: '2px',
              }}
            >
              الكل ({allProducts.length})
            </button>
            {subcategories.map(sub => {
              const subCount = allProducts.filter(p => p.categoryId === sub.id).length;
              const isActive = activeSubId === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubId(sub.id)}
                  className="flex-shrink-0 px-4 py-2 text-xs font-bold transition-all active:scale-95"
                  style={{
                    background: isActive ? C.primary : C.surface,
                    color: isActive ? '#fff' : C.textMid,
                    border: isActive ? 'none' : `1px solid ${C.border}`,
                    borderRadius: '2px',
                  }}
                >
                  {sub.name} ({subCount})
                </button>
              );
            })}
          </div>
        )}

        {/* Search + Filter Bar */}
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: C.textDim }} />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={`ابحث في ${category.name}...`}
              className="w-full pr-10 pl-4 py-2.5 text-sm font-medium focus:outline-none transition-all"
              style={{
                background: C.surfaceMid,
                border: `1px solid ${C.border}`,
                color: C.text,
                borderRadius: '2px',
              }}
            />
          </div>
          {hasFilterOptions && (
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all active:scale-95"
              style={{
                background: showFilters || activeFilterCount > 0 ? C.primary : C.surfaceMid,
                color: showFilters || activeFilterCount > 0 ? '#fff' : C.textMid,
                border: `1px solid ${showFilters || activeFilterCount > 0 ? C.primary : C.border}`,
                borderRadius: '2px',
              }}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>فلاتر</span>
              {activeFilterCount > 0 && (
                <span
                  className="text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center"
                  style={{
                    background: showFilters || activeFilterCount > 0 ? '#fff' : C.primary,
                    color: showFilters || activeFilterCount > 0 ? C.primary : '#fff',
                  }}
                >
                  {activeFilterCount}
                </span>
              )}
              {showFilters ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Dynamic Filters Panel */}
        {showFilters && hasFilterOptions && (
          <div
            className="p-4 mb-5"
            style={{
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: '2px',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: C.text }}>
                <SlidersHorizontal className="w-4 h-4" style={{ color: C.sage }} />
                تصفية المنتجات
              </h3>
              {activeFilterCount > 0 && (
                <button
                  onClick={() => setActiveFilters({})}
                  className="text-xs flex items-center gap-1 font-medium transition-colors"
                  style={{ color: C.copper }}
                >
                  <X className="w-3 h-3" />
                  مسح الفلاتر ({activeFilterCount})
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {(categoryAttrs as any[]).filter((a: any) => a.isActive && filterOptions[a.id]?.length > 0).map((attr: any) => (
                <div key={attr.id}>
                  <p className="text-xs font-medium mb-2" style={{ color: C.textMid }}>
                    {attr.name}
                    {attr.unit && <span style={{ color: C.textDim }} className="mr-1">({attr.unit})</span>}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {filterOptions[attr.id].map(val => {
                      const isActive = activeFilters[attr.id]?.has(val);
                      return (
                        <button
                          key={val}
                          onClick={() => toggleFilter(attr.id, val)}
                          className="px-3 py-1 text-xs font-medium transition-all active:scale-95"
                          style={{
                            background: isActive ? C.primary : C.surfaceLow,
                            color: isActive ? '#fff' : C.textMid,
                            border: `1px solid ${isActive ? C.primary : C.border}`,
                            borderRadius: '2px',
                          }}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 flex-wrap mb-4 text-sm">
            <span className="text-xs" style={{ color: C.textDim }}>الفلاتر النشطة:</span>
            {activeSubId && (
              <span
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium"
                style={{
                  background: 'rgba(27,67,50,0.08)',
                  color: C.primary,
                  borderRadius: '2px',
                }}
              >
                {subcategories.find(s => s.id === activeSubId)?.name}
                <button onClick={() => setActiveSubId(null)}><X className="w-3 h-3" /></button>
              </span>
            )}
            {Object.entries(activeFilters).map(([attrIdStr, values]) => {
              const attr = (categoryAttrs as any[]).find((a: any) => a.id === Number(attrIdStr));
              return Array.from(values).map(val => (
                <span
                  key={`${attrIdStr}-${val}`}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium"
                  style={{
                    background: 'rgba(27,67,50,0.08)',
                    color: C.primary,
                    borderRadius: '2px',
                  }}
                >
                  {attr?.name}: {val}
                  <button onClick={() => toggleFilter(Number(attrIdStr), val)}><X className="w-3 h-3" /></button>
                </span>
              ));
            })}
            <button
              onClick={clearAllFilters}
              className="text-xs underline transition-colors"
              style={{ color: C.textDim }}
              onMouseEnter={e => (e.currentTarget.style.color = C.copper)}
              onMouseLeave={e => (e.currentTarget.style.color = C.textDim)}
            >
              مسح الكل
            </button>
          </div>
        )}

        {/* Products Count */}
        {hasActiveFilters && (
          <p className="text-xs mb-3" style={{ color: C.textDim }}>
            عرض {filteredProducts.length} من {allProducts.length} منتج
          </p>
        )}

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <Package2 className="w-14 h-14 mx-auto mb-4" style={{ color: C.textDim }} />
            <p className="font-medium" style={{ color: C.textMid }}>لا توجد منتجات تطابق الفلاتر المختارة</p>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="mt-3 text-sm font-medium"
                style={{ color: C.copper }}
              >
                مسح جميع الفلاتر
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-3">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                isPriceLocked={isCategoryLocked}
                onActivatePrice={() => setShowPriceModal(true)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Price Activation Modal */}
      {showPriceModal && (
        <PriceActivationModal onClose={() => setShowPriceModal(false)} />
      )}
    </div>
  );
}
