import 'server-only';
import path from 'node:path';
import { createHash } from 'node:crypto';

/** Local uploads (development). Vercel's filesystem is read-only, so production uses Cloudinary. */
export const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
export const UPLOAD_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/avif': 'avif',
};
export const CONTENT_TYPES: Record<string, string> = Object.fromEntries(Object.entries(UPLOAD_TYPES).map(([t, e]) => [e, t]));
export const MAX_UPLOAD_BYTES = 1024 * 1024;
export const SAFE_NAME = /^[a-f0-9]{24}\.(png|webp|jpg|avif)$/;

const CLOUD = process.env.CLOUDINARY_CLOUD_NAME;
const KEY = process.env.CLOUDINARY_API_KEY;
const SECRET = process.env.CLOUDINARY_API_SECRET;
const FOLDER = 'cruncho';

export const cloudinaryConfigured = () => Boolean(CLOUD && KEY && SECRET);
/** True where writing to local disk won't persist (Vercel and other serverless hosts). */
export const readOnlyDisk = () => Boolean(process.env.VERCEL);

/** Signed upload to Cloudinary's REST API (no SDK). Returns the https URL of the stored image. */
export async function uploadToCloudinary(bytes: Uint8Array<ArrayBuffer>, type: string, publicId: string): Promise<string> {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  // Signature = sha1 of the signed params in alphabetical order, followed by the API secret.
  const signed = `folder=${FOLDER}&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = createHash('sha1').update(signed + SECRET).digest('hex');

  const form = new FormData();
  form.append('file', new Blob([bytes], { type }));
  form.append('api_key', KEY!);
  form.append('timestamp', timestamp);
  form.append('folder', FOLDER);
  form.append('public_id', publicId);
  form.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUD!)}/image/upload`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(20_000),
  });
  const data = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !data.secure_url?.startsWith('https://res.cloudinary.com/')) {
    throw new Error(`Cloudinary upload failed: ${data.error?.message ?? res.status}`);
  }
  return data.secure_url;
}
