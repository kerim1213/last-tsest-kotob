import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

export interface CartItem {
  id: number;
  name: string;
  price: number;          // السعر بعد الخصم
  originalPrice?: number; // السعر الأصلي قبل الخصم
  imageUrl?: string | null;
  quantity: number;
  unit?: string | null;
  purchaseType?: 'retail' | 'wholesale'; // مفرق أو جملة
  unitsPerCase?: number; // عدد الوحدات بالطرد
  unitType?: string; // نوع الوحدة
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, initialQty?: number) => void;
  removeItem: (id: number, purchaseType?: 'retail' | 'wholesale') => void;
  updateQuantity: (id: number, quantity: number, purchaseType?: 'retail' | 'wholesale') => void;
  clearCart: () => void;
  total: number;
  originalTotal: number;
  totalSavings: number;
  itemCount: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const CART_STORAGE_KEY = "kotob_cart";

function loadCartFromStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as CartItem[];
  } catch {
    // ignore
  }
  return [];
}

function saveCartToStorage(items: CartItem[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  // Initialize from localStorage so cart survives page reload & login redirect
  const [items, setItems] = useState<CartItem[]>(() => loadCartFromStorage());
  const [isOpen, setIsOpen] = useState(false);

  // Persist every change to localStorage
  useEffect(() => {
    saveCartToStorage(items);
  }, [items]);

  const addItem = useCallback((newItem: Omit<CartItem, "quantity">, initialQty?: number) => {
    setItems((prev) => {
      // إذا كان نفس المنتج بنفس نوع الشراء موجود بالفعل، زد الكمية
      const existing = prev.find((i) => i.id === newItem.id && i.purchaseType === newItem.purchaseType);
      if (existing) {
        return prev.map((i) =>
          (i.id === newItem.id && i.purchaseType === newItem.purchaseType)
            ? { ...i, quantity: i.quantity + (initialQty ?? 1) }
            : i
        );
      }
      return [...prev, { ...newItem, quantity: initialQty ?? 1 }];
    });
  }, []);

  const removeItem = useCallback((id: number, purchaseType?: 'retail' | 'wholesale') => {
    setItems((prev) => prev.filter((i) => !(i.id === id && (purchaseType === undefined || i.purchaseType === purchaseType))));
  }, []);

  const updateQuantity = useCallback((id: number, quantity: number, purchaseType?: 'retail' | 'wholesale') => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => !(i.id === id && (purchaseType === undefined || i.purchaseType === purchaseType))));
    } else {
      setItems((prev) =>
        prev.map((i) => (i.id === id && (purchaseType === undefined || i.purchaseType === purchaseType) ? { ...i, quantity } : i))
      );
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    try { localStorage.removeItem(CART_STORAGE_KEY); } catch { /* ignore */ }
  }, []);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const originalTotal = items.reduce((sum, item) => sum + (item.originalPrice ?? item.price) * item.quantity, 0);
  const totalSavings = originalTotal - total;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clearCart, total, originalTotal, totalSavings, itemCount, isOpen, setIsOpen }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
