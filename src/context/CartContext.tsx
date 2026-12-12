import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { SofaProduct } from '../data/products';

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  image: string;
  colorId: string;
  colorName: string;
  fabric: string;
  colorHex: string;
  sizeId: string;
  sizeLabel: string;
  unitPrice: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (params: {
    product: SofaProduct;
    colorId: string;
    sizeId: string;
    quantity?: number;
    openOnAdd?: boolean;
  }) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
}

const STORAGE_KEY = 'mv_cart_v2';
const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const addItem: CartContextValue['addItem'] = ({
    product,
    colorId,
    sizeId,
    quantity = 1,
    openOnAdd = true,
  }) => {
    const color = product.colors.find((c) => c.id === colorId) || product.colors[0];
    const size = product.sizes.find((s) => s.id === sizeId) || product.sizes[0];
    const unitPrice = product.basePrice + size.priceDelta;
    const key = `${product.id}__${color.id}__${size.id}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(20, i.quantity + quantity) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          sku: product.sku,
          name: product.name,
          image: color.image || product.image,
          colorId: color.id,
          colorName: color.name,
          fabric: color.fabric,
          colorHex: color.hex,
          sizeId: size.id,
          sizeLabel: size.label,
          unitPrice,
          quantity: Math.max(1, quantity),
        },
      ];
    });
    if (openOnAdd) {
      setIsDrawerOpen(true);
    }
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(20, quantity) } : item
      )
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setItems([]);

  const itemCount = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}
