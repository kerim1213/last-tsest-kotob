import { Link } from "wouter";
import { useEffect, useRef, useState } from "react";

/* ── نظام الألوان ── */
const C = {
  bg:       "#faf8f5",
  white:    "#ffffff",
  altBg:    "#f3ede4",
  ink:      "#111a11",
  inkSoft:  "#3a4a3a",
  inkMuted: "#6b7d6b",
  copper:   "#b8722e",
  copperL:  "#d08840",
  gold:     "#c9a84c",
  border:   "rgba(184,114,46,0.18)",
  borderG:  "rgba(17,26,17,0.08)",
};

/* ── Responsive helper ── */
const isMobile = () => typeof window !== "undefined" && window.innerWidth < 768;

/* ── Intersection Observer ── */
function useInView(threshold = 0.08) {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, [threshold]);
  return { ref, inView: v };
}

/* ── Hook للكشف عن الموبايل ── */
function useIsMobile() {
  const [mobile, setMobile] = useState(isMobile());
  useEffect(() => {
    const handler = () => setMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return mobile;
}

/* ── بيانات ── */
const STATS = [
  { num: "2005", label: "سنة التأسيس",     sub: "FOUNDED" },
  { num: "+20",  label: "عاماً من الخبرة", sub: "YEARS" },
  { num: "+500", label: "منتج متاح",        sub: "PRODUCTS" },
  { num: "6",    label: "قطاعات صناعية",    sub: "SECTORS" },
  { num: "4+",   label: "دول تخدمها",       sub: "COUNTRIES" },
  { num: "100",  label: "موظف متخصص",       sub: "TEAM" },
];

const VALUES = [
  { num: "01", title: "الأمانة والشفافية",   desc: "نبني علاقاتنا مع عملائنا على أساس الصدق الكامل في المواصفات والأسعار والمواعيد — لأن الثقة هي رأس مالنا الحقيقي." },
  { num: "02", title: "الجودة بلا تنازل",    desc: "نختار موردينا بعناية فائقة ونخضع كل دفعة للفحص الدقيق قبل وصولها إليك — جودة منتجك تبدأ من جودة مادتك الأولية." },
  { num: "03", title: "الشراكة طويلة الأمد", desc: "لسنا مجرد موردين — نحن شركاء في نجاحك. نقدم الاستشارة الفنية ونبحث معك عن أفضل الحلول لاحتياجات إنتاجك." },
  { num: "04", title: "الانفتاح على العالم",  desc: "نربط الصناعة السورية بأفضل المصادر العالمية، ونفتح أمامها أسواق المنطقة من خلال شبكة علاقات راسخة." },
];

const MILESTONES = [
  { year: "2005", title: "التأسيس",               desc: "أسس نوار قطب الشركة في دمشق بهدف توفير مواد أولية عالية الجودة للصناعة السورية." },
  { year: "2010", title: "التوسع الأول",           desc: "توسيع المحفظة لتشمل 6 قطاعات صناعية وافتتاح مستودع أكبر." },
  { year: "2015", title: "دخول الأسواق الإقليمية", desc: "بدء التصدير إلى الأسواق المجاورة وبناء شراكات مع موردين دوليين معتمدين." },
  { year: "2020", title: "التحول الرقمي",          desc: "إطلاق منصة رقمية متكاملة لتسهيل عمليات الطلب والتواصل مع العملاء." },
  { year: "2025", title: "20 عاماً من الثقة",      desc: "عشرون عاماً من الخدمة مع أكثر من 500 منتج وشبكة عملاء تمتد عبر المنطقة." },
];

export default function AboutUs() {
  const mobile = useIsMobile();
  const s1 = useInView(); const s2 = useInView(); const s3 = useInView();
  const s4 = useInView(); const s5 = useInView(); const s6 = useInView();

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'Cairo', sans-serif", direction: "rtl", color: C.ink }}>

      {/* ══ HERO ══ */}
      <section style={{ position: "relative", overflow: "hidden", minHeight: mobile ? "55vh" : "70vh", display: "flex", alignItems: "center" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url('https://d2xsxph8kpxj0f.cloudfront.net/108749648/4vyF3qS7QEJ6wKBKzNPiYX/about_compressed_f73cb0e2.jpg')", backgroundSize: "cover", backgroundPosition: "center 30%" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(17,26,17,0.92) 0%, rgba(17,26,17,0.7) 60%, rgba(17,26,17,0.5) 100%)" }} />
        {/* خطوط زخرفية — مخفية على الموبايل */}
        {!mobile && (
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
            <div style={{ position: "absolute", top: "-20%", right: "-10%", width: "600px", height: "600px", border: `1px solid rgba(184,114,46,0.12)`, borderRadius: "50%" }} />
            <div style={{ position: "absolute", top: "10%", right: "5%", width: "300px", height: "300px", border: `1px solid rgba(184,114,46,0.08)`, borderRadius: "50%" }} />
          </div>
        )}

        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: mobile ? "100px 20px 60px" : "120px 32px 100px", width: "100%", position: "relative" }}>
          <div ref={s1.ref} style={{ opacity: s1.inView ? 1 : 0, transform: s1.inView ? "translateY(0)" : "translateY(50px)", transition: "opacity 0.9s ease, transform 0.9s ease" }}>

            <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", marginBottom: mobile ? "20px" : "32px" }}>
              <div style={{ width: "24px", height: "1px", background: C.copper }} />
              <span style={{ color: C.copper, fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase" }}>دمشق، سوريا — منذ 2005</span>
            </div>

            <h1 style={{ fontSize: mobile ? "2.2rem" : "clamp(2.8rem, 7vw, 5.5rem)", fontWeight: 900, color: "#f5ede0", lineHeight: 1.15, marginBottom: mobile ? "16px" : "28px", letterSpacing: "-0.02em" }}>
              نحن نبني<br />
              <span style={{ color: C.copper, fontStyle: "italic" }}>الثقة</span> منذ<br />
              عشرين عاماً
            </h1>

            <div style={{ width: "60px", height: "2px", background: `linear-gradient(90deg, ${C.copper}, transparent)`, marginBottom: mobile ? "16px" : "28px" }} />

            <p style={{ fontSize: mobile ? "0.9rem" : "clamp(1rem, 2.2vw, 1.15rem)", color: "#ffffff", maxWidth: mobile ? "100%" : "560px", lineHeight: 1.9, fontWeight: 400 }}>
              مجموعة صناعية تجارية سورية متخصصة في توريد المواد الأولية والعبوات الصناعية عالية الجودة لأكثر من 9 قطاعات — تأسست على يد نوار قطب برؤية واضحة وشغف حقيقي.
            </p>
          </div>
        </div>

        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "1px", background: `linear-gradient(90deg, transparent, ${C.copper} 40%, transparent)` }} />
      </section>

      {/* ══ الإحصائيات ══ */}
      <section ref={s2.ref} style={{ background: C.white, borderBottom: `1px solid ${C.borderG}` }}>
        <div style={{
          maxWidth: "1200px", margin: "0 auto", padding: "0 16px",
          display: "grid",
          gridTemplateColumns: mobile ? "repeat(2, 1fr)" : "repeat(6, 1fr)",
          opacity: s2.inView ? 1 : 0, transition: "opacity 0.8s ease"
        }}>
          {STATS.map((s, i) => (
            <div
              key={i}
              style={{
                padding: mobile ? "28px 12px" : "48px 16px",
                textAlign: "center",
                borderLeft: mobile
                  ? (i % 2 === 0 ? "none" : `1px solid ${C.borderG}`)
                  : (i < 5 ? `1px solid ${C.borderG}` : "none"),
                borderTop: mobile && i >= 2 ? `1px solid ${C.borderG}` : "none",
              }}
            >
              <div style={{ fontSize: mobile ? "1.6rem" : "clamp(1.6rem, 3vw, 2.4rem)", fontWeight: 900, color: C.copper, lineHeight: 1 }}>{s.num}</div>
              <div style={{ fontSize: "0.6rem", color: C.copper, letterSpacing: "0.12em", marginTop: "4px", opacity: 0.6 }}>{s.sub}</div>
              <div style={{ fontSize: mobile ? "0.72rem" : "0.78rem", color: C.inkMuted, marginTop: "6px", lineHeight: 1.4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══ الرسالة والرؤية ══ */}
      <section ref={s3.ref} style={{ background: C.bg, padding: mobile ? "60px 20px" : "100px 32px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", opacity: s3.inView ? 1 : 0, transform: s3.inView ? "translateY(0)" : "translateY(40px)", transition: "opacity 0.9s ease, transform 0.9s ease" }}>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: mobile ? "36px" : "64px" }}>
            <div style={{ width: "40px", height: "1px", background: C.copper }} />
            <span style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.18em", color: C.copper, textTransform: "uppercase" }}>Mission & Vision</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "1fr 1fr", gap: mobile ? "2px" : "2px" }}>
            {/* الرسالة */}
            <div style={{ background: C.white, padding: mobile ? "32px 24px" : "56px 48px", borderTop: `3px solid ${C.copper}` }}>
              <div style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.18em", color: C.copper, marginBottom: "16px" }}>MISSION — رسالتنا</div>
              <h2 style={{ fontSize: mobile ? "1.2rem" : "clamp(1.4rem, 2.5vw, 2rem)", fontWeight: 900, color: C.ink, lineHeight: 1.4, marginBottom: "16px" }}>
                تمكين الصناعيين من الوصول إلى الأفضل
              </h2>
              <p style={{ color: C.inkMuted, lineHeight: 1.9, fontSize: mobile ? "0.88rem" : "0.95rem" }}>
                تمكين الصناعيين السوريين والإقليميين من الوصول إلى مواد أولية عالية الجودة بسهولة وموثوقية، من خلال شبكة توريد متكاملة تجمع بين الخبرة المحلية والمصادر العالمية.
              </p>
            </div>

            {/* الرؤية */}
            <div style={{ background: C.altBg, padding: mobile ? "32px 24px" : "56px 48px", borderTop: `3px solid ${C.inkSoft}` }}>
              <div style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.18em", color: C.inkSoft, marginBottom: "16px" }}>VISION — رؤيتنا</div>
              <h2 style={{ fontSize: mobile ? "1.2rem" : "clamp(1.4rem, 2.5vw, 2rem)", fontWeight: 900, color: C.ink, lineHeight: 1.4, marginBottom: "16px" }}>
                المرجع الأول في المنطقة العربية
              </h2>
              <p style={{ color: C.inkMuted, lineHeight: 1.9, fontSize: mobile ? "0.88rem" : "0.95rem" }}>
                أن نكون المرجع الأول في توريد المواد الأولية الصناعية في سوريا والمنطقة العربية، ونبني منظومة صناعية متكاملة تربط المنتج بالمصنّع بأعلى معايير الجودة والكفاءة.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══ القيم ══ */}
      <section ref={s4.ref} style={{ background: C.ink, padding: mobile ? "60px 20px" : "100px 32px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", opacity: s4.inView ? 1 : 0, transform: s4.inView ? "translateY(0)" : "translateY(40px)", transition: "opacity 0.9s ease, transform 0.9s ease" }}>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: mobile ? "36px" : "72px" }}>
            <div style={{ width: "40px", height: "1px", background: C.copper }} />
            <span style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.18em", color: C.copper }}>OUR VALUES — قيمنا</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "repeat(2, 1fr)", gap: "0" }}>
            {VALUES.map((v, i) => (
              <div
                key={i}
                style={{
                  padding: mobile ? "28px 0" : "48px 40px",
                  borderTop: `1px solid rgba(255,255,255,0.06)`,
                  borderLeft: !mobile && i % 2 !== 0 ? `1px solid rgba(255,255,255,0.06)` : "none",
                }}
              >
                <div style={{ fontSize: mobile ? "2.4rem" : "3.5rem", fontWeight: 900, color: "rgba(184,114,46,0.2)", lineHeight: 1, marginBottom: "14px", letterSpacing: "-0.04em" }}>{v.num}</div>
                <h3 style={{ fontSize: mobile ? "1rem" : "1.15rem", fontWeight: 800, color: "#f5ede0", marginBottom: "12px" }}>{v.title}</h3>
                <p style={{ color: "rgba(245,237,224,0.5)", lineHeight: 1.9, fontSize: mobile ? "0.85rem" : "0.9rem", maxWidth: "420px" }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ Timeline ══ */}
      <section ref={s5.ref} style={{ background: C.white, padding: mobile ? "60px 20px" : "100px 32px", overflow: "hidden" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", opacity: s5.inView ? 1 : 0, transform: s5.inView ? "translateY(0)" : "translateY(40px)", transition: "opacity 0.9s ease, transform 0.9s ease" }}>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: mobile ? "36px" : "72px" }}>
            <div style={{ width: "40px", height: "1px", background: C.copper }} />
            <span style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.18em", color: C.copper }}>JOURNEY — مسيرتنا</span>
          </div>

          {mobile ? (
            /* Timeline عمودي على الموبايل */
            <div style={{ position: "relative", paddingRight: "24px" }}>
              {/* خط عمودي */}
              <div style={{ position: "absolute", top: 0, bottom: 0, right: "5px", width: "1px", background: `linear-gradient(180deg, ${C.copper}, rgba(184,114,46,0.1))` }} />
              {MILESTONES.map((m, i) => (
                <div key={i} style={{ position: "relative", paddingBottom: "32px", paddingRight: "24px" }}>
                  {/* نقطة */}
                  <div style={{ position: "absolute", right: 0, top: "4px", width: "10px", height: "10px", borderRadius: "50%", background: i === 0 ? C.copper : C.white, border: `2px solid ${C.copper}`, zIndex: 1 }} />
                  <div style={{ fontSize: "1.1rem", fontWeight: 900, color: C.copper, marginBottom: "4px" }}>{m.year}</div>
                  <div style={{ fontSize: "0.88rem", fontWeight: 800, color: C.ink, marginBottom: "6px" }}>{m.title}</div>
                  <p style={{ fontSize: "0.78rem", color: C.inkMuted, lineHeight: 1.7 }}>{m.desc}</p>
                </div>
              ))}
            </div>
          ) : (
            /* Timeline أفقي على الديسكتوب */
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", top: "20px", left: 0, right: 0, height: "1px", background: `linear-gradient(90deg, ${C.copper}, rgba(184,114,46,0.1))` }} />
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${MILESTONES.length}, 1fr)`, gap: "0" }}>
                {MILESTONES.map((m, i) => (
                  <div key={i} style={{ paddingTop: "0" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: i === 0 ? C.copper : C.white, border: `2px solid ${C.copper}`, marginBottom: "24px", position: "relative", zIndex: 1 }} />
                    <div style={{ fontSize: "1.4rem", fontWeight: 900, color: C.copper, marginBottom: "8px" }}>{m.year}</div>
                    <div style={{ fontSize: "0.9rem", fontWeight: 800, color: C.ink, marginBottom: "10px" }}>{m.title}</div>
                    <p style={{ fontSize: "0.78rem", color: C.inkMuted, lineHeight: 1.8, paddingLeft: "16px" }}>{m.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ══ المؤسس ══ */}
      <section ref={s6.ref} style={{ background: C.altBg, padding: mobile ? "60px 20px" : "100px 32px", borderTop: `1px solid ${C.borderG}` }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", opacity: s6.inView ? 1 : 0, transform: s6.inView ? "translateY(0)" : "translateY(40px)", transition: "opacity 0.9s ease, transform 0.9s ease" }}>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: mobile ? "36px" : "72px" }}>
            <div style={{ width: "40px", height: "1px", background: C.copper }} />
            <span style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.18em", color: C.copper }}>LEADERSHIP — القيادة</span>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: mobile ? "1fr" : "auto 1fr",
            gap: mobile ? "24px" : "64px",
            alignItems: "center",
            maxWidth: "800px"
          }}>
            {/* المربع الهندسي */}
            <div style={{ width: mobile ? "80px" : "120px", height: mobile ? "80px" : "120px", background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontSize: mobile ? "1.3rem" : "1.8rem", fontWeight: 900, color: C.copper, letterSpacing: "0.05em" }}>ن.ق</span>
            </div>

            {/* المعلومات */}
            <div>
              <div style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.18em", color: C.copper, marginBottom: "10px" }}>FOUNDER & CEO</div>
              <h2 style={{ fontSize: mobile ? "1.6rem" : "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 900, color: C.ink, lineHeight: 1.2, marginBottom: "14px" }}>نوار قطب</h2>
              <div style={{ width: "36px", height: "2px", background: C.copper, marginBottom: "14px" }} />
              <p style={{ color: C.inkMuted, lineHeight: 1.9, fontSize: mobile ? "0.88rem" : "0.95rem", maxWidth: "500px" }}>
                رجل أعمال سوري بخبرة تتجاوز 20 عاماً في تجارة المواد الأولية الصناعية. أسس KOTOB GROUP عام 2005 برؤية واضحة: أن تكون الشركة المرجع الأول للصناعيين السوريين في توفير المواد الأولية عالية الجودة، وأن تفتح أمامهم أسواق المنطقة.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══ CTA ══ */}
      <section style={{ background: C.ink, padding: mobile ? "60px 20px" : "100px 32px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(184,114,46,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: "640px", margin: "0 auto", position: "relative" }}>
          <div style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.18em", color: C.copper, marginBottom: "20px" }}>GET IN TOUCH</div>
          <h2 style={{ fontSize: mobile ? "1.7rem" : "clamp(2rem, 5vw, 3.2rem)", fontWeight: 900, color: "#f5ede0", lineHeight: 1.2, marginBottom: "16px" }}>
            هل أنت مستعد<br />للشراكة معنا؟
          </h2>
          <div style={{ width: "40px", height: "1px", background: C.copper, margin: "0 auto 20px" }} />
          <p style={{ color: "rgba(245,237,224,0.55)", fontSize: mobile ? "0.88rem" : "1rem", lineHeight: 1.9, marginBottom: "36px" }}>
            فريقنا جاهز للإجابة على كل استفساراتك وتقديم أفضل الحلول لاحتياجاتك الصناعية.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexDirection: mobile ? "column" : "row", alignItems: mobile ? "stretch" : "center" }}>
            <a
              href="https://wa.me/963XXXXXXXXX"
              target="_blank"
              rel="noopener noreferrer"
              style={{ background: C.copper, color: "#fff", padding: "14px 32px", fontWeight: 800, fontSize: "0.88rem", textDecoration: "none", letterSpacing: "0.05em", fontFamily: "'Cairo', sans-serif", textAlign: "center" }}
            >
              تواصل معنا الآن
            </a>
            <Link href="/#sectors">
              <div style={{ background: "transparent", color: "#f5ede0", padding: "14px 32px", fontWeight: 600, fontSize: "0.88rem", border: "1px solid rgba(245,237,224,0.2)", cursor: "pointer", letterSpacing: "0.03em", textAlign: "center" }}>
                استكشف أقسامنا
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: "#0a120a", borderTop: `1px solid rgba(184,114,46,0.12)`, padding: "20px 20px", textAlign: "center" }}>
        <p style={{ color: "rgba(245,237,224,0.3)", fontSize: "0.72rem", letterSpacing: "0.05em" }}>
          © {new Date().getFullYear()} KOTOB GROUP — جميع الحقوق محفوظة
        </p>
      </footer>

    </div>
  );
}
