// Shared by the cart, checkout (display) and the order API (the source of truth).
export const DELIVERY_FEE = 60;
export const FREE_DELIVERY_FROM = 500;
export const LOW_STOCK_THRESHOLD = 20;

/** Mix & match: any BUNDLE_MIN_QTY bags or more, any flavours, get BUNDLE_PERCENT off. */
export const BUNDLE_MIN_QTY = 5;
export const BUNDLE_PERCENT = 10;

/** Delivery is charged on the amount after the discount. */
export function deliveryFor(amount: number) {
  return amount >= FREE_DELIVERY_FROM || amount === 0 ? 0 : DELIVERY_FEE;
}

export function discountFor(subtotal: number, bags: number) {
  return bags >= BUNDLE_MIN_QTY ? Math.round((subtotal * BUNDLE_PERCENT) / 100) : 0;
}

export type Quote = { subtotal: number; discount: number; delivery: number; total: number; bags: number };

export function quote(subtotal: number, bags: number): Quote {
  const discount = discountFor(subtotal, bags);
  const delivery = deliveryFor(subtotal - discount);
  return { subtotal, discount, delivery, total: subtotal - discount + delivery, bags };
}
