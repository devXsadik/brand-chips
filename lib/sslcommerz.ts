import 'server-only';
import { SITE_URL } from './seo';

const live = process.env.SSLCZ_IS_LIVE === 'true';
const BASE = live ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com';

export const sslczConfigured = () => !!(process.env.SSLCZ_STORE_ID && process.env.SSLCZ_STORE_PASSWD);
const siteUrl = () => SITE_URL;

type InitOrder = {
  id: string;
  tranId: string;
  total: number;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  itemCount: number;
  productName: string;
};

/** Opens an SSLCommerz checkout session. Returns the gateway URL to send the customer to. */
export async function initSession(o: InitOrder): Promise<string> {
  const body = new URLSearchParams({
    store_id: process.env.SSLCZ_STORE_ID!,
    store_passwd: process.env.SSLCZ_STORE_PASSWD!,
    total_amount: o.total.toFixed(2),
    currency: 'BDT',
    tran_id: o.tranId,
    success_url: `${siteUrl()}/api/payment/success`,
    fail_url: `${siteUrl()}/api/payment/fail`,
    cancel_url: `${siteUrl()}/api/payment/cancel`,
    ipn_url: `${siteUrl()}/api/payment/ipn`,
    cus_name: o.customerName,
    cus_email: o.email,
    cus_phone: o.phone,
    cus_add1: o.address,
    cus_city: o.city,
    cus_country: 'Bangladesh',
    shipping_method: 'Courier',
    num_of_item: String(o.itemCount),
    ship_name: o.customerName,
    ship_add1: o.address,
    ship_city: o.city,
    ship_postcode: '1000',
    ship_country: 'Bangladesh',
    product_name: o.productName.slice(0, 250),
    product_category: 'Snacks',
    product_profile: 'physical-goods',
    value_a: o.id,
  });
  const res = await fetch(`${BASE}/gwprocess/v4/api.php`, { method: 'POST', body, cache: 'no-store' });
  const data = (await res.json().catch(() => null)) as { status?: string; GatewayPageURL?: string; failedreason?: string } | null;
  if (!data || data.status !== 'SUCCESS' || !data.GatewayPageURL) {
    throw new Error(`SSLCommerz init failed: ${data?.failedreason ?? res.statusText}`);
  }
  return data.GatewayPageURL;
}

export type Validation = {
  status: string;
  tran_id: string;
  val_id: string;
  amount: string;
  currency_type?: string;
  currency?: string;
  bank_tran_id?: string;
  card_type?: string;
  risk_level?: string;
};

/** Asks SSLCommerz directly whether a val_id is a real, completed payment. */
export async function validatePayment(valId: string): Promise<Validation | null> {
  const q = new URLSearchParams({
    val_id: valId,
    store_id: process.env.SSLCZ_STORE_ID!,
    store_passwd: process.env.SSLCZ_STORE_PASSWD!,
    format: 'json',
  });
  const res = await fetch(`${BASE}/validator/api/validationserverAPI.php?${q}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return (await res.json().catch(() => null)) as Validation | null;
}
