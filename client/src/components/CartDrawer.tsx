import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useLocation } from "wouter";

export default function CartDrawer() {
  const { items, removeItem, updateQuantity, total, totalSavings, itemCount, isOpen, setIsOpen } = useCart();
  const [, navigate] = useLocation();

  if (!isOpen) return null;

  const handleCheckout = () => {
    setIsOpen(false);
    navigate("/checkout");
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-[9998] backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed top-0 left-0 h-full w-full max-w-md bg-background z-[9999] shadow-2xl flex flex-col pt-safe" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border bg-primary text-primary-foreground">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="font-bold text-lg">سلة التسوق</h2>
            {itemCount > 0 && (
              <span className="bg-white text-primary text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center py-16">
              <ShoppingBag className="w-16 h-16 text-muted-foreground/30" />
              <p className="text-muted-foreground font-medium">سلة التسوق فارغة</p>
              <p className="text-muted-foreground text-sm">أضف منتجات للمتابعة</p>
              <Button variant="outline" onClick={() => setIsOpen(false)} className="mt-2">
                تصفح المنتجات
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div key={`${item.id}-${item.purchaseType ?? 'retail'}`} className="flex gap-3 bg-muted/50 rounded-xl p-3 border border-border">
                {/* Image */}
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-blue-100 flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-blue-400" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground line-clamp-2 leading-tight">{item.name}</p>
                  <p className="text-primary font-bold text-sm mt-1">
                    {(item.price * item.quantity).toFixed(2)} ل.س
                  </p>
                  {item.originalPrice && item.originalPrice > item.price ? (
                    <p className="text-muted-foreground text-xs line-through">
                      {(item.originalPrice * item.quantity).toFixed(2)} ل.س
                    </p>
                  ) : (
                    <p className="text-muted-foreground text-xs">{item.price.toFixed(2)} ل.س / {item.unit || "قطعة"}
                    {item.purchaseType === 'wholesale' && <span className="mr-1 text-purple-500 font-bold">جملة</span>}
                  </p>
                  )}
                </div>

                {/* Quantity & Remove */}
                <div className="flex flex-col items-center gap-2">
                  <button
                    onClick={() => removeItem(item.id, item.purchaseType)}
                    className="p-1 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1, item.purchaseType)}
                      className="w-6 h-6 rounded-md bg-muted hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors border border-border"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-7 text-center font-bold text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1, item.purchaseType)}
                      className="w-6 h-6 rounded-md bg-muted hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors border border-border"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 pb-safe border-t border-border bg-card space-y-3" style={{ paddingBottom: `calc(1.25rem + env(safe-area-inset-bottom, 0px))` }}>
            {totalSavings > 0 && (
              <div className="flex justify-between items-center bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                <span className="text-green-700 text-sm font-bold">🎉 وفّرت</span>
                <span className="text-green-700 font-black text-sm">{totalSavings.toFixed(2)} ل.س</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground font-medium">الإجمالي</span>
              <span className="text-primary font-bold text-xl">{total.toFixed(2)} ل.س</span>
            </div>
            <Button
              onClick={handleCheckout}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base py-6 rounded-xl"
            >
              إتمام الطلب
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
