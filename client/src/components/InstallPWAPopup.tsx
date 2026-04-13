import { useState, useEffect } from "react";
import { X, Download, Smartphone } from "lucide-react";

// دعم TypeScript لـ beforeinstallprompt event
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

const MAX_DISMISSALS = 3; // يتوقف نهائياً بعد 3 مرات رفض
const DISMISS_KEY = "kotob_install_dismiss_count";

export default function InstallPWAPopup() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  useEffect(() => {
    // كشف إذا كان مثبتاً بالفعل (standalone mode)
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
      return;
    }

    // التحقق من عدد مرات الرفض — إذا وصل للحد الأقصى لا يظهر أبداً
    const dismissCount = parseInt(localStorage.getItem(DISMISS_KEY) || "0", 10);
    if (dismissCount >= MAX_DISMISSALS) {
      return;
    }

    // كشف iOS
    const ua = navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua);
    setIsIOS(ios);

    // التقاط beforeinstallprompt لـ Android/Chrome
    const handler = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // إظهار البانر بعد 2 ثانية في كل جلسة (ما لم يصل لحد الرفض)
    const timer = setTimeout(() => setShow(true), 2000);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleClose = () => {
    setShow(false);
    setDismissed(true);
    // زيادة عداد الرفض
    const current = parseInt(localStorage.getItem(DISMISS_KEY) || "0", 10);
    localStorage.setItem(DISMISS_KEY, String(current + 1));
  };

  // زر التثبيت الحقيقي لـ Android/Chrome
  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setInstallSuccess(true);
        setDeferredPrompt(null);
        // بعد التثبيت نضع العداد على الحد الأقصى حتى لا يظهر مجدداً
        localStorage.setItem(DISMISS_KEY, String(MAX_DISMISSALS));
        setTimeout(() => {
          setShow(false);
          setDismissed(true);
        }, 2000);
      }
    }
  };

  if (!show || dismissed || isInstalled) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Popup */}
      <div
        className="fixed z-50 bg-white rounded-3xl shadow-2xl overflow-hidden"
        style={{
          bottom: "1rem",
          left: "1rem",
          right: "1rem",
          maxWidth: "400px",
          margin: "0 auto",
          animation: "slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
        dir="rtl"
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 left-4 z-10 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-br from-blue-700 to-blue-900 pt-8 pb-8 px-6 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-28 h-28 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

          {/* App icon preview */}
          <div className="relative inline-flex flex-col items-center gap-2">
            <div className="relative">
              <div className="w-24 h-24 bg-white rounded-[22px] shadow-2xl flex items-center justify-center overflow-hidden border-2 border-white/20">
                <img
                  src="/icon-192.png"
                  alt="KOTOB Store"
                  className="w-20 h-20 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                <Download className="w-3.5 h-3.5 text-white" />
              </div>
            </div>
            <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-1.5">
              <span className="text-white text-sm font-black tracking-wide">KOTOB Store</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pt-5 pb-6">
          <h2 className="text-xl font-black text-gray-900 text-center mb-1">
            أضف المتجر لشاشتك الرئيسية
          </h2>
          <p className="text-gray-500 text-sm text-center mb-5">
            ستظهر أيقونة KOTOB Store على هاتفك مثل أي تطبيق!
          </p>

          {/* Android: زر تثبيت مباشر بضغطة واحدة */}
          {deferredPrompt && (
            <button
              onClick={handleInstall}
              className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-black py-4 rounded-2xl text-base transition-all shadow-lg shadow-blue-200 mb-3"
            >
              {installSuccess ? (
                <span className="flex items-center gap-2">
                  <span className="text-xl">✓</span>
                  <span>تم التثبيت بنجاح!</span>
                </span>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>ثبّت على شاشتك الرئيسية</span>
                </>
              )}
            </button>
          )}

          {/* iOS Safari: خطوات مخصصة */}
          {isIOS && !deferredPrompt && (
            <div className="space-y-2.5 mb-5">
              <p className="text-xs text-gray-400 text-center mb-3">اتبع هذه الخطوات في Safari:</p>
              <div className="flex items-center gap-3 bg-blue-50 rounded-2xl p-3.5">
                <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 text-white font-black text-sm">١</div>
                <p className="text-gray-700 text-sm">
                  اضغط أيقونة <strong>المشاركة</strong> <span className="text-lg">⬆️</span> أسفل الشاشة
                </p>
              </div>
              <div className="flex items-center gap-3 bg-blue-50 rounded-2xl p-3.5">
                <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 text-white font-black text-sm">٢</div>
                <p className="text-gray-700 text-sm">
                  اختر <strong>"إضافة إلى الشاشة الرئيسية"</strong>
                </p>
              </div>
              <div className="flex items-center gap-3 bg-blue-50 rounded-2xl p-3.5">
                <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 text-white font-black text-sm">٣</div>
                <p className="text-gray-700 text-sm">
                  اضغط <strong>"إضافة"</strong> وستظهر الأيقونة على شاشتك
                </p>
              </div>
            </div>
          )}

          {/* Android بدون prompt (متصفح آخر) */}
          {!isIOS && !deferredPrompt && (
            <div className="space-y-2.5 mb-5">
              <p className="text-xs text-gray-400 text-center mb-3">من قائمة المتصفح:</p>
              <div className="flex items-center gap-3 bg-blue-50 rounded-2xl p-3.5">
                <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 text-white font-black text-sm">١</div>
                <p className="text-gray-700 text-sm">
                  افتح قائمة المتصفح <strong>⋮</strong> أعلى اليمين
                </p>
              </div>
              <div className="flex items-center gap-3 bg-blue-50 rounded-2xl p-3.5">
                <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 text-white font-black text-sm">٢</div>
                <p className="text-gray-700 text-sm">
                  اختر <strong>"إضافة إلى الشاشة الرئيسية"</strong>
                </p>
              </div>
            </div>
          )}

          {/* زر الإغلاق */}
          <button
            onClick={handleClose}
            className="w-full flex items-center justify-center gap-2 text-gray-400 hover:text-gray-600 font-medium py-2 text-sm transition-colors"
          >
            <Smartphone className="w-4 h-4" />
            <span>ليس الآن</span>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </>
  );
}
