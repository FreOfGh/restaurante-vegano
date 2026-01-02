import { create } from 'zustand';
import { Plato } from '@/hooks/usePlatos';

interface CartItem extends Plato {
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (product: Plato) => void;
  removeItem: (id: string) => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  addItem: (product) => {
    const currentItems = get().items;
    const existingItem = currentItems.find((item) => item.id === product.id);

    if (existingItem) {
      set({
        items: currentItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        ),
      });
    } else {
      set({ items: [...currentItems, { ...product, quantity: 1 }] });
    }
  },
  removeItem: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
  totalItems: () => get().items.reduce((acc, item) => acc + item.quantity, 0),
  totalPrice: () => get().items.reduce((acc, item) => acc + (item.precio * item.quantity), 0),
}));