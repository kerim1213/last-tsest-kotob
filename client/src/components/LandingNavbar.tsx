import { Link, useLocation } from "wouter";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

const C = {
  ink:     "#0f1a0f",
  forest:  "#1a2e1a",
  copper:  "#c17f3a",
  copperL: "#d4944a",
  cream:   "#f5e6c8",
  muted:   "rgba(245,230,200,0.55)",
  border:  "rgba(193,127,58,0.2)",
};

const SECTORS = [
  { slug: "fertilizers",    title: "الأسمدة الزراعية",         subtitle: "AGRICULTURAL FERTILIZERS" },
  { slug: "food",           title: "الإضافات الغذائية",          subtitle: "FOOD ADDITIVES" },
  { slug: "textile",        title: "الصناعات النسيجية",        subtitle: "TEXTILE INDUSTRIES" },
  { slug: "cleaning",       title: "مواد التنظيف",              subtitle: "CLEANING PRODUCTS" },
  { slug: "pharmaceutical", title: "المستحضرات الصيدلانية",  subtitle: "PHARMACEUTICALS" },
  { slug: "skincare",       title: "مواد المستحضرات التجميلية",       subtitle: "SKINCARE MATERIALS" },
  { slug: "packaging",      title: "العبوات",                   subtitle: "PACKAGING MATERIALS" },
  { slug: "pigments",       title: "الأصبغة والملونات",          subtitle: "PIGMENTS & COLORANTS" },
  { slug: "veterinary",     title: "المستحضرات البيطرية",        subtitle: "VETERINARY PREPARATIONS" },
  { slug: "solvents",      title: "المذيبات الصناعية",          subtitle: "INDUSTRIAL SOLVENTS" },
  { slug: "fragrances",    title: "العطور والمركبات العطرية",    subtitle: "FRAGRANCES" },
];

export default function LandingNavbar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [sectorsOpen, setSectorsOpen]           = useState(false);
  const [menuOpen, setMenuOpen]                 = useState(false);
  const [mobileSectorsOpen, setMobileSectorsOpen] = useState(false);
  const sectorsRef = useRef<HTMLDivElement>(null);

  // إغلاق الـ dropdown عند النقر خارجه
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (sectorsRef.current && !sectorsRef.current.contains(e.target as Node)) {
        setSectorsOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // إغلاق القائمة عند تغيير المسار
  useEffect(() => { setMenuOpen(false); setSectorsOpen(false); }, [location]);

  const isActive = (path: string) => location === path;

  return (
    <header style={{
      background: C.ink,
      borderBottom: `1px solid ${C.border}`,
      position: "sticky",
      top: 0,
      zIndex: 50,
      direction: "rtl",
      fontFamily: "'Cairo', sans-serif",
    }}>
      <style>{`
        .ln-desktop { display: none !important; }
        .ln-burger  { display: flex  !important; }
        @media (min-width: 768px) {
          .ln-desktop { display: flex !important; }
          .ln-burger  { display: none !important; }
        }
      `}</style>

      {/* ── شريط الـ Navbar ── */}
      <div style={{
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "0 24px",
        height: "64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>

        {/* ── اليمين: اللوغو ── */}
        <Link href="/">
          <img
            src="/kotob-k-white.png"
            alt="KOTOB GROUP"
            style={{ height: "40px", width: "auto", objectFit: "contain", cursor: "pointer", display: "block" }}
          />
        </Link>

        {/* ── الوسط/اليسار: الروابط (ديسكتوب) ── */}
        <nav className="ln-desktop" style={{ alignItems: "center", gap: "4px" }}>

          {/* الرئيسية */}
          <Link href="/">
            <span style={linkStyle(isActive("/"))}>الرئيسية</span>
          </Link>

          {/* أقسامنا — Dropdown */}
          <div ref={sectorsRef} style={{ position: "relative" }}>
            <button
              onClick={() => setSectorsOpen(v => !v)}
              style={{
                ...linkStyle(location.startsWith("/sectors")),
                background: "none",
                border: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              أقسامنا
              <ChevronDown style={{ width: "14px", height: "14px", transition: "transform 0.2s", transform: sectorsOpen ? "rotate(180deg)" : "rotate(0deg)" }} />
            </button>

            {sectorsOpen && (
              <div style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                width: "480px",
                background: C.forest,
                border: `1px solid rgba(193,127,58,0.3)`,
                boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
                zIndex: 100,
                overflow: "hidden",
                borderRadius: "4px",
              }}>
                <div style={{ padding: "10px 16px", borderBottom: `1px solid rgba(193,127,58,0.15)`, background: "rgba(13,31,15,0.6)" }}>
                  <span style={{ color: C.copper, fontSize: "10px", fontWeight: 700, letterSpacing: "0.15em" }}>INDUSTRIAL SECTORS</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                  {SECTORS.map(s => (
                    <Link key={s.slug} href={`/sectors/${s.slug}`}>
                      <div
                        style={{ padding: "10px 16px", borderBottom: `1px solid rgba(193,127,58,0.08)`, cursor: "pointer", transition: "background 0.15s" }}
                        onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = "rgba(193,127,58,0.1)"}
                        onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = "transparent"}
                      >
                        <div style={{ color: C.cream, fontSize: "0.85rem", fontWeight: 600 }}>{s.title}</div>
                        <div style={{ color: "rgba(245,242,235,0.45)", fontSize: "0.68rem", letterSpacing: "0.05em", marginTop: "2px" }}>{s.subtitle}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* من نحن */}
          <Link href="/about">
            <span style={linkStyle(isActive("/about"))}>من نحن</span>
          </Link>

          {/* التواصل */}
          <Link href="/contact">
            <span style={linkStyle(isActive("/contact"))}>التواصل</span>
          </Link>

          {/* أيقونات السوشيال */}
          <a href="https://www.facebook.com/kotob.cosmetic" target="_blank" rel="noopener noreferrer"
            style={{ display: "flex", alignItems: "center", opacity: 0.85, transition: "opacity 0.2s" }}
            onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.opacity = "1"}
            onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.opacity = "0.85"}
            title="فيسبوك"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="#1877F2">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </a>
          <a href="https://www.instagram.com/kotobcosmetic" target="_blank" rel="noopener noreferrer"
            style={{ display: "flex", alignItems: "center", opacity: 0.85, transition: "opacity 0.2s" }}
            onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.opacity = "1"}
            onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.opacity = "0.85"}
            title="إنستغرام"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="url(#ig-grad-landing)">
              <defs>
                <linearGradient id="ig-grad-landing" x1="0%" y1="100%" x2="100%" y2="0%">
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

          {/* فاصل */}
          <div style={{ width: "1px", height: "20px", background: C.border, margin: "0 8px" }} />

          {/* تسجيل الدخول / المستخدم */}
          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ color: C.muted, fontSize: "0.82rem" }}>{user.name}</span>
              {user.role === "admin" && (
                <Link href="/admin">
                  <span style={{ color: C.copper, fontSize: "0.82rem", cursor: "pointer", textDecoration: "underline" }}>لوحة التحكم</span>
                </Link>
              )}
              <button
                onClick={() => logout()}
                style={{ color: "rgba(245,230,200,0.4)", fontSize: "0.78rem", background: "none", border: "none", cursor: "pointer" }}
              >
                خروج
              </button>
            </div>
          ) : (
            <a href={getLoginUrl()} style={{ color: C.muted, fontSize: "0.82rem", textDecoration: "none", padding: "4px 8px" }}>
              دخول
            </a>
          )}
        </nav>

        {/* ── أيقونات السوشيال + زر الهامبرغر (موبايل) ── */}
        <div className="ln-burger" style={{ alignItems: "center", gap: "12px" }}>
          <a href="https://www.facebook.com/kotob.cosmetic" target="_blank" rel="noopener noreferrer"
            style={{ display: "flex", alignItems: "center", opacity: 0.85 }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </a>
          <a href="https://www.instagram.com/kotobcosmetic" target="_blank" rel="noopener noreferrer"
            style={{ display: "flex", alignItems: "center", opacity: 0.85 }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="url(#ig-grad-mobile)">
              <defs>
                <linearGradient id="ig-grad-mobile" x1="0%" y1="100%" x2="100%" y2="0%">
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
          <button
            onClick={() => setMenuOpen(v => !v)}
            style={{ background: "none", border: "none", cursor: "pointer", color: C.cream, padding: "4px", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            {menuOpen ? <X style={{ width: "24px", height: "24px" }} /> : <Menu style={{ width: "24px", height: "24px" }} />}
          </button>
        </div>
      </div>

      {/* ── القائمة المتنقلة ── */}
      {menuOpen && (
        <div style={{ background: C.forest, borderTop: `1px solid ${C.border}`, paddingBottom: "16px" }}>

          <Link href="/">
            <div style={mobileItemStyle(isActive("/"))}>الرئيسية</div>
          </Link>

          {/* أقسامنا */}
          <div>
            <button
              onClick={() => setMobileSectorsOpen(v => !v)}
              style={{
                width: "100%", textAlign: "right", padding: "12px 24px",
                color: location.startsWith("/sectors") ? C.copperL : C.cream,
                fontWeight: 600, fontSize: "0.95rem",
                background: "none", borderTop: "none", borderLeft: "none", borderRight: "none", cursor: "pointer",
                borderBottom: `1px solid rgba(193,127,58,0.08)`,
                display: "flex", alignItems: "center", justifyContent: "space-between",
                fontFamily: "'Cairo', sans-serif",
              }}
            >
              <span>أقسامنا</span>
              <ChevronDown style={{ width: "16px", height: "16px", transform: mobileSectorsOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
            </button>
            {mobileSectorsOpen && (
              <div style={{ background: "rgba(13,31,15,0.5)", maxHeight: "300px", overflowY: "auto" }}>
                {SECTORS.map(s => (
                  <Link key={s.slug} href={`/sectors/${s.slug}`}>
                    <div style={{ padding: "9px 36px", color: "rgba(245,230,200,0.8)", fontSize: "0.85rem", borderBottom: `1px solid rgba(193,127,58,0.05)`, cursor: "pointer" }}>
                      {s.title}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/about">
            <div style={mobileItemStyle(isActive("/about"))}>من نحن</div>
          </Link>

          <Link href="/contact">
            <div style={mobileItemStyle(isActive("/contact"))}>التواصل</div>
          </Link>

          {/* المتجر — خفيف في النهاية */}
          <Link href="/shop">
            <div style={{ padding: "12px 24px", color: "rgba(193,127,58,0.65)", fontWeight: 600, fontSize: "0.88rem" }}>
              المتجر ←
            </div>
          </Link>

          {/* تسجيل الدخول */}
          {user ? (
            <div style={{ padding: "12px 24px", display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ color: C.muted, fontSize: "0.85rem" }}>{user.name}</span>
              {user.role === "admin" && (
                <Link href="/admin">
                  <span style={{ color: C.copper, fontSize: "0.85rem", cursor: "pointer" }}>لوحة التحكم</span>
                </Link>
              )}
              <button onClick={() => logout()} style={{ color: "rgba(245,230,200,0.4)", fontSize: "0.82rem", background: "none", border: "none", cursor: "pointer", fontFamily: "'Cairo', sans-serif" }}>
                خروج
              </button>
            </div>
          ) : (
            <a href={getLoginUrl()} style={{ display: "block", padding: "12px 24px", color: C.muted, fontSize: "0.9rem", textDecoration: "none" }}>
              تسجيل الدخول
            </a>
          )}
        </div>
      )}
    </header>
  );
}

// ── helpers ──
function linkStyle(active: boolean): React.CSSProperties {
  return {
    color: active ? "#d4944a" : "#f5e6c8",
    fontWeight: active ? 700 : 500,
    fontSize: "0.9rem",
    letterSpacing: "0.02em",
    padding: "6px 12px",
    borderBottom: active ? "2px solid #c17f3a" : "2px solid transparent",
    transition: "all 0.2s ease",
    textDecoration: "none",
    display: "inline-block",
    cursor: "pointer",
  };
}

function mobileItemStyle(active: boolean): React.CSSProperties {
  return {
    padding: "12px 24px",
    color: active ? "#d4944a" : "#f5e6c8",
    fontWeight: active ? 700 : 500,
    fontSize: "0.95rem",
    borderBottom: "1px solid rgba(193,127,58,0.08)",
    cursor: "pointer",
  };
}
