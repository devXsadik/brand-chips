// Shared by the checkout page (display) and the order API (the source of truth).
export const DELIVERY_FEE = 60;
export const FREE_DELIVERY_FROM = 500;
export const LOW_STOCK_THRESHOLD = 20;

export function deliveryFor(subtotal: number) {
  return subtotal >= FREE_DELIVERY_FROM || subtotal === 0 ? 0 : DELIVERY_FEE;
}
