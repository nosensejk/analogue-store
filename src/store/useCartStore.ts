import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  promoCode: string | null;
  discountPercent: number;

  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  clearCart: () => void;

  // Вычисляемые геттеры
  getTotalItems: () => number;
  getSubtotal: () => number;
  getTotalPrice: () => number;
}

const VALID_PROMOS: Record<string, number> = {
  VINYL15: 15,
  ANALOGUE10: 10,
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      promoCode: null,
      discountPercent: 0,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (product) => {
        if (product.stock <= 0) return;

        set((state) => {
          const existing = state.items.find((item) => item.product.id === product.id);
          if (existing) {
            const nextQty = Math.min(existing.quantity + 1, product.stock);
            return {
              items: state.items.map((item) =>
                item.product.id === product.id ? { ...item, quantity: nextQty } : item
              ),
              isOpen: true,
            };
          }
          return {
            items: [...state.items, { product, quantity: 1 }],
            isOpen: true,
          };
        });
      },

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((item) => item.product.id !== productId),
            };
          }
          return {
            items: state.items.map((item) =>
              item.product.id === productId
                ? { ...item, quantity: Math.min(quantity, item.product.stock) }
                : item
            ),
          };
        }),

      applyPromoCode: (code) => {
        const normalized = code.trim().toUpperCase();
        const discount = VALID_PROMOS[normalized];
        if (discount) {
          set({ promoCode: normalized, discountPercent: discount });
          return { success: true, message: `Промокод ${normalized} применен (-${discount}%)` };
        }
        return { success: false, message: 'Неверный промокод (попробуйте VINYL15)' };
      },

      clearCart: () => set({ items: [], promoCode: null, discountPercent: 0 }),

      getTotalItems: () => get().items.reduce((acc, item) => acc + item.quantity, 0),

      getSubtotal: () =>
        get().items.reduce((acc, item) => acc + item.product.price * item.quantity, 0),

      getTotalPrice: () => {
        const subtotal = get().getSubtotal();
        const discount = (subtotal * get().discountPercent) / 100;
        return Math.round(subtotal - discount);
      },
    }),
    {
      name: 'analogue-store-cart',
      // Сохраняем только товары и промокод, состояние открытия панели (isOpen) не сохраняем
      partialize: (state) => ({
        items: state.items,
        promoCode: state.promoCode,
        discountPercent: state.discountPercent,
      }),
    }
  )
);