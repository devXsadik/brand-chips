import { z } from 'zod';

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex colour like #FF8A1F');
// Images may only come from this site (/uploads/..., /packets/...) or our Cloudinary account,
// the two sources next/image is allowed to load.
const imagePath = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === '' || (v.startsWith('/') && !v.startsWith('//')) || v.startsWith('https://res.cloudinary.com/'),
    'Upload an image, or use a site path like /packets/name.png',
  );

export const flavourInput = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase letters, numbers and dashes only'),
  shortName: z.string().trim().min(2).max(24),
  tagline: z.string().trim().min(2).max(140),
  description: z.string().trim().min(2).max(600),
  packetImage: imagePath,
  chipImage: imagePath,
  bgFrom: hex,
  bgTo: hex,
  ring: hex,
  accent: hex,
  textColor: hex,
  seasoning: hex,
  price: z.coerce.number().int().min(1).max(100000),
  weight: z.string().trim().min(1).max(12),
  spiceLevel: z.coerce.number().int().min(0).max(3),
  ingredients: z.array(z.string().trim().min(1).max(60)).max(30),
  stock: z.coerce.number().int().min(0).max(1000000),
  active: z.boolean(),
  bestseller: z.boolean(),
});
export type FlavourInput = z.infer<typeof flavourInput>;

export const customerInput = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name').max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => /^(?:\+?880|0)1[3-9]\d{8}$/.test(v), 'Enter a Bangladeshi mobile number, e.g. 01712345678'),
  email: z.string().trim().email('Enter a valid email'),
  address: z.string().trim().min(5, 'Please enter your delivery address').max(200),
  city: z.string().trim().min(2, 'Please enter your city').max(60),
  note: z.string().trim().max(300).optional(),
});

export const orderInput = z.object({
  items: z
    .array(z.object({ flavourId: z.number().int().positive(), qty: z.number().int().min(1).max(50) }))
    .min(1, 'Your bag is empty')
    .max(20),
  customer: customerInput,
});

export const ORDER_STATUSES = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;
export type OrderStatusName = (typeof ORDER_STATUSES)[number];

/** Status changes an admin may make. PAID is only ever set by a validated payment. */
export const ALLOWED_TRANSITIONS: Record<OrderStatusName, OrderStatusName[]> = {
  PENDING: ['CANCELLED'],
  PAID: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};
