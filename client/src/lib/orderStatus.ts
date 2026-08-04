import { Order } from '../types';

export const ORDER_STEPS = ['PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;
export type OrderStep = (typeof ORDER_STEPS)[number];

/**
 * Returns the explicit status of the order set by admin/system.
 */
export function effectiveStatus(order: Order): OrderStep {
  if (order?.status) {
    const uppercaseStatus = order.status.toUpperCase();
    if (uppercaseStatus === 'CANCELLED') return 'CANCELLED';
    if (uppercaseStatus === 'DELIVERED') return 'DELIVERED';
    if (uppercaseStatus === 'SHIPPED') return 'SHIPPED';
    if (uppercaseStatus === 'PROCESSING') return 'PROCESSING';
  }
  return 'PROCESSING';
}

export function stepIndex(status: OrderStep): number {
  switch (status) {
    case 'PROCESSING': return 0;
    case 'SHIPPED': return 1;
    case 'DELIVERED': return 2;
    case 'CANCELLED': return -1;
    default: return 0;
  }
}

export function isPastOrCurrent(status: OrderStep, index: number): boolean {
  if (status === 'CANCELLED') return false;
  return stepIndex(status) >= index;
}

export function statusLabel(status: OrderStep | string): string {
  switch (status?.toUpperCase()) {
    case 'PROCESSING': return 'Processing';
    case 'SHIPPED': return 'In Transit';
    case 'DELIVERED': return 'Delivered';
    case 'CANCELLED': return 'Cancelled';
    default: return status || 'Processing';
  }
}

export function formatOrderDate(iso: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatOrderTime(iso: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseShippingAddress(order: Order): Record<string, any> {
  if (typeof order.shipping_address === 'string') {
    try {
      return JSON.parse(order.shipping_address);
    } catch {
      return {};
    }
  }
  return order.shipping_address ?? {};
}
