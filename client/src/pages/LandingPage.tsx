/**
 * LandingPage.tsx — KOTOB GROUP
 * تصميم Editorial Industrial — أخضر غابي داكن + نحاسي + كريمي
 * روح العينة 3: تخطيط مجلة صناعية عالمية
 */
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft, CheckCircle2, ShieldCheck, Truck, Globe2, Award,
  Droplets, Sparkles, Pill, Leaf, UtensilsCrossed, Scissors,
  MapPin, ArrowUpRight, ChevronLeft, Package2, Palette, Beaker, FlaskConical, Flower2,
} from "lucide-react";


// ── لوحة الألوان — العينة 3 ──────────────────────────────────────────────
const C = {
  ink:     '#0d1f0f',   // أسود غابي عميق
  forest:  '#1a3a1e',   // أخضر غابي داكن
  sage:    '#4a7c59',   // أخضر متوسط
  mint:    '#a8c5b0',   // أخضر فاتح
  cream:   '#f5f2eb',   // كريمي دافئ
  warm:    '#e8e0d0',   // كريمي داكن
  copper:  '#c17f3a',   // نحاسي
  copperL: '#d4954e',   // نحاسي فاتح
  white:   '#ffffff',
  textMid: 'rgba(13,31,15,0.65)',
};

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

const SECTORS = [
  { slug: "fertilizers",    title: "الأسمدة الزراعية",          subtitle: "Agricultural Fertilizers",  icon: Leaf,            image: "/sectors/agricultural.jpg",   desc: "سلفات معادن وأحماض فوسفورية ومواد معدنية متخصصة لصناعة الأسمدة الزراعية عالية الكفاءة",                    num: "01" },
  { slug: "food",           title: "الإضافات الغذائية",           subtitle: "Food Additives",            icon: UtensilsCrossed, image: "/sectors/food.jpg",            desc: "مواد حافظة ومحلّيات وأحماض غذائية ومستحلبات معتمدة لصناعة الإضافات الغذائية",                                    num: "02" },
  { slug: "textile",        title: "الصناعات النسيجية",         subtitle: "Textile Industries",         icon: Scissors,        image: "/sectors/textile.jpg",         desc: "مواد تبييض وأحماض صناعية ومطرّيات أقمشة ومواد معالجة متخصصة لصناعة المنسوجات",                          num: "03" },
  { slug: "cleaning",       title: "مواد التنظيف",               subtitle: "Cleaning Products",          icon: Droplets,        image: "/sectors/cleaning.jpg",        desc: "فعّالات سطحية وأحماض ومواد قلوية ومواد حافظة متخصصة لصناعة المنظفات المنزلية والصناعية",                    num: "04" },
  { slug: "pharmaceutical", title: "المستحضرات الصيدلانية",  subtitle: "Pharmaceutical Products",    icon: Pill,            image: "/sectors/pharmaceutical.jpg",  desc: "سواغات دوائية ومواد تعبئة وتغليف ومواد حافظة متخصصة للصناعات الصيدلانية",                       num: "05" },
  { slug: "skincare",       title: "مواد المستحضرات التجميلية",        subtitle: "Skincare Materials",         icon: Sparkles,        image: "/sectors/cosmetics.jpg",       desc: "فعّالات سطحية لطيفة وزيوت ومرطّبات ومواد حافظة متخصصة لصناعة مستحضرات العناية بالبشرة والشعر",                          num: "06" },
  { slug: "packaging",      title: "العبوات",                    subtitle: "Packaging Materials",        icon: Package2,        image: "/sectors/packaging.jpg",      desc: "عبوات بلاستيكية وزجاجية وأكياس ومضخات وأغطية متخصصة للصناعات الغذائية والدوائية ومستحضرات التجميل",                                                                                       num: "07" },
  { slug: "pigments",       title: "الأصبغة والملونات",           subtitle: "Pigments & Colorants",       icon: Palette,         image: "/sectors/pigments.jpg",        desc: "أصبغة عضوية ومعدنية وملونات صناعية متخصصة لصناعات الدهانات والبلاستيك والمنسوجات والحبر",                                                                                                      num: "08" },
  { slug: "veterinary",     title: "المستحضرات البيطرية",         subtitle: "Veterinary Preparations",    icon: Beaker,          image: "/sectors/veterinary.jpg",     desc: "مواد أولية ومكونات متخصصة لصناعة الأدوية والمستحضرات البيطرية لرعاية صحة الحيوانات",                                                                                                           num: "09" },
  { slug: "solvents",       title: "المذيبات الصناعية",           subtitle: "Industrial Solvents",        icon: FlaskConical,    image: "/sectors/solvents.jpg",        desc: "مذيبات صناعية عالية النقاء لمختلف التطبيقات الكيميائية والصناعية",                                                                                                                                num: "10" },
  { slug: "fragrances",     title: "العطور والمركبات العطرية",     subtitle: "Fragrances",                 icon: Flower2,         image: "/sectors/fragrances.jpg",      desc: "مواد عطرية ومركبات متخصصة لصناعة العطور ومستحضرات التجميل والمنظفات المعطّرة",                                                                                                                     num: "11" },
];

const VALUES = [
  { icon: ShieldCheck, title: "الالتزام",         desc: "نلتزم بمواعيد التسليم المتفق عليها ونبني شراكات طويلة الأمد مع عملائنا" },
  { icon: Award,       title: "الخبرة",           desc: "فريق متخصص يملك معرفة عميقة بالمواد الأولية واحتياجات كل قطاع صناعي" },
  { icon: Truck,       title: "التنوع",            desc: "تشكيلة واسعة تغطي أكثر من 9 قطاعات صناعية بمواصفات مختلفة" },
  { icon: Globe2,      title: "الشفافية",         desc: "تسعير واضح ومنظّم مع مرونة في الكميات وشروط التوريد" },
];

const STATS = [
  { value: "2005", label: "سنة التأسيس" },
  { value: "+10",  label: "قطاعات صناعية" },
  { value: "+500", label: "مادة متاحة" },
  { value: "+200", label: "عميل صناعي" },
];

function useCountUp(target: string, isVisible: boolean) {
  const [display, setDisplay] = useState("0");
  useEffect(() => {
    if (!isVisible) return;
    const num = parseInt(target.replace(/\D/g, ""));
    if (isNaN(num)) { setDisplay(target); return; }
    const prefix = target.startsWith("+") ? "+" : "";
    const suffix = target.endsWith("+") ? "+" : "";
    let start = 0;
    const step = Math.ceil(num / 40);
    const timer = setInterval(() => {
      start = Math.min(start + step, num);
      setDisplay(prefix + start + suffix);
      if (start >= num) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [isVisible, target]);
  return display;
}

// ── بطاقة القطاع — تصميم Editorial ──────────────────────────────────────
function SectorCard({ sector, index }: { sector: typeof SECTORS[0]; index: number }) {
  const Icon = sector.icon;
  const isLarge = index === 0; // البطاقة الأولى أكبر
  return (
    <Link href={`/sectors/${sector.slug}`}>
      <div className="group relative overflow-hidden cursor-pointer h-full"
        style={{
          background: C.forest,
          border: `1px solid rgba(193,127,58,0.15)`,
          transition: 'all 0.35s ease',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(193,127,58,0.6)';
          (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(193,127,58,0.15)';
          (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
        }}
      >
        {/* صورة */}
        <div className="relative overflow-hidden" style={{ height: isLarge ? 'clamp(180px,35vw,260px)' : 'clamp(140px,28vw,200px)' }}>
          <img src={sector.image} alt={sector.title} className="w-full h-full object-cover"
            style={{ transition: 'transform 0.5s ease' }}
            onMouseEnter={e => (e.currentTarget as HTMLImageElement).style.transform = 'scale(1.06)'}
            onMouseLeave={e => (e.currentTarget as HTMLImageElement).style.transform = 'scale(1)'}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(13,31,15,0.85) 0%, rgba(13,31,15,0.2) 60%, transparent 100%)' }} />
          {/* رقم القطاع */}
          <div className="absolute top-3 left-3 font-black"
            style={{ color: 'rgba(193,127,58,0.35)', fontSize: 'clamp(1.5rem,5vw,2.5rem)', fontFamily: 'Space Grotesk, monospace', lineHeight: 1 }}>
            {sector.num}
          </div>
          {/* تاغ */}
          <div className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 sector-badge"
            style={{ background: 'rgba(13,31,15,0.8)', border: '1px solid rgba(193,127,58,0.4)', color: C.copperL, fontSize: '9px', fontWeight: 700, letterSpacing: '0.06em' }}>
            <Icon className="w-2.5 h-2.5 sector-badge-icon" />
            <span className="sector-badge-text">{sector.subtitle}</span>
          </div>
        </div>
        {/* محتوى */}
        <div className="p-3 sm:p-5">
          <h3 className="font-bold mb-1 sm:mb-2" style={{ color: C.cream, fontSize: 'clamp(0.88rem,3vw,1.05rem)' }}>{sector.title}</h3>
          <p className="leading-relaxed mb-3 sm:mb-4 hidden sm:block" style={{ color: 'rgba(245,242,235,0.55)', fontSize: '0.82rem' }}>{sector.desc}</p>
          <div className="flex items-center gap-2 font-semibold text-sm group-hover:gap-3 transition-all"
            style={{ color: C.copper }}>
            استعرض القطاع <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </Link>
  );
}

// ── الصفحة الرئيسية ───────────────────────────────────────────────────────
export default function LandingPage() {
  const [heroLoaded, setHeroLoaded] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  const { data: heroContent }   = trpc.content.getSection.useQuery({ section: 'hero' });
  const { data: aboutContent }  = trpc.content.getSection.useQuery({ section: 'about' });
  const { data: statsContent }  = trpc.content.getSection.useQuery({ section: 'stats' });
  const { data: socialContent } = trpc.content.getSection.useQuery({ section: 'social' });

  const c = (data: Record<string,string> | undefined, key: string, fallback: string) => data?.[key] || fallback;
  const waUrl = c(socialContent, 'whatsapp_float_url', 'https://wa.me/963965151032');

  useEffect(() => {
    const timer = setTimeout(() => setHeroLoaded(true), 80);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (window.location.hash === '#sectors') {
      const el = document.getElementById('sectors');
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 300);
    }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsVisible(true); },
      { threshold: 0.3 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen" style={{ background: C.cream, direction: 'rtl', fontFamily: "'Cairo', sans-serif" }}>

      {/* ══════════════════════════════════════════════════════
          HERO — Editorial Split Layout
      ══════════════════════════════════════════════════════ */}
      <section className="relative" style={{ minHeight: 'calc(100svh - 64px)', background: C.ink, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' }}
        data-mobile-hero>
        <style>{`
          @media (max-width: 767px) {
            [data-mobile-hero] {
              grid-template-columns: 1fr !important;
              min-height: 100svh !important;
              position: relative !important;
              border-right: 4px solid #c17f3a !important;
            }
            [data-mobile-hero]::before {
              content: '' !important;
              position: absolute !important;
              top: 0 !important; left: 0 !important;
              width: 130px !important; height: 130px !important;
              background-image: radial-gradient(circle, rgba(193,127,58,0.14) 1px, transparent 1px) !important;
              background-size: 12px 12px !important;
              pointer-events: none !important;
              z-index: 0 !important;
            }
            [data-mobile-hero] [data-hero-img] {
              display: none !important;
            }
            [data-mobile-hero] [data-hero-text] {
              position: relative !important;
              z-index: 10 !important;
              padding: 36px 24px 28px !important;
              border-left: none !important;
              grid-column: 1 !important;
              display: flex !important;
              flex-direction: column !important;
              align-items: flex-start !important;
              text-align: right !important;
              justify-content: space-between !important;
            }
            [data-mobile-hero] [data-hero-text] > div:first-child {
              display: flex !important;
              flex-direction: column !important;
              align-items: flex-start !important;
              width: 100% !important;
            }
            [data-mobile-hero] [data-hero-text] .hero-logo {
              margin-bottom: 20px !important;
              margin-top: 0 !important;
            }
            [data-mobile-hero] [data-hero-text] .hero-logo img {
              height: 85px !important;
            }
            [data-mobile-hero] [data-hero-text] h1 {
              font-size: 1.75rem !important;
              margin-top: 32px !important;
              margin-bottom: 6px !important;
              text-align: right !important;
              line-height: 1.2 !important;
            }
            [data-mobile-hero] [data-hero-text] p {
              font-size: 0.88rem !important;
              margin-bottom: 24px !important;
              text-align: right !important;
              max-width: 100% !important;
            }
            [data-mobile-hero] [data-hero-text] a {
              align-self: flex-start !important;
              width: auto !important;
              padding: 14px 28px !important;
            }
            [data-mobile-hero] [data-hero-stats] {
              grid-template-columns: repeat(2, 1fr) !important;
              gap: 0 !important;
              margin-top: 32px !important;
              width: 100% !important;
            }
            [data-mobile-hero] [data-hero-stats] > div {
              text-align: right !important;
            }
            [data-mobile-hero] .mobile-bright {
              color: rgba(255,255,255,0.85) !important;
            }
          }
        `}</style>

        {/* الجانب الأيسر — نص */}
        <div data-hero-text className={`relative z-10 flex flex-col justify-between px-10 lg:px-16 py-16 transition-all duration-700 ${heroLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          style={{ borderLeft: '1px solid rgba(255,255,255,0.06)' }}>

          {/* أعلى */}
          <div>
            {/* لوغو كبير بدلاً من العنوان */}
            <div className="hero-logo mb-4">
              <img
                src="/kotob-logo-white.png"
                alt="KOTOB GROUP"
                style={{ height: 'clamp(100px, 14vw, 180px)', width: 'auto', objectFit: 'contain', display: 'block' }}
              />
            </div>

            {/* عنوان فرعي — موردك الموثوق */}
            <h1 className="font-black leading-tight mb-6"
              style={{ fontSize: 'clamp(1.3rem, 2.8vw, 2.2rem)', color: C.white, letterSpacing: '-0.01em' }}>
              {c(heroContent, 'headline_line1', 'موردك الموثوق')}{' '}
              <span style={{ color: C.copper }}>{c(heroContent, 'headline_line2', 'للمواد الأولية')}</span>
              <br />
              <span className="mobile-bright" style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.65em', fontWeight: 400, letterSpacing: '0.05em' }}>
                INDUSTRIAL RAW MATERIALS
              </span>
            </h1>

            <p className="leading-relaxed mb-10"
              style={{ fontSize: 'clamp(0.88rem, 1.8vw, 1rem)', color: '#ffffff', maxWidth: '420px' }}>
              {c(heroContent, 'subheadline', 'نخدم المصانع والشركات الصناعية بمواد أولية مختارة بعناية — جودة موثوقة وتوريد منتظم.')}
            </p>

          </div>

          {/* أسفل — إحصائيات */}
          <div ref={statsRef} data-hero-stats className="grid grid-cols-2 gap-4 mt-12">
            {STATS.map((s, i) => {
              const display = useCountUpHook(c(statsContent, 'stat' + (i+1) + '_value', s.value), statsVisible);
              return (
                <div key={s.label} className="py-4"
                  style={{ borderTop: `2px solid ${i < 2 ? C.copper : 'rgba(193,127,58,0.3)'}` }}>
                  <div className="font-black mb-0.5" style={{ fontSize: 'clamp(1.4rem,3vw,2rem)', color: C.copper }}>{display}</div>
                  <div className="mobile-bright" style={{ color: 'rgba(245,242,235,0.45)', fontSize: '0.75rem', fontWeight: 500 }}>
                    {c(statsContent, 'stat' + (i+1) + '_label', s.label)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* الجانب الأيمن — صورة */}
        <div data-hero-img className="relative overflow-hidden">
          <img src="/sectors/kotob-warehouse-exterior.jpg" alt="KOTOB GROUP" className="w-full h-full object-cover"
            style={{ opacity: 0.85 }} />
          <div className="absolute inset-0"
            style={{ background: 'linear-gradient(to left, transparent 30%, rgba(13,31,15,0.6) 100%)' }} />
        </div>

        {/* خط أفقي سفلي */}
        <div className="absolute bottom-0 left-0 right-0" style={{ height: '3px', background: `linear-gradient(to left, ${C.copper}, transparent)` }} />
      </section>

      {/* ══════════════════════════════════════════════════════
          من نحن — Editorial Asymmetric
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-24 px-4 sm:px-10 lg:px-16 relative" style={{ background: C.cream }}>
        {/* خلفية الموبايل — صورة الجزيئات مع overlay */}
        <div className="absolute inset-0 lg:hidden" style={{ zIndex: 0 }}>
          <img src="/sectors/about-molecules.jpg" alt="" className="w-full h-full object-cover" style={{ opacity: 0.18 }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${C.cream}cc 0%, ${C.cream}88 40%, ${C.cream}cc 100%)` }} />
        </div>
        <div className="max-w-7xl mx-auto relative" style={{ zIndex: 1 }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            {/* صورة — 5 أعمدة */}
            <div className="hidden lg:block lg:col-span-5 relative mb-10 lg:mb-0">
              <div className="relative overflow-hidden" style={{ aspectRatio: '4/5' }}>
                <img src="/sectors/about-molecules.jpg" alt="KOTOB GROUP" className="w-full h-full object-cover" />
              </div>
              {/* بطاقة معلومة عائمة */}
              <div className="absolute bottom-3 left-3 sm:-bottom-6 sm:-left-6 p-4 sm:p-6"
                style={{ background: C.forest, border: `2px solid ${C.copper}`, minWidth: '130px' }}>
                <div className="font-black mb-1" style={{ fontSize: 'clamp(1.5rem,5vw,2.2rem)', color: C.copper, lineHeight: 1 }}>20+</div>
                <div style={{ color: 'rgba(245,242,235,0.7)', fontSize: '0.8rem' }}>سنة من الخبرة</div>
              </div>
            </div>

            {/* نص — 7 أعمدة */}
            <div className="lg:col-span-7 text-right pt-6 lg:pt-0" dir="rtl">
              <div className="text-xs font-bold tracking-widest mb-4"
                style={{ color: C.sage, letterSpacing: '0.2em' }}>— ABOUT US</div>
              <h2 className="font-black leading-tight mb-4"
                style={{ fontSize: 'clamp(1.6rem,3.5vw,2.8rem)', color: C.ink }}>
                {c(aboutContent, 'title', 'KOTOB GROUP')}
                <br />
                <span style={{ color: C.sage }}>{c(aboutContent, 'subtitle', 'للمواد الأولية الصناعية')}</span>
              </h2>
              <p className="leading-relaxed mb-5 sm:mb-6"
                style={{ color: C.textMid, fontSize: '0.9rem', maxWidth: '520px' }}>
                {c(aboutContent, 'body', 'شركة سورية متخصصة في توريد المواد الأولية الصناعية منذ عام 2005. نخدم أكثر من 9 قطاعات صناعية بمواد عالية الجودة وفق المعايير الدولية.')}
              </p>

              {/* نقاط */}
              <div className="flex flex-col gap-2.5 mb-5 sm:mb-7">
                {[
                  "شراكات مباشرة مع مصنّعين عالميين تضمن أفضل الأسعار والجودة",
                  "فحص دقيق لكل شحنة لضمان مطابقتها للمواصفات المطلوبة",
                  "حلول توريد مخصصة تناسب حجم واحتياجات كل عميل",
                ].map(item => (
                  <div key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: C.sage }} />
                    <span style={{ color: C.textMid, fontSize: '0.9rem' }}>{item}</span>
                  </div>
                ))}
              </div>

              {/* قيم — شبكة 2×2 */}
              <div className="grid grid-cols-2 gap-3">
                {VALUES.map(v => {
                  const Icon = v.icon;
                  return (
                    <div key={v.title} className="p-4"
                      style={{ background: C.warm, border: `1px solid rgba(74,124,89,0.2)` }}>
                      <div className="w-9 h-9 flex items-center justify-center mb-3"
                        style={{ background: C.forest }}>
                        <Icon className="w-4 h-4" style={{ color: C.copper }} />
                      </div>
                      <h4 className="font-bold mb-1" style={{ color: C.ink, fontSize: '0.88rem' }}>{v.title}</h4>
                      <p style={{ color: C.textMid, fontSize: '0.75rem', lineHeight: 1.6 }}>{v.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          قطاعاتنا — Editorial Grid
      ══════════════════════════════════════════════════════ */}
      <section id="sectors" className="py-16 sm:py-24 px-4 sm:px-10 lg:px-16" style={{ background: C.ink }}>
        <div className="max-w-7xl mx-auto">

          {/* رأس القسم */}
          <div className="flex items-end justify-between mb-8 sm:mb-14 flex-wrap gap-4">
            <div>
              <div className="text-xs font-bold tracking-widest mb-3"
                style={{ color: C.copper, letterSpacing: '0.2em' }}>— OUR SECTORS</div>
              <h2 className="font-black leading-tight"
                style={{ fontSize: 'clamp(1.8rem,4vw,3rem)', color: C.cream }}>
                قطاعات<br />
                <span style={{ color: C.sage }}>نخدمها</span>
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed"
              style={{ color: '#ffffff', textAlign: 'right' }}>
              مواد أولية متخصصة لأكثر من 9 قطاعات صناعية بمواصفات دولية معتمدة
            </p>
          </div>

          {/* شبكة القطاعات — Editorial على الديسكتوب، عمود واحد على الموبايل */}
          <div data-sectors-grid>
            <style>{`
              [data-sectors-grid] {
                display: grid;
                gap: 16px;
                grid-template-columns: repeat(3, 1fr);
              }
              [data-sectors-grid] [data-sector-wide] {
                grid-column: 1 / 3;
              }
              [data-sectors-grid] [data-sector-last] {
                grid-column: 1 / 4;
              }
              @media (max-width: 767px) {
                [data-sectors-grid] {
                  grid-template-columns: 1fr 1fr !important;
                }
                [data-sectors-grid] [data-sector-wide] {
                  grid-column: 1 / 3 !important;
                }
                [data-sectors-grid] [data-sector-last] {
                  grid-column: 1 / 3 !important;
                  grid-row: auto !important;
                }
                /* تصغير الـ badge على الموبايل */
                .sector-badge {
                  font-size: 7px !important;
                  padding: 2px 5px !important;
                  max-width: 90% !important;
                  white-space: nowrap !important;
                  overflow: hidden !important;
                  text-overflow: ellipsis !important;
                }
                .sector-badge-icon {
                  width: 8px !important;
                  height: 8px !important;
                  flex-shrink: 0 !important;
                }
                .sector-badge-text {
                  overflow: hidden !important;
                  text-overflow: ellipsis !important;
                  white-space: nowrap !important;
                }
                /* تصغير النص في الكروت الصغيرة (عمودين) على الموبايل */
                [data-sectors-grid] > *:not([data-sector-wide]):not([data-sector-last]) h3 {
                  font-size: 0.78rem !important;
                }
                [data-sectors-grid] > *:not([data-sector-wide]):not([data-sector-last]) .flex {
                  font-size: 0.72rem !important;
                }
                [data-sectors-grid] > *:not([data-sector-wide]):not([data-sector-last]) .p-3 {
                  padding: 8px !important;
                }
              }
            `}</style>
            {/* البطاقة الكبيرة — تمتد عمودين */}
            <div data-sector-wide>
              <SectorCard sector={SECTORS[0]} index={0} />
            </div>
            {/* بطاقة عادية */}
            <SectorCard sector={SECTORS[1]} index={1} />
            {/* صف ثاني — ثلاث بطاقات */}
            <SectorCard sector={SECTORS[2]} index={2} />
            <SectorCard sector={SECTORS[3]} index={3} />
            <SectorCard sector={SECTORS[4]} index={4} />
            {/* صف ثالث — ثلاث بطاقات */}
            <SectorCard sector={SECTORS[5]} index={5} />
            <SectorCard sector={SECTORS[6]} index={6} />
            <SectorCard sector={SECTORS[7]} index={7} />
            {/* صف رابع — ثلاث بطاقات */}
            <SectorCard sector={SECTORS[8]} index={8} />
            <SectorCard sector={SECTORS[9]} index={9} />
            <SectorCard sector={SECTORS[10]} index={10} />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          لماذا نحن — Dark Section
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-24 px-4 sm:px-10 lg:px-16" style={{ background: C.forest }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-xs font-bold tracking-widest mb-4"
              style={{ color: C.copper, letterSpacing: '0.2em' }}>— WHY KOTOB GROUP</div>
            <h2 className="font-black" style={{ fontSize: 'clamp(1.6rem,3.5vw,2.8rem)', color: C.cream }}>
              لماذا يختارنا عملاؤنا؟
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { num: "01", title: "سرعة الاستجابة",  desc: "نستقبل طلبكم ونجهّزه بأقصر وقت ممكن لضمان عدم توقف خطوط إنتاجكم" },
              { num: "02", title: "تغطية شاملة",     desc: "مواد أولية لأكثر من 9 قطاعات صناعية من مصادر عالمية متعددة" },
              { num: "03", title: "أسعار تنافسية",   desc: "علاقات مباشرة مع المصنّعين تمنحنا القدرة على تقديم أسعار منافسة" },
              { num: "04", title: "دعم فني متواصل",  desc: "فريق متخصص يساعدكم في اختيار المواد المناسبة ويوفر الاستشارة التقنية" },
            ].map((item, i) => (
              <div key={item.num} className="p-6 sm:p-8 text-right"
                style={{
                  borderRight: 'none',
                  borderTop: '3px solid ' + (i === 0 ? C.copper : 'rgba(193,127,58,0.15)'),
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                }}>
                <div className="font-black mb-4 leading-none"
                  style={{ color: 'rgba(193,127,58,0.2)', fontSize: 'clamp(2.5rem,8vw,3.5rem)', fontFamily: 'monospace' }}>{item.num}</div>
                <h4 className="font-bold mb-3" style={{ color: C.cream, fontSize: '1.05rem' }}>{item.title}</h4>
                <p style={{ color: 'rgba(245,242,235,0.45)', fontSize: '0.85rem', lineHeight: 1.7 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          CTA — زر المتجر الوحيد في نهاية الصفحة
      ══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-24 px-4 sm:px-10 text-center" style={{ background: C.ink }}>
        <div className="max-w-3xl mx-auto">
          {/* خط نحاسي */}
          <div className="mx-auto mb-10" style={{ width: '60px', height: '3px', background: C.copper }} />

          <div className="text-xs font-bold tracking-widest mb-5"
            style={{ color: C.sage, letterSpacing: '0.2em' }}>— PRODUCT CATALOG</div>

          <h2 className="font-black mb-5"
            style={{ fontSize: 'clamp(1.6rem,3.5vw,2.8rem)', color: C.cream }}>
            اكتشف متجرنا
          </h2>
          <p className="mb-10 mx-auto"
            style={{ color: 'rgba(245,242,235,0.5)', fontSize: '1rem', maxWidth: '420px' }}>
            تصفح منتجاتنا المتنوعة واختر ما يناسب احتياجاتك الصناعية
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link href="/shop">
              <button className="inline-flex items-center gap-2 font-bold w-full sm:w-auto justify-center"
                style={{
                  background: C.copper, color: C.white,
                  padding: '14px 32px', fontSize: '0.95rem',
                  boxShadow: '0 6px 28px rgba(193,127,58,0.3)',
                  transition: 'opacity 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.opacity = '0.88'}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.opacity = '1'}
              >
                تصفح المتجر <ArrowLeft className="w-4 h-4" />
              </button>
            </Link>
            <a href={waUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold w-full sm:w-auto justify-center"
              style={{
                background: 'transparent',
                border: '1.5px solid rgba(193,127,58,0.45)',
                color: C.copperL,
                padding: '14px 32px', fontSize: '0.95rem',
                transition: 'border-color 0.2s',
              }}>
              <WhatsAppIcon className="w-5 h-5" />تواصل معنا
            </a>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          Footer
      ══════════════════════════════════════════════════════ */}
      <footer className="py-12 sm:py-16 px-4 sm:px-10 lg:px-16"
        style={{ background: '#060f07', borderTop: '1px solid rgba(193,127,58,0.12)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-10 text-right mb-10 sm:mb-12">

            {/* تواصل */}
            <div>
              <h3 className="font-bold mb-5"
                style={{ color: C.copper, fontSize: '0.8rem', letterSpacing: '0.15em' }}>تواصل معنا</h3>
              <div className="flex flex-col gap-3">
                <a href={waUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2"
                  style={{ color: 'rgba(245,242,235,0.6)', fontSize: '0.85rem', textDecoration: 'none' }}>
                  <WhatsAppIcon className="w-4 h-4" />
                  <span dir="ltr">+963 965 151 032</span>
                </a>
                <div className="flex items-center gap-2"
                  style={{ color: 'rgba(245,242,235,0.6)', fontSize: '0.85rem' }}>
                  <MapPin className="w-4 h-4" style={{ color: C.sage }} />
                  <span>دمشق - الصناعة - دوار البيطرة - برج الحرية</span>
                </div>
                <div className="flex items-center gap-4 pt-1">
                  <a href="https://www.facebook.com/kotob.cosmetic" target="_blank" rel="noopener noreferrer"
                    className="text-sm" style={{ color: 'rgba(245,242,235,0.5)', textDecoration: 'none' }}>
                    فيسبوك
                  </a>
                  <a href="https://www.instagram.com/kotobcosmetic" target="_blank" rel="noopener noreferrer"
                    className="text-sm" style={{ color: 'rgba(245,242,235,0.5)', textDecoration: 'none' }}>
                    إنستغرام
                  </a>
                </div>
              </div>
            </div>

            {/* روابط سريعة */}
            <div>
              <h3 className="font-bold mb-5"
                style={{ color: C.copper, fontSize: '0.8rem', letterSpacing: '0.15em' }}>روابط سريعة</h3>
              <div className="flex flex-col gap-2.5">
                {[
                  { label: 'الرئيسية',    href: '/' },
                  { label: 'المتجر',      href: '/shop' },
                  { label: 'من نحن',      href: '/about' },
                  { label: 'تواصل معنا',  href: '/contact' },
                ].map(link => (
                  <Link key={link.href} href={link.href}>
                    <span className="flex items-center gap-1.5 text-sm"
                      style={{ color: 'rgba(245,242,235,0.45)', cursor: 'pointer' }}>
                      <ChevronLeft className="w-3 h-3" style={{ color: C.sage }} />
                      {link.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* العلامة التجارية */}
            <div className="flex flex-col items-end">
              <img
                src="/kotob-logo-white.png"
                alt="KOTOB GROUP"
                style={{ height: '45px', width: 'auto', objectFit: 'contain', marginBottom: '12px' }}
              />
              <p style={{ color: 'rgba(245,242,235,0.5)', fontSize: '0.85rem', lineHeight: 1.8 }}>
                موردك الموثوق للمواد الأولية الصناعية منذ عام 2005
              </p>
            </div>

          </div>

          {/* حقوق النشر */}
          <div className="pt-6 text-center"
            style={{ borderTop: '1px solid rgba(193,127,58,0.08)', color: 'rgba(245,242,235,0.2)', fontSize: '0.75rem' }}>
            {`© ${new Date().getFullYear()} KOTOB GROUP — جميع الحقوق محفوظة`}
          </div>
        </div>
      </footer>

    </div>
  );
}

// ── Hook مساعد للـ countUp (خارج الـ component الرئيسي) ─────────────────
function useCountUpHook(target: string, isVisible: boolean) {
  const [display, setDisplay] = useState("0");
  useEffect(() => {
    if (!isVisible) return;
    const num = parseInt(target.replace(/\D/g, ""));
    if (isNaN(num)) { setDisplay(target); return; }
    const prefix = target.startsWith("+") ? "+" : "";
    const suffix = target.endsWith("+") ? "+" : "";
    let start = 0;
    const step = Math.ceil(num / 40);
    const timer = setInterval(() => {
      start = Math.min(start + step, num);
      setDisplay(prefix + start + suffix);
      if (start >= num) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [isVisible, target]);
  return display;
}
