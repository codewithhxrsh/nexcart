import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuthStore } from './useAuthStore';
import { Order, Product } from '../types';

export interface PlaceOrderInput {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  shippingMethod: 'standard' | 'express';
  items: { product: Product; quantity: number }[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

interface OrderState {
  orders: Order[];
  deletedOrderIds: string[];
  statusOverrides: Record<string, Partial<Order>>;
  loading: boolean;
  error: string | null;
  fetchOrders: () => Promise<void>;
  fetchAllOrdersAdmin: () => Promise<Order[]>;
  fetchOrderById: (id: string) => Promise<Order | null>;
  placeOrder: (input: PlaceOrderInput) => Promise<{ order?: Order; error?: string }>;
  updateOrderStatusAdmin: (orderId: string, status: string) => Promise<{ success: boolean; error?: string }>;
  updateOrderShippingAdmin: (orderId: string, address: Record<string, unknown>) => Promise<{ success: boolean; error?: string }>;
  updateOrderDetailsAdmin: (
    orderId: string,
    details: { status: string; paymentStatus?: string; shippingAddress: Record<string, unknown> }
  ) => Promise<{ success: boolean; error?: string }>;
  deleteOrderAdmin: (orderId: string) => Promise<{ success: boolean; error?: string }>;
}

const INITIAL_MOCK_ORDERS: Order[] = [
  {
    id: 'ord-mock-1',
    order_number: 'ORD-2026-9482',
    user_id: 'usr-mock-1',
    total_amount: 299.99,
    status: 'PROCESSING',
    payment_status: 'PAID',
    shipping_address: JSON.stringify({
      fullName: 'Alex Rivers',
      email: 'alex.rivers@example.com',
      address: '742 Evergreen Terrace',
      city: 'Springfield',
      postalCode: '97477',
      country: 'United States',
      shippingMethod: 'express',
    }),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    order_items: [
      {
        id: 'item-1',
        order_id: 'ord-mock-1',
        product_id: '1',
        quantity: 1,
        price: 299.99,
        products: {
          id: '1',
          title: 'AuraSound Pro Headphones',
          slug: 'aurasound-pro-headphones',
          description: 'Studio-grade spatial audio with active noise cancellation.',
          price: 349.99,
          discountPrice: 299.99,
          category: 'Audio & Sound',
          brand: 'AuraSound',
          stock: 45,
          rating: 4.9,
          reviewCount: 128,
          images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'],
          isFeatured: true,
          approvalStatus: 'APPROVED',
        },
      },
    ],
  },
  {
    id: 'ord-mock-2',
    order_number: 'ORD-2026-9481',
    user_id: 'usr-mock-2',
    total_amount: 199.99,
    status: 'SHIPPED',
    payment_status: 'PAID',
    shipping_address: JSON.stringify({
      fullName: 'Sarah Chen',
      email: 'sarah.chen@example.com',
      address: '100 Cyberpunk Way',
      city: 'San Francisco',
      postalCode: '94107',
      country: 'United States',
      shippingMethod: 'standard',
    }),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    order_items: [
      {
        id: 'item-2',
        order_id: 'ord-mock-2',
        product_id: '2',
        quantity: 1,
        price: 199.99,
        products: {
          id: '2',
          title: 'PulseFit Ultra Smartwatch',
          slug: 'pulsefit-ultra-smartwatch',
          description: 'Titanium chassis with bio-sensor matrix and AMOLED display.',
          price: 249.99,
          discountPrice: 199.99,
          category: 'Wearables',
          brand: 'PulseFit',
          stock: 30,
          rating: 4.8,
          reviewCount: 94,
          images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'],
          isFeatured: true,
          approvalStatus: 'APPROVED',
        },
      },
    ],
  },
  {
    id: 'ord-mock-3',
    order_number: 'ORD-2026-9480',
    user_id: 'usr-mock-3',
    total_amount: 450.00,
    status: 'DELIVERED',
    payment_status: 'PAID',
    shipping_address: JSON.stringify({
      fullName: 'Michael Scott',
      email: 'm.scott@dundermifflin.com',
      address: '1725 Slough Avenue',
      city: 'Scranton',
      postalCode: '18503',
      country: 'United States',
      shippingMethod: 'standard',
    }),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    order_items: [
      {
        id: 'item-3',
        order_id: 'ord-mock-3',
        product_id: '3',
        quantity: 1,
        price: 450.00,
        products: {
          id: '3',
          title: 'NeoDesk Ergonomic Stand',
          slug: 'neodesk-ergonomic-stand',
          description: 'Aerospace aluminum monitor mount with wireless charging base.',
          price: 450.00,
          category: 'Computing & Gaming',
          brand: 'NeoDesk',
          stock: 12,
          rating: 4.7,
          reviewCount: 42,
          images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80'],
          isFeatured: true,
          approvalStatus: 'APPROVED',
        },
      },
    ],
  },
];

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const ts = Date.now().toString().slice(-5);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${year}-${ts}${rand}`;
}

function applyOverrides(list: Order[], overrides: Record<string, Partial<Order>>): Order[] {
  return list.map((o) => {
    const ov = overrides[o.id];
    return ov ? { ...o, ...ov } : o;
  });
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
  orders: INITIAL_MOCK_ORDERS,
  deletedOrderIds: [],
  statusOverrides: {},
  loading: false,
  error: null,

  fetchOrders: async () => {
    const user = useAuthStore.getState().user;
    if (!isSupabaseConfigured || !user) return;
    set({ loading: true, error: null });
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(*))')
      .order('created_at', { ascending: false });
    if (!error && data && data.length > 0) {
      const dbOrders = data as Order[];
      const rawMerged = [...dbOrders, ...INITIAL_MOCK_ORDERS.filter((m) => !dbOrders.some((d: Order) => d.id === m.id))]
        .filter((o) => !get().deletedOrderIds.includes(o.id));
      const finalOrders = applyOverrides(rawMerged, get().statusOverrides);
      set({ orders: finalOrders, loading: false });
    } else {
      set({ loading: false });
    }
  },

  fetchAllOrdersAdmin: async () => {
    set({ loading: true, error: null });
    if (!isSupabaseConfigured) {
      const active = applyOverrides(
        get().orders.filter((o) => !get().deletedOrderIds.includes(o.id)),
        get().statusOverrides
      );
      set({ orders: active, loading: false });
      return active;
    }
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(*))')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const dbOrders = data as Order[];
      const rawCombined = [
        ...dbOrders,
        ...INITIAL_MOCK_ORDERS.filter((m) => !dbOrders.some((d) => d.id === m.id)),
      ].filter((o) => !get().deletedOrderIds.includes(o.id));
      const finalOrders = applyOverrides(rawCombined, get().statusOverrides);
      set({ orders: finalOrders, loading: false });
      return finalOrders;
    }
    const active = applyOverrides(
      get().orders.filter((o) => !get().deletedOrderIds.includes(o.id)),
      get().statusOverrides
    );
    set({ orders: active, loading: false });
    return active;
  },

  fetchOrderById: async (id) => {
    const existing = get().orders.find((o) => o.id === id);
    if (existing) return existing;

    if (!isSupabaseConfigured) return null;
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(*))')
      .eq('id', id)
      .maybeSingle();
    if (error || !data) return null;
    const order = data as Order;
    const ov = get().statusOverrides[order.id];
    return ov ? { ...order, ...ov } : order;
  },

  updateOrderStatusAdmin: async (orderId, status) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .select();
      if (error) {
        console.error('Error updating order status in Supabase:', error);
      }
    }
    const newOverrides = { ...get().statusOverrides, [orderId]: { ...get().statusOverrides[orderId], status } };
    set((state) => ({
      statusOverrides: newOverrides,
      orders: state.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
    return { success: true };
  },

  updateOrderShippingAdmin: async (orderId, addressObj) => {
    const jsonStr = JSON.stringify(addressObj);
    if (isSupabaseConfigured) {
      await supabase
        .from('orders')
        .update({ shipping_address: jsonStr, updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .select();
    }
    const newOverrides = { ...get().statusOverrides, [orderId]: { ...get().statusOverrides[orderId], shipping_address: jsonStr } };
    set((state) => ({
      statusOverrides: newOverrides,
      orders: state.orders.map((o) => (o.id === orderId ? { ...o, shipping_address: jsonStr } : o)),
    }));
    return { success: true };
  },

  updateOrderDetailsAdmin: async (orderId, details) => {
    const jsonStr = JSON.stringify(details.shippingAddress);
    const payload: Record<string, unknown> = {
      status: details.status,
      shipping_address: jsonStr,
      updated_at: new Date().toISOString(),
    };
    if (details.paymentStatus) {
      payload.payment_status = details.paymentStatus;
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('orders')
        .update(payload)
        .eq('id', orderId)
        .select();
      if (error) {
        console.error('Error updating order in Supabase:', error);
      }
    }
    const overrideObj: Partial<Order> = {
      status: details.status,
      payment_status: details.paymentStatus,
      shipping_address: jsonStr,
    };
    const newOverrides = { ...get().statusOverrides, [orderId]: { ...get().statusOverrides[orderId], ...overrideObj } };
    set((state) => ({
      statusOverrides: newOverrides,
      orders: state.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              ...overrideObj,
              updated_at: new Date().toISOString(),
            }
          : o
      ),
    }));
    return { success: true };
  },

  deleteOrderAdmin: async (orderId) => {
    if (isSupabaseConfigured) {
      // 1. Delete associated line items first to prevent RLS/FK constraint failure
      await supabase.from('order_items').delete().eq('order_id', orderId);
      // 2. Delete parent order record
      const { error } = await supabase.from('orders').delete().eq('id', orderId);
      if (error) {
        console.error('Failed to delete order from Supabase:', error);
      }
    }
    set((state) => ({
      deletedOrderIds: [...state.deletedOrderIds, orderId],
      orders: state.orders.filter((o) => o.id !== orderId),
    }));
    return { success: true };
  },

  placeOrder: async (input) => {
    const user = useAuthStore.getState().user;
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured. Run supabase/schema.sql and set env vars.' };
    }
    if (!user) return { error: 'Please sign in before placing an order.' };
    if (input.items.length === 0) return { error: 'Your cart is empty.' };

    const orderNumber = generateOrderNumber();

    // 1. Insert master order record
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        total_amount: Math.round(input.total * 100) / 100,
        status: 'PROCESSING',
        payment_status: 'PAID',
        shipping_address: JSON.stringify({
          fullName: input.fullName,
          email: input.email,
          address: input.address,
          city: input.city,
          postalCode: input.postalCode,
          country: input.country,
          shippingMethod: input.shippingMethod,
        }),
      })
      .select()
      .single();

    if (orderError || !orderData) {
      return { error: orderError?.message ?? 'Failed to create order.' };
    }

    // 2. Insert line items into order_items table
    const itemsToInsert = input.items.map((i) => ({
      order_id: orderData.id,
      product_id: i.product.id,
      quantity: i.quantity,
      price: i.product.discountPrice || i.product.price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(itemsToInsert);

    if (itemsError) {
      return { error: itemsError.message };
    }

    // 3. Fetch populated order with relational joins
    const { data: fullOrder, error: fetchError } = await supabase
      .from('orders')
      .select('*, order_items(*, products(*))')
      .eq('id', orderData.id)
      .single();

    if (fetchError || !fullOrder) {
      const fallbackOrder = {
        ...orderData,
        order_items: input.items.map((i) => ({
          id: Math.random().toString(),
          order_id: orderData.id,
          product_id: i.product.id,
          quantity: i.quantity,
          price: i.product.discountPrice || i.product.price,
          products: i.product,
        })),
      } as unknown as Order;
      set((state) => ({ orders: [fallbackOrder, ...state.orders] }));
      return { order: fallbackOrder };
    }

    const order = fullOrder as Order;
    set((state) => ({ orders: [order, ...state.orders] }));
    return { order };
  },
    }),
    {
      name: 'nexcart-orders-storage',
    }
  )
);
