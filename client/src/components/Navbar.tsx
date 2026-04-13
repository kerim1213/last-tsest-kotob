import { ShoppingCart, Menu, X, Download, LayoutDashboard, ClipboardList, LogIn, LogOut, User, ChevronDown, Grid3X3 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

// دعم TypeScript لـ beforeinstallprompt
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

interface NavbarProps {
  onMyOrdersClick?: () => void;
}

// أيقونة واتساب SVG
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

export default function Navbar({ onMyOrdersClick }: NavbarProps = {}) {
  const { itemCount, setIsOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const catMenuRef = useRef<HTMLDivElement>(null);
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";

  // Fetch categories for nav dropdown
  const { data: allCategories = [] } = trpc.categories.list.useQuery();

  // Fetch social links from CMS
  const { data: socialContent } = trpc.content.getSection.useQuery({ section: 'social' });
  const fbUrl = socialContent?.facebook_url || 'https://www.facebook.com/kotob.cosmetic';
  const igUrl = socialContent?.instagram_url || 'https://www.instagram.com/kotobcosmetic';
  const rootCategories = allCategories.filter(c => !c.parentId && !c.isHidden);
  const getChildren = (parentId: number) => allCategories.filter(c => c.parentId === parentId && !c.isHidden);

  // Close cat menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) {
        setCatMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleGoogleLogin = () => {
    window.location.href = `/api/auth/google?returnTo=${encodeURIComponent(window.location.pathname)}`;
  };

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [shareToast, setShareToast] = useState("");
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }
    const handler = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleShare = async () => {
    const shareData = {
      title: "KOTOP Store",
      text: "تسوق أفضل المواد الأولية والكيماويات والأصباغ والتغليف",
      url: window.location.origin,
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch { /* cancelled */ }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.origin);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = window.location.origin;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setShareToast("تم نسخ رابط المتجر!");
      setTimeout(() => setShareToast(""), 2500);
    }
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
        setIsInstalled(true);
        setShareToast("تم تثبيت المتجر بنجاح! ✓");
        setTimeout(() => setShareToast(""), 3000);
      }
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-30" style={{ background: '#0f1a0f', borderBottom: '1px solid rgba(193,127,58,0.18)' }}>
        <style>{`
          @media (max-width: 640px) {
            [data-nav-actions] { gap: 6px !important; }
            [data-nav-actions] .nav-hide-xs { display: none !important; }
          }
        `}</style>
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => navigate("/")}
              className="flex items-center hover:opacity-90 transition-opacity"
            >
              <img src="/kotob-logo.png" alt="KOTOB GROUP" className="h-9 w-auto object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-5" dir="rtl">
              <button
                onClick={() => navigate("/")}
                className="text-sm font-medium transition-colors" style={{ color: 'rgba(245,242,235,0.7)' }} onMouseEnter={e => (e.currentTarget.style.color='#c17f3a')} onMouseLeave={e => (e.currentTarget.style.color='rgba(245,242,235,0.7)')}
              >
                الرئيسية
              </button>
              <button
                onClick={() => navigate("/shop")}
                className="text-sm font-medium transition-colors" style={{ color: 'rgba(245,242,235,0.7)' }} onMouseEnter={e => (e.currentTarget.style.color='#c17f3a')} onMouseLeave={e => (e.currentTarget.style.color='rgba(245,242,235,0.7)')}
              >
                المتجر
              </button>

              {/* Dropdown: الأقسام */}
              <div className="relative" ref={catMenuRef}>
                <button
                  onClick={() => setCatMenuOpen(v => !v)}
                  className="flex items-center gap-1 text-sm font-medium transition-colors" style={{ color: 'rgba(245,242,235,0.7)' }} onMouseEnter={e => (e.currentTarget.style.color='#c17f3a')} onMouseLeave={e => (e.currentTarget.style.color='rgba(245,242,235,0.7)')}
                >
                  <Grid3X3 className="w-3.5 h-3.5" />
                  أقسامنا
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${catMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {catMenuOpen && (
                  <div className="absolute top-full right-0 mt-2 w-56 py-2 z-50" dir="rtl" style={{ background: '#1a3a1e', border: '1px solid rgba(193,127,58,0.25)', boxShadow: '0 12px 40px rgba(0,0,0,0.4)' }}>
                    {rootCategories.map(cat => {
                      const children = getChildren(cat.id);
                      return (
                        <div key={cat.id}>
                          <button
                            onClick={() => { navigate(`/category/${cat.slug}`); setCatMenuOpen(false); }}
                            className="w-full text-right px-4 py-2.5 text-sm font-semibold transition-colors flex items-center justify-between" style={{ color: 'rgba(245,242,235,0.85)' }} onMouseEnter={e => { e.currentTarget.style.background='rgba(193,127,58,0.1)'; e.currentTarget.style.color='#c17f3a'; }} onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='rgba(245,242,235,0.85)'; }}
                          >
                            <span>{cat.name}</span>
                              {children.length > 0 && <ChevronDown className="w-3.5 h-3.5 -rotate-90" style={{ color: 'rgba(193,127,58,0.5)' }} />}
                          </button>
                          {children.map(child => (
                            <button
                              key={child.id}
                              onClick={() => { navigate(`/category/${child.slug}`); setCatMenuOpen(false); }}
                              className="w-full text-right px-8 py-2 text-xs transition-colors" style={{ color: 'rgba(245,242,235,0.55)' }} onMouseEnter={e => { e.currentTarget.style.background='rgba(193,127,58,0.08)'; e.currentTarget.style.color='rgba(245,242,235,0.85)'; }} onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='rgba(245,242,235,0.5)'; }}
                            >
                              {child.name}
                            </button>
                          ))}
                        </div>
                      );
                    })}
                    <div className="mt-1 pt-1" style={{ borderTop: '1px solid rgba(193,127,58,0.15)' }}>
                      <button
                        onClick={() => { navigate("/shop"); setCatMenuOpen(false); }}
                        className="w-full text-right px-4 py-2.5 text-sm font-medium transition-colors" style={{ color: '#c17f3a' }} onMouseEnter={e => (e.currentTarget.style.background='rgba(193,127,58,0.1)')} onMouseLeave={e => (e.currentTarget.style.background='transparent')}
                      >
                        عرض كل المنتجات
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* تواصل معنا - Desktop */}
              <a
                href="/contact"
                className="flex items-center gap-1.5 text-sm font-medium transition-colors" style={{ color: 'rgba(245,242,235,0.7)' }} onMouseEnter={e => (e.currentTarget.style.color='#c17f3a')} onMouseLeave={e => (e.currentTarget.style.color='rgba(245,242,235,0.7)')}
              >
                التواصل
              </a>

              <button
                onClick={onMyOrdersClick}
                className="text-sm font-medium transition-colors" style={{ color: 'rgba(245,242,235,0.7)' }} onMouseEnter={e => (e.currentTarget.style.color='#c17f3a')} onMouseLeave={e => (e.currentTarget.style.color='rgba(245,242,235,0.7)')}
              >
                طلباتي
              </button>
            </div>

            {/* Action Buttons */}
            <div data-nav-actions className="flex items-center gap-1">
              {/* زر تسجيل الدخول/الخروج */}
              {user ? (
                <button
                  onClick={() => logout()}
                  title={`تسجيل خروج (${user.name || user.email})`}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium transition-colors" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(245,242,235,0.65)' }} onMouseEnter={e => { e.currentTarget.style.background='rgba(193,127,58,0.15)'; e.currentTarget.style.color='#c17f3a'; }} onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.06)'; e.currentTarget.style.color='rgba(245,242,235,0.65)'; }}
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="max-w-[80px] truncate">{user.name?.split(" ")[0] || "حسابي"}</span>
                </button>
              ) : (
                <button
                  onClick={handleGoogleLogin}
                  title="تسجيل الدخول"
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium transition-colors" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(245,242,235,0.65)' }} onMouseEnter={e => { e.currentTarget.style.background='rgba(193,127,58,0.15)'; e.currentTarget.style.color='#c17f3a'; }} onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.06)'; e.currentTarget.style.color='rgba(245,242,235,0.65)'; }}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>دخول</span>
                </button>
              )}

              {/* زر التثبيت */}
              {deferredPrompt && !isInstalled && (
                <button
                  onClick={handleInstall}
                  title="ثبّت المتجر"
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold transition-colors" style={{ background: 'rgba(193,127,58,0.12)', border: '1px solid rgba(193,127,58,0.3)', color: '#c17f3a' }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تثبيت</span>
                </button>
              )}

              {/* زر لوحة التحكم - للمدير فقط */}
              {isAdmin && (
                <button
                  onClick={() => navigate("/admin")}
                  title="لوحة التحكم"
                  className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold transition-colors" style={{ background: 'rgba(193,127,58,0.15)', border: '1px solid rgba(193,127,58,0.4)', color: '#d4954e' }}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">لوحة التحكم</span>
                </button>
              )}

              {/* زر طلباتي */}
              <button
                onClick={onMyOrdersClick}
                title="طلباتي"
                className="p-2 transition-colors border relative active:scale-90" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.1)', minWidth: '36px', minHeight: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ClipboardList className="w-4 h-4 text-white" />
                {user && !isAdmin && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2" style={{ background: '#4a7c59', borderColor: '#0f1a0f' }} />
                )}
              </button>

              {/* أزرار السوشال ميديا - مخفية على الموبايل */}
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="فيسبوك"
                className="hidden sm:block p-1.5 transition-colors" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <svg className="w-3.5 h-3.5 text-[#1877F2]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="إنستغرام"
                className="hidden sm:block p-1.5 transition-colors" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="url(#ig-gradient)">
                  <defs>
                    <linearGradient id="ig-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#FFDC80" />
                      <stop offset="25%" stopColor="#F77737" />
                      <stop offset="50%" stopColor="#E1306C" />
                      <stop offset="75%" stopColor="#C13584" />
                      <stop offset="100%" stopColor="#833AB4" />
                    </linearGradient>
                  </defs>
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                </svg>
              </a>

              {/* زر السلة */}
              <button
                onClick={() => setIsOpen(true)}
                className="relative p-2 transition-colors active:scale-90" style={{ background: 'rgba(193,127,58,0.18)', border: '1px solid rgba(193,127,58,0.35)', minWidth: '36px', minHeight: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ShoppingCart className="w-4 h-4 text-white" />
                {itemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center cart-badge-animate shadow-lg">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </button>

              {/* Mobile menu toggle */}
              <button
                className="md:hidden p-2 rounded-lg hover:bg-white/10 active:bg-white/15 transition-colors"
                style={{ minWidth: '36px', minHeight: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {menuOpen && (
            <div className="md:hidden py-2 space-y-0.5" dir="rtl" style={{ borderTop: '1px solid rgba(193,127,58,0.15)', background: '#0f1a0f', paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>

              {/* الرئيسية */}
              <button
                onClick={() => { navigate("/"); setMenuOpen(false); }}
                className="block w-full text-right px-5 py-3 text-sm font-medium transition-colors active:bg-white/10" style={{ color: 'rgba(245,242,235,0.7)' }}
              >
                الرئيسية
              </button>

              {/* المتجر */}
              <button
                onClick={() => { navigate("/shop"); setMenuOpen(false); }}
                className="block w-full text-right px-5 py-3 text-sm font-medium transition-colors active:bg-white/10" style={{ color: 'rgba(245,242,235,0.7)' }}
              >
                المتجر
              </button>

              {/* الأقسام - زر واحد مع منسدلة */}
              <div>
                <button
                  onClick={() => setMobileCatOpen(prev => !prev)}
                  className="flex items-center justify-between w-full px-5 py-3 text-sm font-medium transition-colors active:bg-white/10" style={{ color: 'rgba(245,242,235,0.7)' }}
                >
                  <span className="flex items-center gap-2">
                    <Grid3X3 className="w-4 h-4" />
                    أقسامنا
                  </span>
                  <ChevronDown className={`w-4 h-4 text-white/40 transition-transform duration-200 ${mobileCatOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileCatOpen && (
                  <div className="pb-1 pr-2">
                    {rootCategories.map(cat => {
                      const children = getChildren(cat.id);
                      return (
                        <div key={cat.id}>
                          <button
                            onClick={() => { navigate(`/category/${cat.slug}`); setMenuOpen(false); setMobileCatOpen(false); }}
                            className="flex items-center justify-between w-full px-7 py-2.5 text-sm font-semibold text-white/80 active:text-white active:bg-white/10 rounded-lg transition-colors"
                          >
                            <span>{cat.name}</span>
                            {children.length > 0 && <ChevronDown className="w-3 h-3 text-white/40 -rotate-90" />}
                          </button>
                          {children.map(child => (
                            <button
                              key={child.id}
                              onClick={() => { navigate(`/category/${child.slug}`); setMenuOpen(false); setMobileCatOpen(false); }}
                              className="block w-full text-right px-11 py-2 text-xs text-white/50 active:text-white active:bg-white/10 rounded-lg transition-colors"
                            >
                              {child.name}
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* تواصل معنا - موبايل */}
              <a
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 w-full px-5 py-3 text-sm font-medium transition-colors active:bg-white/10" style={{ color: '#c17f3a' }}
              >
                <span>التواصل</span>
              </a>

              {/* طلباتي في القائمة */}
              <button
                onClick={() => { onMyOrdersClick?.(); setMenuOpen(false); }}
                className="flex items-center gap-2 w-full px-5 py-3 text-sm font-medium transition-colors active:bg-white/10" style={{ color: 'rgba(245,242,235,0.7)' }}
              >
                <ClipboardList className="w-4 h-4" />
                <span>طلباتي</span>
              </button>

              {/* لوحة التحكم للمدير */}
              {isAdmin && (
                <button
                  onClick={() => { navigate("/admin"); setMenuOpen(false); }}
                  className="flex items-center gap-2 w-full px-5 py-3 text-sm font-bold transition-colors active:bg-white/10" style={{ color: '#c17f3a' }}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>لوحة التحكم</span>
                </button>
              )}

              {/* Divider */}
              <div style={{ height: '1px', background: 'rgba(193,127,58,0.12)', margin: '4px 20px' }} />

              {/* تسجيل الدخول/الخروج في الموبايل */}
              {user ? (
                <button
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="flex items-center gap-2 w-full px-5 py-3 text-sm font-medium transition-colors active:bg-white/10" style={{ color: '#dc2626' }}
                >
                  <LogOut className="w-4 h-4" />
                  <span>تسجيل خروج ({user.name?.split(" ")[0] || "حسابي"})</span>
                </button>
              ) : (
                <button
                  onClick={() => { handleGoogleLogin(); setMenuOpen(false); }}
                  className="flex items-center gap-2 w-full px-5 py-3 text-sm font-medium transition-colors active:bg-white/10" style={{ color: 'rgba(245,242,235,0.7)' }}
                >
                  <LogIn className="w-4 h-4" />
                  <span>تسجيل الدخول بـ Google</span>
                </button>
              )}

              {/* Social + Install row */}
              <div className="flex items-center gap-3 px-5 pt-2">
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="p-2.5 transition-colors active:bg-white/10 rounded-lg"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="p-2.5 transition-colors active:bg-white/10 rounded-lg"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="url(#ig-gradient-mobile)">
                    <defs>
                      <linearGradient id="ig-gradient-mobile" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#FFDC80" />
                        <stop offset="25%" stopColor="#F77737" />
                        <stop offset="50%" stopColor="#E1306C" />
                        <stop offset="75%" stopColor="#C13584" />
                        <stop offset="100%" stopColor="#833AB4" />
                      </linearGradient>
                    </defs>
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                  </svg>
                </a>
                {deferredPrompt && !isInstalled && (
                  <button
                    onClick={() => { handleInstall(); setMenuOpen(false); }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold transition-colors active:scale-95 mr-auto"
                    style={{ background: 'rgba(193,127,58,0.15)', border: '1px solid rgba(193,127,58,0.3)', color: '#c17f3a', borderRadius: '2px' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    تثبيت
                  </button>
                )}
              </div>

            </div>
          )}
        </div>
      </nav>

      {/* Toast notification */}
      {shareToast && (
        <div
          className="fixed top-20 left-1/2 z-50 -translate-x-1/2 text-sm font-medium px-5 py-3 shadow-xl" style={{ background: '#1a3a1e', color: '#f5f2eb', border: '1px solid rgba(193,127,58,0.3)', animation: 'fadeInDown 0.3s ease' }}
        >
          {shareToast}
        </div>
      )}

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateX(-50%) translateY(-10px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </>
  );
}
