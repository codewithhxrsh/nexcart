import { create } from 'zustand';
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
  loading: boolean;
  error: string | null;
  fetchOrders: () => Promise<void>;
  fetchOrderById: (id: string) => Promise<Order | null>;
  placeOrder: (input: PlaceOrderInput) => Promise<{ order?: Order; error?: string }>;
}

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const ts = Date.now().toString().slice(-5);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${year}-${ts}${rand}`;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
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
    if (!error && data) {
      set({ orders: data as Order[], loading: false });
    } else {
      set({ loading: false, error: error?.message ?? 'Failed to load orders' });
    }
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
    return data as Order;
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
}));
