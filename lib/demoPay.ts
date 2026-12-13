import { sslczConfigured } from './sslcommerz';

/**
 * Demo payments: used when SSLCommerz keys are missing, so the online checkout still works end to end
 * on a demo site. No money moves. Set DEMO_PAYMENTS="false" to turn it off (e.g. a real launch that
 * should fail loudly until the keys are added).
 */
export const demoPayments = () => !sslczConfigured() && process.env.DEMO_PAYMENTS !== 'false';

export const DEMO_WALLETS = ['bKash', 'Nagad', 'Rocket', 'Card'] as const;
