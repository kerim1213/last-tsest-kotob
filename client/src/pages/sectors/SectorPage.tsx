/**
 * SectorPage.tsx — صفحة قطاع منفردة
 * تصميم Editorial Industrial — أخضر غابي داكن + نحاسي + كريمي
 * روح العينة 3
 */
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, ChevronLeft, Phone } from "lucide-react";

// ── لوحة الألوان — العينة 3 ──────────────────────────────────────────────
const C = {
  ink:     '#0d1f0f',
  forest:  '#1a3a1e',
  sage:    '#4a7c59',
  mint:    '#a8c5b0',
  cream:   '#f5f2eb',
  warm:    '#e8e0d0',
  copper:  '#c17f3a',
  copperL: '#d4954e',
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

export interface SectorConfig {
  slug: string;
  title: string;
  titleEn: string;
  subtitle: string;
  heroImage: string;
  icon: React.ElementType;
  description: string;
  highlights: string[];
  materials: { group: string; items: string[] }[];
  applications: { title: string; desc: string }[];
  waMessage: string;
  waPhone?: string;
  waPhone2?: string;
  waPhone2Label?: string;
}

interface SectorPageProps {
  config: SectorConfig;
}

export default function SectorPage({ config }: SectorPageProps) {
  const Icon = config.icon;

  const { data: socialContent } = trpc.content.getSection.useQuery({ section: 'social' });
  const defaultWa = socialContent?.['whatsapp_float_url'] || 'https://wa.me/963965151032';
  const waBase = config.waPhone ? `https://wa.me/${config.waPhone}` : defaultWa;
  const finalWa = waBase + '?text=' + encodeURIComponent(config.waMessage);
  const phoneNumber = config.waPhone || '963965151032';
  const telLink = `tel:+${phoneNumber}`;
  const phone2 = config.waPhone2;
  const telLink2 = phone2 ? `tel:+${phone2}` : null;
  const finalWa2 = phone2 ? `https://wa.me/${phone2}?text=${encodeURIComponent(config.waMessage)}` : null;

  return (
    <div className="min-h-screen" style={{ background: C.cream, direction: 'rtl', fontFamily: "'Cairo', sans-serif" }}>

      {/* ══ Breadcrumb ══ */}
      <div style={{ background: C.ink, borderBottom: '1px solid rgba(193,127,58,0.12)' }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16 py-3 flex items-center gap-2"
          style={{ fontSize: '0.78rem' }}>
          <Link href="/">
            <span style={{ color: 'rgba(245,242,235,0.45)', cursor: 'pointer' }}>الرئيسية</span>
          </Link>
          <ChevronLeft className="w-3 h-3" style={{ color: 'rgba(193,127,58,0.35)' }} />
          <span style={{ color: C.copper }}>{config.title}</span>
        </div>
      </div>

      {/* ══ Hero — Editorial Split ══ */}
      <section data-sector-hero style={{ background: C.ink, direction: 'ltr' }}>
        <style>{`
          [data-sector-hero] { display: grid; grid-template-columns: 1fr 1fr; min-height: 480px; }
          @media (max-width: 767px) {
            [data-sector-hero] {
              grid-template-columns: 1fr !important;
              min-height: 360px !important;
              position: relative;
            }
            [data-sector-hero] [data-sector-hero-img] {
              position: absolute !important;
              inset: 0 !important;
              z-index: 0 !important;
            }
            [data-sector-hero] [data-sector-hero-img] img { opacity: 0.2 !important; }
            [data-sector-hero] [data-sector-hero-text] {
              position: relative !important;
              z-index: 1 !important;
              padding: 40px 20px !important;
              border-right: none !important;
            }
          }
        `}</style>

        {/* الجانب الأيسر — صورة */}
        <div data-sector-hero-img className="relative overflow-hidden">
          <img src={config.heroImage} alt={config.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0"
            style={{ background: 'linear-gradient(to right, transparent 50%, rgba(13,31,15,0.6) 100%)' }} />
        </div>

        {/* الجانب الأيمن — نص */}
        <div data-sector-hero-text className="flex flex-col justify-center px-10 lg:px-16 py-14"
          style={{ borderRight: '1px solid rgba(255,255,255,0.06)', direction: 'rtl' }}>

          {/* تاغ القطاع */}
          <div className="inline-flex items-center gap-2 mb-6"
            style={{ background: C.forest, border: '1px solid rgba(193,127,58,0.3)', padding: '6px 14px', borderRadius: '2px', width: 'fit-content' }}>
            <Icon className="w-3.5 h-3.5" style={{ color: C.copperL }} />
            <span style={{ color: C.copperL, fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em' }}>
              {config.titleEn}
            </span>
          </div>

          {/* عنوان */}
          <h1 className="font-black leading-tight mb-4"
            style={{ fontSize: 'clamp(2rem,4vw,2.8rem)', color: C.white }}>
            {config.title}
          </h1>

          {/* خط فاصل نحاسي */}
          <div style={{ width: '50px', height: '3px', background: C.copper, marginBottom: '16px' }} />

          <p className="leading-relaxed"
            style={{ color: 'rgba(245,242,235,0.55)', fontSize: 'clamp(0.88rem,1.6vw,1rem)', maxWidth: '440px', lineHeight: 1.75 }}>
            {config.subtitle}
          </p>

        </div>
      </section>

      {/* ══ الوصف والمميزات ══ */}
      <section className="py-12 sm:py-20 px-4 sm:px-10 lg:px-16" style={{ background: C.cream }}>
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* الوصف — 7 أعمدة */}
            <div className="lg:col-span-7 text-right">
              <div className="text-xs font-bold tracking-widest mb-4"
                style={{ color: C.sage, letterSpacing: '0.2em' }}>— OVERVIEW</div>
              <h2 className="font-black mb-5"
                style={{ fontSize: 'clamp(1.4rem,3vw,2.2rem)', color: C.ink }}>
                نبذة عن القطاع
              </h2>
              <p className="leading-relaxed"
                style={{ color: C.textMid, fontSize: '0.95rem', lineHeight: 1.9 }}>
                {config.description}
              </p>
            </div>

            {/* المميزات — 5 أعمدة */}
            <div className="lg:col-span-5">
              <div className="text-xs font-bold tracking-widest mb-4 text-right"
                style={{ color: C.sage, letterSpacing: '0.2em' }}>— HIGHLIGHTS</div>
              <div className="flex flex-col gap-3">
                {config.highlights.map((h, i) => (
                  <div key={h} className="flex items-start gap-3 p-4 text-right"
                    style={{ background: C.white, borderTop: `1px solid ${i === 0 ? 'rgba(193,127,58,0.4)' : 'rgba(74,124,89,0.15)'}`, borderBottom: `1px solid ${i === 0 ? 'rgba(193,127,58,0.4)' : 'rgba(74,124,89,0.15)'}`, borderLeft: `1px solid ${i === 0 ? 'rgba(193,127,58,0.4)' : 'rgba(74,124,89,0.15)'}`, borderRight: `3px solid ${i === 0 ? C.copper : C.sage}` }}>
                    <div className="flex-1">
                      <span style={{ color: C.ink, fontSize: '0.88rem', lineHeight: 1.6 }}>{h}</span>
                    </div>
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: i === 0 ? C.copper : C.sage }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ CTA ══ */}
      <section className="py-14 sm:py-20 px-4 sm:px-10 text-center" style={{ background: C.ink }}>
        <div className="max-w-2xl mx-auto">
          <div className="mx-auto mb-8" style={{ width: '50px', height: '3px', background: C.copper }} />
          <div className="text-xs font-bold tracking-widest mb-5"
            style={{ color: C.sage, letterSpacing: '0.2em' }}>— GET IN TOUCH</div>
          <h2 className="font-black mb-4"
            style={{ fontSize: 'clamp(1.4rem,3vw,2.2rem)', color: C.cream }}>
            هل تحتاج مواد من هذا القطاع؟
          </h2>
          <p className="mb-10"
            style={{ color: 'rgba(245,242,235,0.5)', fontSize: '0.95rem' }}>
            تواصل معنا الآن للحصول على عرض سعر مخصص وتفاصيل المواد المتاحة
          </p>
          {/* أزرار التواصل */}
          <div className="inline-flex items-center justify-center gap-0 mx-auto" style={{ border: '1px solid rgba(193,127,58,0.3)', borderRadius: '8px', overflow: 'hidden' }}>
            <a href={finalWa} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold justify-center"
              style={{
                background: C.copper, color: C.white,
                padding: '11px 22px', fontSize: '0.84rem',
              }}>
              <WhatsAppIcon className="w-4 h-4" />
              واتساب
            </a>
            <a href={telLink}
              className="inline-flex items-center gap-2 font-semibold justify-center"
              style={{
                background: 'rgba(193,127,58,0.08)', color: C.copperL,
                padding: '11px 22px', fontSize: '0.84rem',
                borderRight: '1px solid rgba(193,127,58,0.2)',
              }}>
              <Phone className="w-4 h-4" />
              اتصال
            </a>
          </div>

          {/* قسم التجزئة إن وجد */}
          {phone2 && (
            <div className="mt-4">
              <div style={{ color: '#ffffff', fontSize: '0.72rem', marginBottom: '8px', letterSpacing: '0.05em' }}>{config.waPhone2Label}</div>
              <div className="inline-flex items-center justify-center gap-0 mx-auto" style={{ border: '1px solid rgba(193,127,58,0.2)', borderRadius: '6px', overflow: 'hidden' }}>
                <a href={finalWa2!} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold justify-center"
                  style={{
                    background: 'rgba(193,127,58,0.12)', color: C.copperL,
                    padding: '9px 18px', fontSize: '0.78rem',
                  }}>
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  واتساب
                </a>
                <a href={telLink2!}
                  className="inline-flex items-center gap-2 font-semibold justify-center"
                  style={{
                    background: 'transparent', color: 'rgba(212,149,78,0.65)',
                    padding: '9px 18px', fontSize: '0.78rem',
                    borderRight: '1px solid rgba(193,127,58,0.15)',
                  }}>
                  <Phone className="w-3.5 h-3.5" />
                  اتصال
                </a>
              </div>
            </div>
          )}

          {/* العودة */}
          <div className="mt-8">
            <Link href="/">
              <span className="inline-flex items-center gap-2"
                style={{ color: 'rgba(245,242,235,0.3)', fontSize: '0.78rem', cursor: 'pointer' }}>
                <ArrowRight className="w-3 h-3" />
                العودة للرئيسية
              </span>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
