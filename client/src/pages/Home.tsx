import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import ProductCard from "@/components/ProductCard";
import InstallPWAPopup from "@/components/InstallPWAPopup";
import { useAuth } from "@/_core/hooks/useAuth";
import PriceActivationModal from "@/components/PriceActivationModal";
import {
  Package2, ChevronDown, LayoutGrid, Search, X,
  Droplets, Wind, Crown, Layers, FlaskConical, Beaker, Container, Cylinder,
  Pipette, TestTube, Waves, Leaf, Flower2, Sparkles, Star, Diamond,
  ShoppingBag, Archive, Box, Boxes, Grid3X3, Tag, SlidersHorizontal,
} from "lucide-react";
import type { ElementType } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";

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

// Map Lucide icon name string → component
const ICON_MAP: Record<string, ElementType> = {
  Package2, Droplets, Wind, Crown, Layers, FlaskConical, Beaker, Container,
  Cylinder, Pipette, TestTube, Waves, Leaf, Flower2, Sparkles, Star, Diamond,
  ShoppingBag, Archive, Box, Boxes, Grid3X3, Tag, LayoutGrid,
};

function DynIcon({ name, className }: { name: string; className?: string }) {
  const Comp = ICON_MAP[name] ?? Package2;
  return <Comp className={className} />;
}

function WhatsAppIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [highlightedProductId, setHighlightedProductId] = useState<number | null>(null);
  const [activeRootId, setActiveRootId] = useState<number | null>(null);
  const [activeSubId, setActiveSubId] = useState<number | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const { user } = useAuth();
  const [, navigate] = useLocation();


  const searchRef = useRef<HTMLInputElement>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: categoriesData } = trpc.categories.list.useQuery(undefined, { staleTime: 60000 });

  type CatItem = { id: number; name: string; icon: string; parentId: number | null; isHidden: number; sortOrder: number };
  const allCats = (categoriesData || []) as CatItem[];
  const visibleCats = allCats.filter(c => c.isHidden !== 1);
  const rootCats = visibleCats.filter(c => !c.parentId);
  const getChildren = (parentId: number) => visibleCats.filter(c => c.parentId === parentId);

  const filterCategoryId = activeSubId ?? activeRootId ?? null;

  const { data: products, isLoading } = trpc.products.listWithImages.useQuery(
    filterCategoryId ? { categoryId: filterCategoryId } : { category: activeCategory },
    { staleTime: 30000, enabled: !searchQuery }
  );

  const { data: searchResults, isLoading: isSearching } = trpc.products.search.useQuery(
    { keyword: searchQuery },
    { staleTime: 10000, enabled: !!searchQuery && searchQuery.length >= 2 }
  );

  const rawDisplayProducts = searchQuery ? searchResults : products;
  const isLoadingProducts = searchQuery ? isSearching : isLoading;

  const { data: myApprovals } = trpc.priceAccess.myApprovals.useQuery(undefined, { enabled: !!user });
  const approvedCategoryIds = new Set((myApprovals || []) as number[]);

  const isProductPriceLocked = (product: any) => {
    if (!product.categoryPriceLocked) return false;
    if (!user) return true;
    return !approvedCategoryIds.has(product.categoryId);
  };

  const displayProducts = rawDisplayProducts ? [...rawDisplayProducts].sort((a, b) => {
    const aLocked = isProductPriceLocked(a) ? 1 : 0;
    const bLocked = isProductPriceLocked(b) ? 1 : 0;
    return aLocked - bLocked;
  }) : rawDisplayProducts;

  const handleSearchInput = (val: string) => {
    setSearchInput(val);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (val.trim().length === 0) { setSearchQuery(""); return; }
    searchTimeout.current = setTimeout(() => {
      const trimmed = val.trim();
      if (trimmed.length >= 3) setSearchQuery(trimmed);
    }, 1500);
  };

  const handleSearchSubmit = (e?: React.KeyboardEvent) => {
    if (e && e.key !== "Enter") return;
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    const trimmed = searchInput.trim();
    if (trimmed.length >= 3) setSearchQuery(trimmed);
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
    searchRef.current?.focus();
  };

  return (
    <div style={{ background: C.bg, direction: 'rtl', minHeight: '60vh' }}>
      <InstallPWAPopup />

      {/* ══════════════════════════════════════════
          PRODUCTS SECTION (No Hero)
      ══════════════════════════════════════════ */}
      <section id="products" className="pt-4 pb-6 md:py-8 px-3 md:px-4" style={{ background: C.bg }}>
        <div className="max-w-7xl mx-auto">

          {/* Section Title */}
          <div className="mb-4 md:mb-8 pr-3 md:pr-5" style={{ borderRight: `4px solid ${C.primary}` }}>
            <span className="hidden md:block" style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.3em', color: C.textDim }}>KOTOB GROUP</span>
            <h1 className="text-xl md:text-3xl font-extrabold mt-0.5" style={{ color: C.text, letterSpacing: '-0.01em' }}>
              {activeSubId
                ? allCats.find(c => c.id === activeSubId)?.name
                : activeRootId
                ? allCats.find(c => c.id === activeRootId)?.name
                : "جميع المنتجات"}
            </h1>
            {displayProducts && (
              <p className="text-[11px] mt-0.5" style={{ color: C.textDim }}>{displayProducts.length} منتج</p>
            )}
          </div>

          {/* Price lock notice */}
          {user && (
            <div
              className="flex items-center gap-2 px-3 md:px-4 py-2 text-[11px] md:text-xs font-medium mb-3 md:mb-4"
              style={{
                background: 'rgba(193,127,58,0.08)',
                border: `1px solid rgba(193,127,58,0.2)`,
                color: C.textMid,
              }}
            >
              <span style={{ fontSize: '13px' }}>🔒</span>
              <span>اسعار بعض الاقسام حصرية — اضغط <span style={{ color: C.copper, fontWeight: 700 }}>"عرض السعر"</span></span>
            </div>
          )}

          {/* Search bar */}
          <div className="relative mb-3 md:mb-5">
            <Search className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: C.textDim }} />
            <input
              ref={searchRef}
              type="text"
              placeholder="ابحث عن منتج..."
              value={searchInput}
              onChange={(e) => handleSearchInput(e.target.value)}
              onKeyDown={handleSearchSubmit}
              className="w-full h-10 md:h-11 pr-10 md:pr-12 pl-10 text-sm font-medium focus:outline-none transition-all"
              style={{
                background: C.surfaceMid,
                border: `1px solid ${C.border}`,
                color: C.text,
                borderRadius: '2px',
              }}
            />
            {searchInput && (
              <button onClick={clearSearch} className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 p-1">
                <X className="w-4 h-4" style={{ color: C.textDim }} />
              </button>
            )}
          </div>

          {/* Mobile: Category Pills */}
          {!searchQuery && rootCats.length > 0 && (
            <div className="md:hidden">
              {/* Root category scroll */}
              <div className="flex gap-2 overflow-x-auto pb-2 mb-2" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                <style>{`.md\\:hidden .flex.gap-2.overflow-x-auto::-webkit-scrollbar { display: none; }`}</style>
                <button
                  onClick={() => { setActiveRootId(null); setActiveSubId(null); setActiveCategory("all"); }}
                  className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition-all active:scale-95"
                  style={{
                    background: !activeRootId ? C.primary : C.surface,
                    color: !activeRootId ? '#fff' : C.textMid,
                    border: !activeRootId ? 'none' : `1px solid ${C.border}`,
                    borderRadius: '2px',
                  }}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  الكل
                </button>
                {rootCats.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      if (activeRootId === cat.id) {
                        setActiveRootId(null); setActiveSubId(null); setActiveCategory("all");
                      } else {
                        setActiveRootId(cat.id); setActiveSubId(null); setActiveCategory(cat.name);
                      }
                    }}
                    className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition-all active:scale-95"
                    style={{
                      background: activeRootId === cat.id ? C.primary : C.surface,
                      color: activeRootId === cat.id ? '#fff' : C.textMid,
                      border: activeRootId === cat.id ? 'none' : `1px solid ${C.border}`,
                      borderRadius: '2px',
                    }}
                  >
                    <DynIcon name={cat.icon || "Package2"} className="w-3.5 h-3.5 shrink-0" />
                    {cat.name}
                  </button>
                ))}
              </div>
              {/* Sub-category chips when a root is selected */}
              {activeRootId && getChildren(activeRootId).length > 0 && (
                <div className="flex gap-1.5 overflow-x-auto pb-2 mb-1" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
                  <button
                    onClick={() => { setActiveSubId(null); setActiveCategory(allCats.find(c => c.id === activeRootId)?.name || "all"); }}
                    className="flex-shrink-0 px-3 py-1.5 text-[11px] font-bold transition-all active:scale-95"
                    style={{
                      background: !activeSubId ? 'rgba(27,67,50,0.1)' : 'transparent',
                      color: !activeSubId ? C.primary : C.textDim,
                      border: `1px solid ${!activeSubId ? 'rgba(27,67,50,0.2)' : C.borderLight}`,
                      borderRadius: '2px',
                    }}
                  >
                    الكل
                  </button>
                  {getChildren(activeRootId).map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => { setActiveSubId(sub.id); setActiveCategory(sub.name); }}
                      className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold transition-all active:scale-95"
                      style={{
                        background: activeSubId === sub.id ? 'rgba(27,67,50,0.1)' : 'transparent',
                        color: activeSubId === sub.id ? C.primary : C.textDim,
                        border: `1px solid ${activeSubId === sub.id ? 'rgba(27,67,50,0.2)' : C.borderLight}`,
                        borderRadius: '2px',
                      }}
                    >
                      <DynIcon name={sub.icon || "Package2"} className="w-3 h-3 shrink-0" />
                      {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex gap-6 items-start">

            {/* ── Desktop Sidebar ── */}
            {!searchQuery && (
              <aside
                className="hidden md:block w-52 flex-shrink-0 sticky top-4 overflow-y-auto"
                style={{ background: C.surfaceLow, borderLeft: `1px solid ${C.border}`, maxHeight: 'calc(100vh - 80px)' }}
              >
                <div className="px-4 py-3" style={{ borderBottom: `1px solid ${C.border}` }}>
                  <h3 className="text-[9px] font-bold tracking-[0.2em] uppercase" style={{ color: C.textDim }}>الأقسام</h3>
                </div>
                <nav className="py-2">
                  <button
                    onClick={() => { setActiveRootId(null); setActiveSubId(null); setActiveCategory("all"); }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold transition-all text-right"
                    style={{
                      color: !activeRootId ? C.primary : C.textMid,
                      background: !activeRootId ? 'rgba(27,67,50,0.06)' : 'transparent',
                      borderRight: !activeRootId ? `4px solid ${C.primary}` : '4px solid transparent',
                    }}
                  >
                    <LayoutGrid className="w-4 h-4 shrink-0" />
                    <span>جميع المنتجات</span>
                  </button>
                  {rootCats.map((cat) => (
                    <div key={cat.id}>
                      <button
                        onClick={() => {
                          if (activeRootId === cat.id) {
                            setActiveRootId(null); setActiveSubId(null); setActiveCategory("all");
                          } else {
                            setActiveRootId(cat.id); setActiveSubId(null); setActiveCategory(cat.name);
                          }
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold transition-all text-right"
                        style={{
                          color: activeRootId === cat.id ? C.primary : C.textMid,
                          background: activeRootId === cat.id ? 'rgba(27,67,50,0.06)' : 'transparent',
                          borderRight: activeRootId === cat.id ? `4px solid ${C.primary}` : '4px solid transparent',
                        }}
                      >
                        <DynIcon name={cat.icon || "Package2"} className="w-4 h-4 shrink-0" />
                        <span className="flex-1">{cat.name}</span>
                        {getChildren(cat.id).length > 0 && (
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${activeRootId === cat.id ? "rotate-180" : ""}`}
                            style={{ color: activeRootId === cat.id ? C.primary : C.textDim }}
                          />
                        )}
                      </button>
                      {activeRootId === cat.id && getChildren(cat.id).length > 0 && (
                        <div style={{ background: 'rgba(27,67,50,0.03)', borderRight: `4px solid rgba(27,67,50,0.12)` }}>
                          <button
                            onClick={() => { setActiveSubId(null); setActiveCategory(cat.name); }}
                            className="w-full flex items-center gap-2 pr-10 pl-4 py-2 text-xs font-medium transition-all text-right"
                            style={{ color: !activeSubId ? C.primary : C.textDim }}
                          >الكل</button>
                          {getChildren(cat.id).map((sub) => (
                            <button
                              key={sub.id}
                              onClick={() => { setActiveSubId(sub.id); setActiveCategory(sub.name); }}
                              className="w-full flex items-center gap-2 pr-10 pl-4 py-2 text-xs font-medium transition-all text-right"
                              style={{
                                color: activeSubId === sub.id ? C.primary : C.textDim,
                                borderRight: activeSubId === sub.id ? `2px solid ${C.primary}` : '2px solid transparent',
                              }}
                            >
                              <DynIcon name={sub.icon || "Package2"} className="w-3 h-3 shrink-0" />
                              {sub.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </nav>

                {/* WhatsApp in sidebar */}
                <div className="px-4 py-4" style={{ borderTop: `1px solid ${C.border}` }}>
                  <a
                    href="https://wa.me/963965151032"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 font-bold text-[11px] py-2.5 px-3 transition-colors"
                    style={{
                      background: C.primary,
                      color: '#fff',
                      borderRadius: '2px',
                      boxShadow: '0 3px 10px rgba(27,67,50,0.12)',
                    }}
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    تواصل واتساب
                  </a>
                </div>
              </aside>
            )}

            {/* ── Mobile Sidebar Trigger (deep filter) ── */}

            {/* ── Mobile Sidebar Drawer ── */}
            {mobileSidebarOpen && (
              <div className="fixed inset-0 z-50 md:hidden">
                <div
                  className="absolute inset-0"
                  style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
                  onClick={() => setMobileSidebarOpen(false)}
                />
                <aside
                  className="absolute right-0 top-0 h-full w-[78vw] max-w-[320px] overflow-y-auto flex flex-col"
                  style={{
                    background: C.surfaceLow,
                    borderLeft: `1px solid ${C.border}`,
                    animation: 'slideInRight 0.25s ease-out',
                  }}
                >
                  <style>{`@keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }`}</style>
                  <div
                    className="flex items-center justify-between px-4 py-4 flex-shrink-0"
                    style={{ borderBottom: `1px solid ${C.border}` }}
                  >
                    <h3 className="text-base font-extrabold" style={{ color: C.primary }}>الاقسام</h3>
                    <button
                      onClick={() => setMobileSidebarOpen(false)}
                      className="p-2 -m-1 active:scale-90 transition-transform"
                      style={{ background: C.surfaceMid, borderRadius: '2px' }}
                    >
                      <X className="w-5 h-5" style={{ color: C.textMid }} />
                    </button>
                  </div>
                  <nav className="py-2 flex-1 overflow-y-auto">
                    <button
                      onClick={() => { setActiveRootId(null); setActiveSubId(null); setActiveCategory("all"); setMobileSidebarOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-4 py-3.5 text-sm font-semibold transition-all text-right active:bg-black/5"
                      style={{
                        color: !activeRootId ? C.primary : C.textMid,
                        background: !activeRootId ? 'rgba(27,67,50,0.06)' : 'transparent',
                        borderRight: !activeRootId ? `4px solid ${C.primary}` : '4px solid transparent',
                      }}
                    >
                      <LayoutGrid className="w-4 h-4 shrink-0" />
                      <span>جميع المنتجات</span>
                    </button>
                    {rootCats.map((cat) => (
                      <div key={cat.id}>
                        <button
                          onClick={() => {
                            if (activeRootId === cat.id) {
                              setActiveRootId(null); setActiveSubId(null); setActiveCategory("all");
                            } else {
                              setActiveRootId(cat.id); setActiveSubId(null); setActiveCategory(cat.name);
                            }
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-3.5 text-sm font-semibold transition-all text-right active:bg-black/5"
                          style={{
                            color: activeRootId === cat.id ? C.primary : C.textMid,
                            background: activeRootId === cat.id ? 'rgba(27,67,50,0.06)' : 'transparent',
                            borderRight: activeRootId === cat.id ? `4px solid ${C.primary}` : '4px solid transparent',
                          }}
                        >
                          <DynIcon name={cat.icon || "Package2"} className="w-4 h-4 shrink-0" />
                          <span className="flex-1">{cat.name}</span>
                          {getChildren(cat.id).length > 0 && (
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${activeRootId === cat.id ? "rotate-180" : ""}`}
                              style={{ color: activeRootId === cat.id ? C.primary : C.textDim }}
                            />
                          )}
                        </button>
                        {activeRootId === cat.id && getChildren(cat.id).length > 0 && (
                          <div style={{ background: 'rgba(27,67,50,0.03)', borderRight: `4px solid rgba(27,67,50,0.12)` }}>
                            <button
                              onClick={() => { setActiveSubId(null); setActiveCategory(cat.name); setMobileSidebarOpen(false); }}
                              className="w-full flex items-center gap-2.5 px-8 py-3 text-xs font-medium transition-all text-right active:bg-black/5"
                              style={{ color: !activeSubId ? C.primary : C.textDim }}
                            >الكل</button>
                            {getChildren(cat.id).map((sub) => (
                              <button
                                key={sub.id}
                                onClick={() => { setActiveSubId(sub.id); setActiveCategory(sub.name); setMobileSidebarOpen(false); }}
                                className="w-full flex items-center gap-2.5 px-8 py-3 text-xs font-medium transition-all text-right active:bg-black/5"
                                style={{ color: activeSubId === sub.id ? C.primary : C.textDim }}
                              >
                                <DynIcon name={sub.icon || "Package2"} className="w-3.5 h-3.5 shrink-0" />
                                {sub.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </nav>
                  {/* WhatsApp in mobile drawer */}
                  <div className="px-4 py-4 flex-shrink-0" style={{ borderTop: `1px solid ${C.border}`, paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
                    <a
                      href="https://wa.me/963965151032"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 font-bold text-xs py-3 px-3 transition-colors active:scale-95"
                      style={{
                        background: C.primary,
                        color: '#fff',
                        borderRadius: '2px',
                        boxShadow: '0 3px 10px rgba(27,67,50,0.12)',
                      }}
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      تواصل واتساب
                    </a>
                  </div>
                </aside>
              </div>
            )}

            {/* ── Products Grid ── */}
            <div className="w-full md:flex-1 md:min-w-0">
              {/* Grid header line — desktop only (mobile has section title) */}
              {!searchQuery && (
                <div className="hidden md:flex mb-4 pb-3 items-center justify-between" style={{ borderBottom: `1px solid ${C.border}` }}>
                  <h2 className="text-base font-extrabold" style={{ color: C.text }}>
                    المنتجات
                  </h2>
                  {displayProducts && (
                    <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: C.textDim }}>
                      {displayProducts.length} منتج
                    </span>
                  )}
                </div>
              )}

              {isLoadingProducts ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-3">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="overflow-hidden"
                      style={{ background: C.surface, border: `1px solid ${C.borderLight}`, borderRadius: '2px' }}
                    >
                      <Skeleton className="w-full" style={{ aspectRatio: "1/1", background: C.surfaceMid }} />
                      <div className="p-2.5 md:p-3 space-y-2">
                        <Skeleton className="h-4 w-3/4" style={{ background: C.surfaceMid }} />
                        <Skeleton className="h-3 w-1/2" style={{ background: C.surfaceMid }} />
                        <Skeleton className="h-9 w-full" style={{ background: C.surfaceMid }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : displayProducts && displayProducts.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-3">
                  {displayProducts.map((product) => (
                    <div
                      key={product.id}
                      id={`product-${product.id}`}
                      className={`transition-all duration-500 ${
                        highlightedProductId === product.id
                          ? "ring-2 ring-offset-2"
                          : ""
                      }`}
                      style={highlightedProductId === product.id ? { '--tw-ring-color': C.copper, '--tw-ring-offset-color': C.bg } as any : {}}
                    >
                      <ProductCard
                        product={product}
                        isPriceLocked={isProductPriceLocked(product)}
                        onActivatePrice={() => setShowPriceModal(true)}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <Package2 className="w-14 h-14 mx-auto mb-4" style={{ color: C.textDim }} />
                  <p className="text-base font-medium" style={{ color: C.textMid }}>
                    {searchQuery ? `لا توجد نتائج لـ "${searchQuery}"` : "لا توجد منتجات في هذه الفئة"}
                  </p>
                  {searchQuery ? (
                    <button onClick={clearSearch} className="mt-3 text-sm font-medium" style={{ color: C.copper }}>مسح البحث</button>
                  ) : (
                    <button
                      onClick={() => { setActiveRootId(null); setActiveSubId(null); setActiveCategory("all"); }}
                      className="mt-3 text-sm font-medium"
                      style={{ color: C.copper }}
                    >عرض جميع المنتجات</button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHATSAPP CTA SECTION
      ══════════════════════════════════════════ */}
      <section
        className="py-10 md:py-14 px-4"
        style={{
          background: C.primary,
          paddingBottom: 'max(40px, env(safe-area-inset-bottom))',
        }}
      >
        <div className="max-w-md mx-auto text-center">
          <WhatsAppIcon className="w-8 h-8 mx-auto mb-3" style={{ color: 'rgba(255,255,255,0.3)' }} />
          <h3 className="text-lg font-extrabold mb-1.5" style={{ color: '#fff' }}>
            هل تحتاج مساعدة في الاختيار؟
          </h3>
          <p className="text-xs mb-5 font-medium" style={{ color: 'rgba(255,255,255,0.5)' }}>
            فريقنا جاهز للرد على استفساراتك
          </p>
          <a
            href="https://wa.me/963965151032"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-bold px-8 py-3.5 text-sm transition-all active:scale-95"
            style={{
              background: '#25D366',
              color: '#fff',
              boxShadow: '0 4px 20px rgba(37,211,102,0.3)',
              borderRadius: '2px',
            }}
          >
            <WhatsAppIcon className="w-5 h-5" />
            تواصل عبر واتساب
          </a>
        </div>
      </section>

      {/* Price Activation Modal */}
      {showPriceModal && (
        <PriceActivationModal onClose={() => setShowPriceModal(false)} />
      )}
    </div>
  );
}
