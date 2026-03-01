// src/store/useOrderStore.ts
import { create } from 'zustand';
import type { RecommendedOrder } from '../types/domain';

interface OrderStore {
  orders: RecommendedOrder[];
  setOrders: (orders: RecommendedOrder[]) => void;
  toggleOrderSelection: (id: string) => void;
  clearOrders: () => void;
}

export const useOrderStore = create<OrderStore>((set) => ({
  orders: [],
  setOrders: (orders) => set({ orders }),
  toggleOrderSelection: (id) =>
    set((state) => ({
      orders: state.orders.map((order) =>
        order.id === id ? { ...order, isSelected: !order.isSelected } : order
      ),
    })),
  clearOrders: () => set({ orders: [] }),
}));