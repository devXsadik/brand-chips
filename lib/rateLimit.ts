import 'server-only';

// Simple in-memory fixed-window limiter. Per server instance only: fine for one box, use a shared
// store (e.g. Upstash Redis) if you run several instances. See README → Production notes.
const buckets = new Map<string, { count: number; reset: number }>();

export function clientIp(req: Request) {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
}

/** Returns true if the call is allowed. */
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= max;
}
