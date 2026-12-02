import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Order, OrderStatus } from '../types';

interface OrdersState {
  orders: Order[];
  addOrder: (order: Order) => void;
  advanceOrderStatus: (orderId: string) => void;
}

const STATUS_FLOW: OrderStatus[] = ['processing', 'packed', 'shipped', 'delivered'];

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],

      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),

      advanceOrderStatus: (orderId) =>
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.id !== orderId) return order;
            const currentIndex = STATUS_FLOW.indexOf(order.status);
            const nextStatus = STATUS_FLOW[Math.min(currentIndex + 1, STATUS_FLOW.length - 1)];
            return { ...order, status: nextStatus };
          }),
        })),
    }),
    {
      name: 'analogue-store-orders',
    }
  )
);