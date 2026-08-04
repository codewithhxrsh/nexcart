import { Order } from '../types';

export const ORDER_STEPS = ['PROCESSING', 'SHIPPED', 'DELIVERED'] as const;
export type OrderStep = (typeof ORDER_STEPS)[number];

/**
 * Derives the effective delivery status from the stored status + time elapsed
 * since the order was placed, so a freshly placed order visibly progresses
 * through the timeline without needing a background job.
 */
export function effectiveStatus(order: Order): OrderStep {
  const ageMinutes = (Date.now() - new Date(order.created_at).getTime()) / 60000;
  if (ageMinutes >= 1440) return 'DELIVERED';
  if (ageMinutes >= 3) return 'SHIPPED';
  return (order.status === 'DELIVERED' || order.status === 'SHIPPED' ? order.status : 'PROCESSING') as OrderStep;
}

export function stepIndex(status: OrderStep): number {
  return ORDER_STEPS.indexOf(status);
}

export function isPastOrCurrent(status: OrderStep, index: number): boolean {
  return stepIndex(status) >= index;
}

export function statusLabel(status: OrderStep): string {
  switch (status) {
    case 'PROCESSING': return 'Processing';
    case 'SHIPPED': return 'In Transit';
    case 'DELIVERED': return 'Delivered';
    default: return status;
  }
}

export function formatOrderDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatOrderTime(iso: string): string {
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
