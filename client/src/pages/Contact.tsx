import { Phone, MapPin, MessageCircle, Building2, PhoneCall, Mail } from "lucide-react";
import { useEffect } from "react";
import LandingNavbar from "@/components/LandingNavbar";
import { trpc } from "@/lib/trpc";

// ── Design tokens (same palette as LandingPage & Home) ───────────────────────
const C = {
  ink:    '#0d1f0f',
  forest: '#1a3d1f',
  sage:   '#4a7c59',
  copper: '#c17f3a',
  cream:  '#f5f2eb',
  textMid:'rgba(245,242,235,0.65)',
  textDim:'rgba(245,242,235,0.35)',
  border: 'rgba(193,127,58,0.18)',
  borderGreen: 'rgba(74,124,89,0.25)',
};

function c(data: Record<string, string> | undefined, key: string, fallback: string): string {
  if (!data) return fallback;
  return data[key] || fallback;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

export default function Contact() {
  const { data: contactContent } = trpc.content.getSection.useQuery({ section: 'contact' });
  const { data: phonesContent } = trpc.content.getSection.useQuery({ section: 'contact_phones' });
  const { data: sectorsContent } = trpc.content.getSection.useQuery({ section: 'contact_sectors' });

  useEffect(() => {
    document.title = c(contactContent, 'page_title', 'تواصل معنا — Kotob Group');
  }, [contactContent]);

  const mainPhones = [
    {
      label: c(phonesContent, 'phone1_label', 'الرقم الرئيسي'),
      number: c(phonesContent, 'phone1_number', '+963 965 151 032'),
      href: c(phonesContent, 'phone1_href', 'tel:+963965151032'),
      whatsapp: c(phonesContent, 'phone1_whatsapp', 'https://wa.me/963965151032'),
      icon: Phone,
      primary: true,
    },
    {
      label: c(phonesContent, 'phone2_label', 'الرقم الثانوي'),
      number: c(phonesContent, 'phone2_number', '+963 965 151 022'),
      href: c(phonesContent, 'phone2_href', 'tel:+963965151022'),
      whatsapp: c(phonesContent, 'phone2_whatsapp', 'https://wa.me/963965151022'),
      icon: Phone,
      primary: false,
    },
    {
      label: c(phonesContent, 'phone3_label', 'الهاتف الارضي'),
      number: c(phonesContent, 'phone3_number', '+963 11 543 0716'),
      href: c(phonesContent, 'phone3_href', 'tel:+963115430716'),
      whatsapp: null,
      icon: PhoneCall,
      primary: false,
    },
  ];

  // Build sector phones from CMS (up to 11 sectors, skip empty ones)
  const sectorPhones: { sector: string; number: string; phone: string }[] = [];
  for (let i = 1; i <= 11; i++) {
    const name = c(sectorsContent, `sector${i}_name`, '');
    const num = c(sectorsContent, `sector${i}_number`, '');
    const phone = c(sectorsContent, `sector${i}_phone`, '');
    if (name && num && phone) {
      sectorPhones.push({ sector: name, number: num, phone });
    }
  }

  return (
    <div className="min-h-screen" style={{ background: C.ink, color: C.cream, direction: 'rtl' }}>
      <LandingNavbar />

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section
        className="relative pt-20 pb-14 sm:pt-28 sm:pb-20 overflow-hidden"
        style={{ background: C.ink }}
      >
        {/* Subtle gold glow */}
        <div
          className="absolute top-0 right-0 w-[500px] h-[300px] pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at top right, rgba(193,127,58,0.08) 0%, transparent 70%)' }}
        />
        {/* Thin gold line at top */}
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: C.copper, opacity: 0.4 }} />

        <div className="relative max-w-5xl mx-auto px-5 sm:px-10 text-center">
          {/* Label */}
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 mb-5 text-xs font-bold tracking-widest uppercase"
            style={{
              background: 'rgba(193,127,58,0.08)',
              border: `1px solid rgba(193,127,58,0.3)`,
              color: C.copper,
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: C.copper }} />
            {c(contactContent, 'hero_badge', 'تواصل معنا')}
          </div>

          <h1
            className="font-black mb-4 leading-tight"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', color: C.cream }}
          >
            {c(contactContent, 'hero_title', 'نحن هنا لخدمتك')}
          </h1>
          <p style={{ color: C.textMid, fontSize: '0.95rem', maxWidth: '480px', margin: '0 auto' }}>
            {c(contactContent, 'hero_subtitle', 'تواصل مع فريق Kotob Group لاي استفسار او طلب عرض سعر او معلومات عن منتجاتنا')}
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          MAIN CONTENT
      ══════════════════════════════════════════ */}
      <section className="pb-20 sm:pb-28">
        <div className="max-w-5xl mx-auto px-5 sm:px-10">

          {/* ── الأرقام الرئيسية ── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {mainPhones.map(({ label, number, href, whatsapp, icon: Icon, primary }) => (
              <div
                key={number}
                style={{
                  background: primary ? 'rgba(193,127,58,0.08)' : C.forest,
                  border: `1px solid ${primary ? 'rgba(193,127,58,0.35)' : C.border}`,
                  padding: '20px',
                }}
              >
                <div
                  className="w-10 h-10 flex items-center justify-center mb-3"
                  style={{ background: primary ? C.copper : 'rgba(193,127,58,0.12)' }}
                >
                  <Icon className="w-5 h-5" style={{ color: primary ? C.ink : C.copper }} />
                </div>
                <div className="text-xs mb-1" style={{ color: C.textDim }}>{label}</div>
                <a href={href} className="block mb-4 font-bold text-lg sm:text-xl tracking-wide" style={{ color: C.cream }} dir="ltr">
                  {number}
                </a>
                <div className="flex gap-2">
                  <a href={href} className="flex-1 text-center text-xs py-2 font-medium" style={{ background: 'rgba(245,242,235,0.06)', border: `1px solid ${C.border}`, color: C.textMid }}>
                    اتصال
                  </a>
                  {whatsapp && (
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer"
                      className="flex-1 text-center text-xs py-2 font-medium flex items-center justify-center gap-1"
                      style={{ background: 'rgba(37,211,102,0.1)', border: '1px solid rgba(37,211,102,0.25)', color: '#4ade80' }}>
                      <MessageCircle className="w-3 h-3" />
                      واتساب
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* ── أرقام الأقسام ── */}
          <div className="mb-8" style={{ background: C.forest, border: `1px solid ${C.border}` }}>
            <div className="px-5 py-4 flex items-center gap-3" style={{ borderBottom: `1px solid ${C.border}` }}>
              <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'rgba(193,127,58,0.12)' }}>
                <Phone className="w-4 h-4" style={{ color: C.copper }} />
              </div>
              <div>
                <h3 className="font-bold text-sm" style={{ color: C.cream }}>أرقام الأقسام المتخصصة</h3>
                <p className="text-xs" style={{ color: C.textDim }}>تواصل مباشرة مع القسم المختص</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              {sectorPhones.map((s, i) => (
                <div key={s.phone} className="flex items-center justify-between px-5 py-3 gap-3"
                  style={{ borderBottom: i < sectorPhones.length - 1 ? `1px solid rgba(193,127,58,0.08)` : 'none' }}>
                  <span className="text-sm font-semibold" style={{ color: C.cream }}>{s.sector}</span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs font-mono" style={{ color: C.textMid }} dir="ltr">{s.number}</span>
                    <a href={`tel:+${s.phone}`} className="w-7 h-7 flex items-center justify-center"
                      style={{ background: 'rgba(245,242,235,0.06)', border: `1px solid ${C.border}`, borderRadius: '4px' }}>
                      <Phone className="w-3 h-3" style={{ color: C.copper }} />
                    </a>
                    <a href={`https://wa.me/${s.phone}`} target="_blank" rel="noopener noreferrer"
                      className="w-7 h-7 flex items-center justify-center"
                      style={{ background: 'rgba(37,211,102,0.1)', border: '1px solid rgba(37,211,102,0.2)', borderRadius: '4px' }}>
                      <WhatsAppIcon className="w-3 h-3" style={{ color: '#4ade80' }} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Email ── */}
          <div
            className="mb-5 p-6"
            style={{ background: C.forest, border: `1px solid ${C.border}` }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-10 h-10 flex items-center justify-center"
                style={{ background: 'rgba(193,127,58,0.12)' }}
              >
                <Mail className="w-5 h-5" style={{ color: C.copper }} />
              </div>
              <h3 className="font-bold text-base" style={{ color: C.cream }}>البريد الالكتروني</h3>
            </div>
            <a
              href={`mailto:${c(contactContent, 'email', 'info@kotob-group.com')}`}
              className="text-base font-medium transition-colors"
              style={{ color: C.copper }}
              dir="ltr"
            >
              {c(contactContent, 'email', 'info@kotob-group.com')}
            </a>
            <p className="text-xs mt-1" style={{ color: C.textDim }}>{c(contactContent, 'email_note', 'للاستفسارات والمراسلات الرسمية')}</p>
          </div>

          {/* ── Address ── */}
          <div
            className="mb-8 p-6"
            style={{ background: C.forest, border: `1px solid ${C.border}` }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-10 h-10 flex items-center justify-center"
                style={{ background: 'rgba(193,127,58,0.12)' }}
              >
                <MapPin className="w-5 h-5" style={{ color: C.copper }} />
              </div>
              <h3 className="font-bold text-base" style={{ color: C.cream }}>موقعنا</h3>
            </div>
            <div className="space-y-1 text-sm" style={{ color: C.textMid }}>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 flex-shrink-0" style={{ color: C.copper }} />
                <span>{c(contactContent, 'address_city', 'سوريا — دمشق')}</span>
              </div>
              <div className="text-xs pr-6" style={{ color: C.textDim }}>
                {c(contactContent, 'address_detail', 'منطقة الصناعة — دوار البيطرة — برج الحرية')}
              </div>
            </div>
            <a
              href={c(contactContent, 'maps_url', 'https://maps.app.goo.gl/wP7Tiadxp28bjWb97')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium transition-colors"
              style={{ color: C.copper }}
            >
              <MapPin className="w-3 h-3" />
              فتح في خرائط Google
            </a>
          </div>

          {/* ── Google Map ── */}
          <div
            className="overflow-hidden mb-8"
            style={{ border: `1px solid ${C.border}` }}
          >
            <div
              className="px-5 py-3 flex items-center gap-2"
              style={{ background: C.forest, borderBottom: `1px solid ${C.border}` }}
            >
              <MapPin className="w-4 h-4" style={{ color: C.copper }} />
              <span className="text-sm" style={{ color: C.textMid }}>
                {c(contactContent, 'address_detail', 'دمشق — منطقة الصناعة — دوار البيطرة — برج الحرية')}
              </span>
            </div>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3326.8!2d36.3129848!3d33.5048709!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1518e6d3149851dd%3A0x1096d77e84681f59!2sFreedom%20Tower%20(a)!5e0!3m2!1sar!2ssy!4v1740000000000!5m2!1sar!2ssy"
              width="100%"
              height="320"
              style={{ border: 0, display: 'block' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="موقع Kotob Group على الخريطة"
            />
          </div>

          {/* ── WhatsApp CTA ── */}
          <div
            className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{
              background: 'rgba(37,211,102,0.06)',
              border: '1px solid rgba(37,211,102,0.2)',
            }}
          >
            <div>
              <h3 className="font-bold text-base mb-1" style={{ color: C.cream }}>
                {c(contactContent, 'whatsapp_cta_title', 'تواصل معنا عبر واتساب')}
              </h3>
              <p className="text-sm" style={{ color: C.textDim }}>
                {c(contactContent, 'whatsapp_cta_subtitle', 'للاستفسارات السريعة وطلبات عروض الاسعار')}
              </p>
            </div>
            <a
              href={c(contactContent, 'whatsapp_cta_url', 'https://wa.me/963965151032')}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 inline-flex items-center gap-2 font-bold text-sm px-6 py-3 transition-colors"
              style={{
                background: '#25D366',
                color: '#fff',
              }}
            >
              <WhatsAppIcon className="w-4 h-4" />
              ابدا المحادثة
            </a>
          </div>

        </div>
      </section>
    </div>
  );
}
